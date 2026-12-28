"""Run with Playwright and Chromium against the generated offline app."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'),
                                args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 393, 'height': 855}, is_mobile=True, has_touch=True,
                            timezone_id='America/Los_Angeles')
    page.set_default_timeout(5000)
    page.clock.install(time='2026-12-28T10:00:00-08:00')
    page.goto((ROOT / 'offline.html').as_uri())
    log = page.get_by_role('region', name='Water tracker')
    total = log.locator('.water-amount')
    expand = log.locator('.water-toggle')
    add = log.get_by_role('button', name='Add 16 oz of water')
    undo = log.get_by_role('button', name='Undo last water change')
    grid = log.locator('.water-grid')
    expect(grid).to_be_hidden()
    # A same-day record from 1.0.5 may contain gaps in arbitrary positions.
    page.evaluate("""localStorage.setItem('jl_water',JSON.stringify({
        date:'2026-12-28',glasses:[false,true,true,false,true,true,true,true]
    }))""")
    page.reload()
    expect(total).to_have_text('32 of 128 oz')
    add.tap()
    expect(total).to_have_text('48 of 128 oz')
    expand.tap()
    expect(log.get_by_role('button', name='Glass 2, 16 oz')).to_have_attribute('aria-pressed', 'true')
    undo.tap()
    expect(total).to_have_text('32 of 128 oz')
    log.get_by_role('button', name='Glass 4, 16 oz').tap()
    page.reload()
    expect(grid).to_be_visible()
    expect(total).to_have_text('16 of 128 oz')
    for _ in range(7):
        add.tap()
    expect(add).to_be_disabled()
    expect(total).to_contain_text('Goal met')
    for width in [320, 360, 393, 430, 541, 920]:
        page.set_viewport_size({'width': width, 'height': 850})
        assert log.evaluate('e=>e.scrollWidth<=e.clientWidth')
        assert grid.evaluate('e=>new Set(Array.from(e.children,b=>b.offsetTop)).size') == (2 if width <= 540 else 1)
    log.get_by_role('button', name='Reset').tap()
    expect(total).to_have_text('0 of 128 oz')
    undo.tap()
    expect(total).to_contain_text('Goal met')
    expand.tap()
    page.clock.fast_forward(14 * 60 * 60 * 1000 + 1000)
    expect(total).to_have_text('0 of 128 oz')
    expect(grid).to_be_hidden()
    expect(undo).to_have_count(0)
    add.tap()
    expect(total).to_have_text('16 of 128 oz')
    # A corrupt or partial record should never prevent the rest of the planner from opening.
    page.evaluate("""localStorage.setItem('jl_water',JSON.stringify({date:'2026-12-29',glasses:[true]}))""")
    page.reload()
    expect(total).to_have_text('0 of 128 oz')
    expect(page.locator('.main-tabs')).to_be_visible()
    browser.close()
print('Legacy totals, quick add, manual changes, reset, undo, layout, midnight and data recovery passed.')
