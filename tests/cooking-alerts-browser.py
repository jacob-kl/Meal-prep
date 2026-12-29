"""Exercise the packaged phone client with a local Android message port and synthetic access state."""
import os
import re
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
APK = ROOT / "mobile/out/The-Shire-Table.apk"
ORIGIN = "https://appassets.androidplatform.net/"
with sync_playwright() as p, zipfile.ZipFile(APK) as apk:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
                                args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 393, "height": 855}, is_mobile=True, has_touch=True)
    page.set_default_timeout(4500)
    page.clock.install(time="2026-12-28T12:00:00Z")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def route(r):
        path = r.request.url.removeprefix(ORIGIN)
        mime = {".html": "text/html", ".js": "text/javascript", ".css": "text/css",
                ".svg": "image/svg+xml", ".json": "application/json"}[Path(path).suffix]
        r.fulfill(content_type=mime, body=apk.read("assets/" + path))

    page.route(ORIGIN + "**", route)
    page.goto(ORIGIN + "index.html")
    state = {"floating": "off", "access": "notifications", "armed": {}, "focus": None, "testUntil": 0}
    messages = []

    def native(msg):
        if msg["kind"] == "appInfo":
            return {"status": 200, "versionCode": 9, "versionName": "1.0.9", "network": "offline"}
        assert msg["kind"] == "cookTimer"
        assert "auth" not in msg
        messages.append(msg)
        action = msg["action"]
        if action == "enable":
            state["access"] = {"notifications": "alarms", "alarms": "ready"}[state["access"]]
        elif action == "floatEnable":
            state["floating"] = "permission" if state["floating"] == "off" else "on"
        elif action == "floatDisable":
            state["floating"] = "off"
        elif action == "start":
            assert re.fullmatch("[a-f0-9]{32}",msg["token"])
            state["armed"][msg["token"]] = msg
        elif action == "test":
            state["testUntil"] = msg["testNow"] + 10000
        elif action == "cancel":
            if msg["token"] == "test":
                state["testUntil"] = 0
            else:
                state["armed"].pop(msg["token"], None)
        else:
            assert action == "status"
        focus = state["focus"]
        state["focus"] = None
        return {"status": 200, "floating": state["floating"], "access": state["access"], "focus": focus, "testUntil": state["testUntil"],
                "armed": list(state["armed"]) if state["access"] == "ready" else []}

    page.expose_function("deviceCommand", native)

    def connect():
        page.locator(".settings-trigger").wait_for()
        page.evaluate("""()=>{
          const link=new MessageChannel();
          window.refreshTimers=()=>link.port2.postMessage(JSON.stringify({kind:"timerRefresh"}));
          link.port2.onmessage=async e=>{
            const msg=JSON.parse(e.data);
            link.port2.postMessage(JSON.stringify({...await deviceCommand({...msg,testNow:Date.now()}),id:msg.id}));
          };
          window.postMessage("shire-android","*",[link.port1]);
        }""")

    def tap(name):
        page.get_by_role("button", name=name, exact=True).first.tap()

    connect()
    tap("Settings")
    page.locator(".timer-settings summary").tap()
    expect(page.locator(".timer-settings")).to_contain_text("Allow notifications")
    assert all(m["action"] == "status" for m in messages)
    tap("Allow notifications")
    tap("Allow alarms & reminders")
    tap("Float over other apps")
    expect(page.locator(".float-settings")).to_contain_text("select The Shire Table")
    state["floating"] = "on"
    page.evaluate("refreshTimers()")
    expect(page.locator(".float-settings")).to_contain_text("Floating timer · On")
    expect(page.locator(".float-settings")).to_contain_text("Tap the time to return to the app")
    tap("Test in 10 seconds")
    expect(page.locator(".timer-settings")).to_contain_text("Switch apps now")
    page.get_by_role("button", name=re.compile("Cancel test")).tap()
    expect(page.locator(".timer-settings")).to_contain_text("Test in 10 seconds")
    tap("Close settings")
    tap("Cook")
    page.locator(".cook-check input").first.check()
    tap("Start cooking")
    page.get_by_role("button", name=re.compile("Start timer")).first.tap()
    expect(page.locator(".cook-footer")).to_contain_text("Background alerts on")
    page.get_by_role("button", name=re.compile("Start timer")).first.tap()
    expect(page.locator(".cook-clock")).to_have_count(2)
    expect(page.locator(".cook-footer")).to_contain_text("Background alerts on")
    first, second = state["armed"]
    assert state["armed"][first]["step"] == 1 and state["armed"][second]["step"] == 1
    assert state["armed"][second]["label"] == "Check at 6 minutes"
    # Android's × hides the display, then returning to the app refreshes its status.
    deadlines = [t["until"] for t in state["armed"].values()]
    state["floating"] = "hidden"
    page.evaluate("refreshTimers()")
    tap("Show floating timer")
    expect(page.locator(".float-shortcut")).to_have_count(0)
    assert state["floating"] == "on"
    assert [t["until"] for t in state["armed"].values()] == deadlines
    expect(page.locator(".cook-clock")).to_have_count(2)
    tap("Cancel")
    expect(page.locator(".cook-clock")).to_have_count(1)
    tap("Next step")
    tap("Save & close")
    assert list(state["armed"]) == [second]
    # Tapping a still-running clock should return to its step even after Save & close.
    state["focus"] = second
    page.evaluate("refreshTimers()")
    expect(page.locator(".cooking-room")).to_be_visible()
    expect(page.locator(".cook-main h3")).to_contain_text("Step 1 of")
    expect(page.locator(".cook-clock")).to_contain_text("Check at 6 minutes")
    expect(page.locator('.cook-clock [role="timer"]')).to_be_visible()
    assert state["armed"][second]["until"] == deadlines[1]
    assert len([m for m in messages if m["action"] == "start"]) == 2
    tap("Save & close")
    tap("Settings")
    page.locator(".timer-settings summary").tap()
    tap("Turn off floating timer")
    expect(page.locator(".float-settings")).to_contain_text("Float over other apps")
    assert list(state["armed"]) == [second]
    tap("Close settings")
    # Recreate the WebView after the app was closed. Simulate tapping Android's alert.
    state["focus"] = second
    state["armed"].clear()
    page.clock.fast_forward(361000)
    page.reload()
    connect()
    expect(page.locator(".cooking-room")).to_be_visible()
    expect(page.locator(".cook-main h3")).to_contain_text("Step 1 of")
    expect(page.locator(".cook-clock")).to_contain_text("Check now")
    tap("Dismiss")
    tap("Back")
    expect(page.locator(".cook-check input").first).to_be_checked()
    tap("Save & close")
    assert len([m for m in messages if m["action"] == "start"]) == 2
    assert any(m.get("token") == second and m["action"] == "cancel" for m in messages)
    # A denied permission must never be reported as a scheduled background alarm.
    state["access"] = "channel"
    page.evaluate("refreshTimers()")
    tap("Resume cooking")
    tap("Start cooking")
    page.get_by_role("button",name=re.compile("Start timer")).first.tap()
    expect(page.locator(".cook-footer")).to_contain_text("Keep Cook open")
    expect(page.locator(".cook-clock")).to_have_count(1)
    # Grant access while the same timer is active, then tap the notification with Settings open.
    state["access"] = "ready"
    page.evaluate("refreshTimers()")
    expect(page.locator(".cook-footer")).to_contain_text("Background alerts on")
    token, = state["armed"]
    tap("Save & close")
    tap("Settings")
    page.clock.fast_forward(721000)
    state["focus"] = token
    state["armed"].clear()
    page.evaluate("refreshTimers()")
    expect(page.locator("#table-settings")).not_to_be_visible()
    expect(page.locator(".cook-clock")).to_contain_text("Check now")
    tap("Dismiss")
    tap("Save & close")
    assert not errors, errors
    page.goto((ROOT / "offline.html").as_uri())
    expect(page.locator(".timer-settings")).to_have_count(0)
    tap("Cook")
    tap("Start cooking")
    page.get_by_role("button",name=re.compile("Start timer")).first.tap()
    expect(page.locator(".cook-footer")).to_contain_text("Keep this view open")
    assert not errors, errors
    browser.close()
print("Timer permissions, floating timer return, hide and restore, test alert, simultaneous timers, cancel, warm and cold notification return, progress and offline fallback passed.")
