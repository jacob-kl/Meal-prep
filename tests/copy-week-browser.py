"""Exercise the planner against a disposable, local Worker. No phone or credentials required."""
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ADMIN = "https://planner.invalid"
TOKEN = "fake-admin" * 6
worker = subprocess.Popen(["node", "tests/service-fixture.mjs"], cwd=ROOT,
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)


def call(path, method, auth, body):
    worker.stdin.write(json.dumps(dict(path=path, method=method, body=body, auth=auth)) + "\n")
    worker.stdin.flush()
    return json.loads(worker.stdout.readline())


def api(path, data=None):
    r = call("/manage/" + path, "GET" if data is None else "POST", "Bearer " + TOKEN,
             json.dumps(data) if data else None)
    assert r["status"] == 200, r["body"]
    return json.loads(r["body"])


def handle(route):
    q = route.request
    r = call(q.url[len(ADMIN):], q.method, q.headers.get("authorization"), q.post_data)
    route.fulfill(status=r["status"], body=r["body"], content_type=r["type"])


def run(page):
    members = [dict(name="Fern", role="parent"), dict(name="Pine", role="adult"),
               dict(name="River", role="child", age=7), dict(name="Sky", role="child", age=3),
               dict(name="Bud", role="infant")]
    home = api("homes", dict(surname="Wood", key="ABC123", members=members))["home"]

    def profiles():
        return api(home + "/review")["profiles"]

    for i, pr in enumerate(profiles()[:4]):
        s = pr.get("mealSchedule", pr)
        if i == 0:
            s["days"][1][2] = "prep"
        if i >= 2:
            for row in s["days"][:5]:
                row[2] = "school" if i == 2 else "care"
        pr["allergyStatus"] = "none"
        if i == 3:
            s["exceptions"]["2027-01-05"] = ["away"] * 6
            pr.update(likes="Bread", style="apart", size=75, allergyStatus="listed",
                      rules=[dict(food="Peanut", rule="apart")])
        api(home + "/preferences/" + pr["member"], dict(values=pr, version=0))
    before = profiles()
    page.goto(ADMIN + "/manage")
    page.locator("#token").fill(TOKEN)
    page.locator("#auth button").click()
    page.locator("#list button").click()
    page.locator("#copyWeek").click()
    dialog = page.get_by_role("dialog", name="Copy week")
    source = dialog.get_by_role("combobox",name="From", exact=True)
    dest = dialog.get_by_role("combobox",name="To", exact=True)
    confirm = dialog.get_by_role("button", name="Confirm")
    expect(source.locator("option")).to_have_count(5)
    source.select_option("m1")
    dest.select_option("m4")
    expect(confirm).to_be_disabled()
    expect(dialog).to_contain_text("adult meal prep")
    source.select_option("m3")
    expect(dest.locator('option[value="m3"]')).to_have_js_property("disabled", True)
    expect(dialog).to_contain_text("5 changes")
    expect(dialog.locator("li")).to_have_count(5)
    dialog.get_by_role("button", name="Cancel").click()
    assert before == profiles()

    def calendar(i):
        return page.locator("#schedule-m" + str(i))

    def rows(i):
        return calendar(i).locator("div > details").filter(has=page.locator(".copy-day"))

    page.get_by_role("button", name="Meal schedule for River").click()
    calendar(3).locator(".week-copy-link").click()
    expect(source).to_have_value("m3")
    dest.select_option("m4")
    expect(dialog.locator("li")).to_have_count(5)
    confirm.click()
    expect(calendar(4)).to_be_visible()
    assert before == profiles()
    rows(4).first.locator("summary").click()
    rows(4).first.get_by_role("combobox", name="Lunch", include_hidden=True).select_option("pack")
    expect(rows(3).first.get_by_role("combobox", name="Lunch", include_hidden=True)).to_have_value("school")
    expect(rows(4).nth(1).get_by_role("combobox", name="Lunch", include_hidden=True)).to_have_value("school")
    calendar(4).locator("..").get_by_role("button", name="Save profile").click()
    expect(page.locator("#status")).to_contain_text("Sky’s profile was saved")
    after = profiles()
    assert before[:3] == after[:3]
    expected = before[3]
    expected["version"] += 1
    expected["days"][:7] = before[2]["days"][:7]
    expected["days"][0] = [*expected["days"][0]]
    expected["days"][0][2] = "pack"
    assert expected == after[3]

    page.locator("#refresh").click()
    page.get_by_role("button", name="Meal schedule for Sky").click()
    expect(rows(4).first.get_by_role("combobox", name="Lunch", include_hidden=True)).to_have_value("pack")
    calendar(4).get_by_label("Alternate weeks").check()
    page.get_by_role("button", name="Meal schedule for River").click()
    rows(3).first.locator("summary").click()
    rows(3).first.get_by_role("combobox", name="Dinner", include_hidden=True).select_option("away")
    calendar(3).locator(".week-copy-link").click()
    dest.select_option("m4")
    dialog.get_by_role("combobox",name="To week").select_option("1")
    confirm.click()
    expect(rows(4).nth(7).get_by_role("combobox", name="Dinner", include_hidden=True)).to_have_value("away")
    expect(rows(4).first.get_by_role("combobox", name="Lunch", include_hidden=True)).to_have_value("pack")
    calendar(4).locator("..").get_by_role("button", name="Save profile").click()
    expect(page.locator("#status")).to_contain_text("Sky’s profile was saved")
    expect(rows(3).first.get_by_role("combobox", name="Dinner", include_hidden=True)).to_have_value("away")
    result = profiles()
    assert result[2] == before[2]
    assert result[3]["days"][7][4] == "away" and result[3]["days"][0][4] == "home"
    page.locator("#copyWeek").click()
    source.select_option("m1")
    dest.select_option("m2")
    confirm.click()
    expect(rows(2).nth(1).get_by_role("combobox", name="Lunch", include_hidden=True)).to_have_value("prep")


try:
    with sync_playwright() as p:
        engine = getattr(p, os.getenv("ENGINE", "chromium"))
        options = dict(executable_path=os.getenv("CHROMIUM_PATH", "/usr/bin/chromium"),
                       args=["--no-sandbox"]) if engine == p.chromium else {}
        browser = engine.launch(**options)
        errors = []
        page = browser.new_page()
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.route(ADMIN + "/**", handle)
        page.set_default_timeout(4000)
        run(page)
        browser.close()
        assert not errors, errors
        print("Weekly schedule copy passed.")
finally:
    worker.terminate()
    worker.wait()
