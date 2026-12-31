"""Exercise the planner and two independent logins against the packaged client and a local Worker."""
import json
import os
import subprocess
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
APK = ROOT / "mobile/out/The-Shire-Table.apk"
PHONE = "https://appassets.androidplatform.net/"
ADMIN = "https://planner.invalid/"
child = subprocess.Popen(["node", "tests/service-fixture.mjs"], cwd=ROOT, stdin=subprocess.PIPE,
                         stdout=subprocess.PIPE, text=True)
def service(msg):
    child.stdin.write(json.dumps(msg) + '\n')
    child.stdin.flush()
    return json.loads(child.stdout.readline())

def visit(page, name):
    page.get_by_role("button", name=name, exact=True).first.click()

def capture(page, name):
    if os.environ.get('SHIRE_QA'):
        page.screenshot(path=str(Path(os.environ['SHIRE_QA']) / (name + '.png')))

try:
    with sync_playwright() as p, zipfile.ZipFile(APK) as apk:
        assert 'assets/menu.json' not in apk.namelist()
        assert b'Parmesan almond cod with lemon butter' not in apk.read('assets/assets/app.bundle.js')
        browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
        errors=[]
        admin=browser.new_page(viewport={"width":1300,"height":930})
        admin.on('pageerror',lambda e:errors.append(str(e)))
        admin.set_default_timeout(5500)
        def handle(r):
            req=r.request
            result=service(dict(path=req.url[len(ADMIN)-1:],method=req.method,body=req.post_data,auth=req.headers.get("authorization")))
            r.fulfill(status=result['status'],body=result['body'],content_type=result['type'])
        admin.route(ADMIN+'**',handle)
        admin.on('dialog',lambda d:d.accept())
        admin.goto(ADMIN+'manage')
        admin.locator('#token').fill('fake-admin'*6)
        visit(admin,'Open planner')
        admin.locator('#dashboard').wait_for()
        for key in ['AB1234','AB5678']:
            if not admin.locator('#new').evaluate('e=>e.open'):
                admin.locator('#new summary').click()
            admin.locator('#surname').fill('Rivera')
            admin.locator('#names').fill('Alex\nRobin')
            admin.locator('#key').fill(key)
            visit(admin,'Create household')
            expect(admin.locator('#status')).to_contain_text('Household created')
        admin.locator('#list button').first.click()
        expect(admin.locator('#list button').first).to_have_attribute('aria-pressed','true')
        first=admin.locator('#list button').first.get_attribute('data-home')
        row=admin.locator('#people details').first
        row.locator('summary').first.click()
        row.locator('select[name=diet]').select_option('DASH')
        row.get_by_text('Food preferences & allergies',exact=True).click()
        row.locator('textarea[name=allergies]').fill('Tree nuts')
        visit(row,'Save profile')
        expect(admin.locator('#people')).to_contain_text('Tree nuts')
        week={'id':'2026-W53','meals':[{'id':'salad','date':'2026-12-30','slot':'Lunch','servings':2,
           'name':'Apple salad','ingredients':['2 apples'],'methods':[{'id':'original','label':'No cook','steps':['Wash and slice.'],
              'totalMinutes':10,'workingMinutes':10}],'serve':'One bowl each.','portions':{'m1':{'serving':'One bowl','calories':90}}}],
           'groceries':[{'id':'a','name':'Apples','amount':'2'}]}
        admin.locator('#upload').set_input_files({'name':'week.json','mimeType':'application/json','buffer':json.dumps(week).encode()})
        expect(admin.locator('#preview')).to_contain_text('Apple salad')
        admin.locator('#reviewed').check()
        admin.locator('#publish').click()
        expect(admin.locator('#status')).to_contain_text('published for')
        visit(admin,'Open week')
        expect(admin.locator('#preview')).to_contain_text('No cook · 10 min')
        draft=json.loads(admin.locator('#draft').input_value())
        assert draft['home']==first and draft['meals'][0]['methods'][0]['workingMinutes']==10
        admin.locator('#reviewed').check()
        admin.locator('#publish').click()
        expect(admin.locator('#status')).to_contain_text('published for')
        admin.locator('#editor summary').click()
        capture(admin,'planner')
        phone=browser.new_page(viewport={'width':393,'height':850},has_touch=True,is_mobile=True)
        phone.set_default_timeout(6800)
        phone.on('pageerror',lambda e:errors.append(str(e)))
        phone.on('dialog',lambda d:d.accept())
        def route(r):
            path=r.request.url[len(PHONE):]
            mime={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.css':'text/css'}[Path(path).suffix]
            r.fulfill(content_type=mime,body=apk.read('assets/'+path))
        phone.route(PHONE+'**',route)
        offline=False
        def native(msg):
            if msg['kind']=='cookTimer':
                return dict(status=200,access='ready',floating='off',armed=[],testUntil=0)
            if msg['kind']=='appInfo':
                return dict(status=200,versionCode=11,versionName='1.0.11',network='offline')
            assert msg['kind']=='sync'
            if offline:
                return dict(status=0)
            return service(msg)
        phone.expose_function('native',native)
        phone.add_init_script("""document.addEventListener('DOMContentLoaded',()=>{
          const c=new MessageChannel();
          c.port2.onmessage=async e=>{
            const msg=JSON.parse(e.data);
            c.port2.postMessage(JSON.stringify({id:msg.id,...await window.native(msg)}));
          };window.postMessage('shire-android','*',[c.port1]);
        });""")
        phone.goto(PHONE+'index.html')
        capture(phone,'login')
        def login(key,pin=False):
            phone.locator('#surname').fill('rivera')
            phone.locator('#key').fill(key)
            visit(phone,'Sign in')
            if pin:
                phone.get_by_label('Member PIN').fill('4321')
            visit(phone,'Alex · PIN' if pin else 'Alex')
            phone.locator('.settings-trigger').wait_for()
        # Admin list order for identical surnames is independent of insertion order.
        guess=service(dict(method='POST',path='/access',body=json.dumps({'surname':'rivera','key':'AB1234'})))
        keys=['AB1234','AB5678']
        if json.loads(guess['body'])['home']!=first:
            keys.reverse()
        login(keys[0])
        expect(phone.locator('body')).to_contain_text('Apple salad')
        capture(phone,'week')
        visit(phone,'Cook')
        expect(phone.locator('.cooking-room')).to_contain_text('2 apples')
        visit(phone,'Save & close')
        phone.locator('.family-meal').get_by_text('Rate this meal',exact=True).click()
        phone.locator('[role=slider]').press('ArrowRight')
        phone.get_by_role('button',name='Save feedback').click()
        expect(phone.locator('.family-meal')).to_contain_text('Synced')
        visit(phone,'Provisions')
        phone.get_by_label('Apples').check()
        expect(phone.locator('.family-groceries')).to_contain_text('1 of 1 checked')
        visit(phone,'Settings')
        phone.get_by_text('Diet, macros & food preferences',exact=True).click()
        form=phone.locator('form.profile-fields').filter(has=phone.locator('select[name=diet]'))
        expect(form.locator('[name=diet]')).to_have_value('DASH')
        form.locator('select[name=mode]').select_option('estimated')
        for key,value in [('age','35'),('height','65'),('weight','150')]:
            form.locator('input[name='+key+']').fill(value)
        form.locator('[name=sex]').select_option('female')
        form.locator('[name=activity]').select_option('1.55')
        visit(form,'Estimate maintenance')
        assert int(form.locator('[name=calories]').input_value())>2000
        capture(phone,'macros')
        form.locator('[name=mode]').select_option('manual')
        form.locator('[name=calories]').fill('2150')
        visit(form,'Save profile')
        expect(form).to_contain_text('Profile saved')
        phone.get_by_text('Set my PIN',exact=True).click()
        phone.locator('[name=next]').fill('4321')
        phone.locator('[name=confirmation]').fill('4321')
        visit(phone,'Save PIN')
        expect(phone.locator('.account-panel')).to_contain_text('PIN saved')
        visit(phone,'Log out')
        phone.locator('#login').wait_for()
        assert not phone.evaluate("Object.keys(localStorage).some(k=>k.startsWith('st.home.')||k==='shire_session_v1')")
        login(keys[1])
        expect(phone.locator('body')).to_contain_text('hasn’t posted')
        expect(phone.locator('body')).not_to_contain_text('Apple salad')
        visit(phone,'Settings')
        visit(phone,'Log out')
        login(keys[0],True)
        visit(phone,'Provisions')
        expect(phone.locator('.family-groceries')).to_contain_text('1 of 1 checked')
        visit(admin,'Refresh')
        expect(admin.locator('#people')).to_contain_text('2150')
        expect(admin.locator('#review')).to_contain_text('Apple salad')
        offline=True
        phone.reload()
        expect(phone.locator('body')).to_contain_text('Showing your saved menu')
        visit(phone,'The week')
        expect(phone.locator('body')).to_contain_text('Apple salad')
        offline=False
        admin.locator('#people summary').first.click()
        visit(admin,'Reset PIN for Alex')
        expect(admin.locator('#people')).not_to_contain_text('PIN set')
        phone.reload()
        phone.locator('#login').wait_for()
        login(keys[0])
        visit(phone,'Settings')
        visit(phone,'Log out')
        phone.locator('#login').wait_for()
        admin.locator('#new summary').click()
        admin.locator('#surname').fill('Owner')
        admin.locator('#key').fill('OWNER1')
        admin.locator('#original').check()
        visit(admin,'Create household')
        expect(admin.locator('#owner')).to_be_visible()
        phone.locator('#surname').fill('Owner')
        phone.locator('#key').fill('OWNER1')
        visit(phone,'Sign in')
        visit(phone,'Jake')
        phone.locator('.settings-trigger').wait_for(timeout=15000)
        expect(phone.locator('body')).to_contain_text('Laine')
        expect(phone.locator('body')).not_to_contain_text('Apple salad')
        assert not errors,errors
        browser.close()
        print('Planner, profiles, same-surname separation, menu publication, feedback, groceries, PIN and logout passed.')
finally:
    child.stdin.close()
    child.wait()
