"""Offline browser test for the access-code reveal control. Requires Playwright + Chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
TEST_CODE = "fake-access-code-for-test"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
        args=["--no-sandbox"],
    )
    page = browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
    page.route("https://feedback.example/**", lambda r: r.fulfill(
        status=200, content_type="application/json",
        body='{"person":"Jake","feedback":[]}', headers={"Access-Control-Allow-Origin": "*"}
    ))
    page.goto((ROOT / "offline.html").as_uri())
    gear = page.get_by_role("button", name="Settings", exact=True)
    sheet = page.locator("#table-settings")
    panel = sheet.locator("details").filter(has=page.locator("summary", has_text="Meal feedback"))
    expect(gear).to_be_visible()
    expect(sheet).to_be_hidden()
    gear.click()
    expect(sheet).to_be_visible()
    panel.locator("summary").click()
    field = page.get_by_label("Personal access code", exact=True)
    field.fill(TEST_CODE)
    expect(field).to_have_attribute("type", "password")
    page.get_by_role("button", name="Show personal access code", exact=True).click()
    expect(field).to_have_attribute("type", "text")
    expect(field).to_have_value(TEST_CODE)
    page.get_by_role("button", name="Hide personal access code", exact=True).click()
    expect(field).to_have_attribute("type", "password")
    expect(field).to_have_value(TEST_CODE)
    page.get_by_role("button", name="Show personal access code", exact=True).click()
    panel.locator("summary").click()
    panel.locator("summary").click()
    expect(field).to_have_attribute("type", "password")
    page.get_by_role("button", name="Show personal access code", exact=True).click()
    page.get_by_label("Who is rating?").select_option("Jake")
    page.get_by_label("Shared sync URL").fill("https://feedback.example")
    page.get_by_role("button", name="Save settings", exact=True).click()
    expect(field).to_have_attribute("type", "password")
    expect(field).to_have_value(TEST_CODE)
    assert page.evaluate("JSON.parse(localStorage.getItem('jl_feedback_config_v2')).code") == TEST_CODE
    page.get_by_role("button", name="Show personal access code", exact=True).click()
    expect(field).to_have_attribute("type", "text")
    page.keyboard.press("Escape")
    expect(sheet).to_be_hidden()
    expect(field).to_have_attribute("type", "password")
    expect(gear).to_be_focused()
    gear.click()
    expect(panel).not_to_have_attribute("open", "")
    page.get_by_role("button", name="Close settings").click()
    page.reload()
    gear.click()
    panel.locator("summary").click()
    expect(field).to_have_attribute("type", "password")
    expect(field).to_have_value(TEST_CODE)
    browser.close()

print("Access-code reveal, conceal, value preservation, panel close, and Save remasking passed.")
