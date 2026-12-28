"""Optional browser integration test: pip install playwright; Chromium required.
Runs the real offline bundle in two independent browser contexts with a mock sync API.
"""
import json, os, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
remote={}; unavailable=False

def open_feedback(page):
    page.get_by_role('button',name='Settings',exact=True).click()
    page.locator('#table-settings summary',has_text='Meal feedback').click()

def sync_feedback(page):
    open_feedback(page)
    page.get_by_role('button',name='Sync now',exact=True).click()
    page.get_by_role('button',name='Close settings').click()

def route_handler(route):
    req=route.request
    if unavailable:
        route.fulfill(status=503,body='offline',headers={'Access-Control-Allow-Origin':'*'});return
    person={'Bearer jake-test':'Jake','Bearer laine-test':'Laine'}.get(req.headers.get('authorization'))
    headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'}
    if req.method=='OPTIONS':route.fulfill(status=204,headers=headers);return
    if not person:route.fulfill(status=401,headers=headers);return
    if req.method=='POST':
        row=req.post_data_json;assert row['rater']==person
        remote[row['id']]=row;body={'person':person,'record':row}
    else:body={'person':person,'feedback':list(remote.values())}
    route.fulfill(status=200,headers=headers,content_type='application/json',body=json.dumps(body))

server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    pages=[]
    for name in ('Jake','Laine'):
        ctx=browser.new_context();page=ctx.new_page();pages.append(page)
        page.on('pageerror',lambda e: print('PAGE ERROR:',e))
        page.route('https://feedback.example/**',route_handler)
        page.goto(f'http://127.0.0.1:{server.server_port}/offline.html')
        open_feedback(page)
        page.get_by_label('Who is rating?').select_option(name)
        page.get_by_label('Shared sync URL').fill('https://feedback.example')
        page.get_by_label('Personal access code',exact=True).fill(name.lower()+'-test')
        page.get_by_role('button',name='Save settings').click()
        expect(page.get_by_text('Synced ·',exact=False).first).to_be_visible(timeout=10000)
        page.get_by_role('button',name='Close settings').click()
    jake,laine=pages
    unavailable=True
    jake.get_by_role('slider',name='Meal rating').first.focus();jake.keyboard.press('Home')
    jake.get_by_text('Add notes (optional)',exact=True).first.click();jake.get_by_label('Meal feedback notes').first.fill('Too salty')
    jake.get_by_role('button',name='Save feedback',exact=False).first.click()
    expect(jake.get_by_text('Saved locally · pending sync').first).to_be_visible()
    jake.reload();expect(jake.get_by_text('Saved locally · pending sync').first).to_be_visible()
    unavailable=False
    sync_feedback(jake)
    expect(jake.get_by_text('Synced',exact=True).first).to_be_visible(timeout=10000)
    laine.get_by_role('slider',name='Meal rating').first.focus();laine.keyboard.press('End')
    laine.get_by_text('Add notes (optional)',exact=True).first.click();laine.get_by_label('Meal feedback notes').first.fill('Loved it')
    laine.get_by_role('button',name='Save feedback',exact=False).first.click()
    expect(laine.get_by_text('Synced',exact=True).first).to_be_visible(timeout=10000)
    assert len(remote)==2 and {r['rating'] for r in remote.values()}=={0,10}
    sync_feedback(jake)
    expect(jake.get_by_text('Laine: 10/10 · Loved it',exact=True).first).to_be_visible(timeout=10000)
    browser.close()
server.shutdown()
print('Two independent browser contexts, offline queue/reload, shared sync, notes and independent scores passed (mock API).')
