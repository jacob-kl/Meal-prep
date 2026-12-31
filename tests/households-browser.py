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
        assert b'Cauliflower mash, cabbage' not in apk.read('assets/assets/app.bundle.js')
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
              'totalMinutes':10,'workingMinutes':10}],'serve':'One bowl each.','portions':{'m1':{'serving':'One bowl','calories':90,'carbs':21.5,'fiber':4.5}}}],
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
                return dict(status=200,versionCode=12,versionName='1.0.12',network='offline')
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
        # Check the notice before the first PIN, between PINs and after both are saved.
        def sample_request(path, data, token=None):
            result=service(dict(path=path,method='POST',body=json.dumps(data),
                                auth='Bearer '+token if token else ''))
            assert result['status']==200,path
            return json.loads(result['body'])
        creds={'surname':'Willow','key':'TW1234'}
        sample_request('/manage/homes',{**creds,'members':[
            {'name':'Sky','role':'parent'}, {'name':'Jo','role':'parent'},
            {'name':'Kay','role':'teen','age':15,'login':True},
            {'name':'Lou','role':'child','age':6}, {'name':'Rey','role':'infant'}]},'fake-admin'*6)
        for count in range(3):
            phone.locator('#surname').fill(creds['surname'])
            phone.locator('#key').fill(creds['key'])
            visit(phone,'Sign in')
            phone.locator('#members').wait_for()
            hint=phone.locator('.teen-pin-help')
            if count<2:
                expect(hint).to_contain_text('All parents must set up a PIN before teen sign-in is available.')
                expect(hint).to_contain_text('Settings → Set my PIN')
                expect(phone.locator('#members')).not_to_contain_text('Kay')
                capture(phone,'parents-'+str(count))
                pending=sample_request('/access',creds)
                signed=sample_request('/profile',dict(member='m'+str(count+1)),pending['token'])
                sample_request('/pin',dict(pin='3478'),signed['token'])
            else:
                expect(hint).to_have_count(0)
                expect(phone.locator('#members')).to_contain_text('Kay')
                capture(phone,'parents-2')
            phone.locator('#another').click()
            phone.locator('#login').wait_for()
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
        phone.locator('.family-days button').nth(2).click()
        expect(phone.locator('.family-meal')).to_contain_text('Apple salad')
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
        expect(form.locator('[name=carbBasis]')).to_have_value('total')
        form.locator('[name=macroMode]').select_option('grams')
        form.locator('[name=carbBasis]').select_option('net')
        for key,value in [('protein','132.5'),('carbs','35'),('fat','110'),('fiber','24')]:
            form.locator('[name='+key+']').fill(value)
        expect(form.locator('output')).to_contain_text('132.5 g protein · 35 g net carbs · 110 g fat')
        form.locator('[name=macroMode]').select_option('percent')
        form.locator('[name=macroMode]').select_option('grams')
        expect(form.locator('[name=protein]')).to_have_value('132.5')
        form.locator('[name=diet]').select_option('Keto')
        expect(form.locator('[name=carbs]')).to_have_value('35')
        expect(form).not_to_contain_text('Previous keto plan')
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
        expect(admin.locator('#people')).to_contain_text('132.5 g protein · 35 g net carbs')
        visit(phone,'Nourishment')
        phone.locator('.family-days button').nth(2).click()
        expect(phone.locator('.member-targets')).to_contain_text('35 g net carbs')
        expect(phone.locator('body')).to_contain_text('17 g net carbs · 21.5 g total carbs')
        expect(admin.locator('#review')).to_contain_text('Apple salad')
        offline=True
        phone.reload()
        expect(phone.locator('body')).to_contain_text('Showing your saved menu')
        visit(phone,'The week')
        day=phone.locator('.family-day>button').nth(2)
        expect(day).to_have_attribute('aria-expanded','false')
        day.click()
        expect(phone.locator('.family-meal')).to_contain_text('Apple salad')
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
        # Fictional family. Exercise measured menu publication and a real packaged WebView session.
        admin.locator('#new summary').click()
        admin.locator('#surname').fill('Gardner')
        admin.locator('#names').fill('Sam\nKit\nTess\nIvy')
        roles=admin.locator('#newRoles select')
        roles.nth(0).select_option('parent')
        for i,age in [(2,'6'),(3,'3')]:
            roles.nth(i).select_option('child')
            admin.locator('#newRoles input[type=number]').nth(i).fill(age)
        admin.locator('#key').fill('TEST67')
        visit(admin,'Create household')
        expect(admin.locator('#roster')).to_contain_text('Tess')
        for i,name in enumerate(['Sam','Kit','Tess','Ivy']):
            row=admin.locator('#people>details').nth(i)
            row.locator('summary').first.click()
            if i<2:
                row.get_by_text('Food preferences & allergies',exact=True).click()
            row.locator('select[name=allergyStatus]').select_option('none')
            if i==2:
                row.locator('input[name=retry]').check()
            visit(row,'Save profile')
            expect(admin.locator('#status')).to_contain_text(name+'’s profile was saved')
        admin.locator('#week').fill('2026-W53')
        visit(admin,'Start family template')
        admin.locator('#previewButton').click()
        expect(admin.locator('#preview')).to_contain_text('1.51 lb · 685 g')
        expect(admin.locator('#preview')).to_contain_text('64 g')

        # A mixed deployment must still show the calculated totals and require review.
        older=browser.new_page()
        older.set_default_timeout(5500)
        older.route(ADMIN+'**',handle)
        def old_family(route):
            js=service(dict(path='/family.js',method='GET'))['body']
            route.fulfill(content_type='text/javascript',body=js+'\ndelete FamilyPlan.shoppingAmount;')
        older.route(ADMIN+'family.js*',old_family)
        older.goto(ADMIN+'manage')
        older.locator('#token').fill('fake-admin'*6)
        visit(older,'Open planner')
        older.locator('#list button').filter(has_text='Gardner').click()
        content=admin.locator('#draft').input_value()
        older.locator('#upload').set_input_files({'name':'week.json','mimeType':'application/json','buffer':content.encode()})
        expect(older.locator('#preview')).to_contain_text('Groceries are shown in recipe units')
        expect(older.locator('#preview details').last).to_contain_text('685 g')
        expect(older.locator('#preview details').last).to_contain_text('64 g')
        expect(older.locator('#reviewed')).not_to_be_checked()
        older.locator('#publish').click()
        expect(older.locator('#status')).to_contain_text('Review member allergies and portions first')
        assert json.loads(older.locator('#draft').input_value())==json.loads(content)
        older.close()
        admin.locator('#reviewed').check()
        admin.locator('#publish').click()
        expect(admin.locator('#status')).to_contain_text('published for')
        visit(admin,'Open week')
        expect(admin.locator('#preview')).to_contain_text('685 g')
        draft=json.loads(admin.locator('#draft').input_value())
        assert draft['meals'][0]['plates']['m3']['options']['same']['items']['rice']==40
        phone.locator('#surname').fill('Gardner')
        phone.locator('#key').fill('TEST67')
        visit(phone,'Sign in')
        visit(phone,'Sam')
        visit(phone,'The week')
        expect(phone.locator('.family-day>button')).to_have_count(7)
        expect(phone.locator('.family-meal')).to_have_count(0)
        day=phone.locator('.family-day>button').first
        day.click()
        expect(day).to_have_attribute('aria-expanded','true')
        day.click()
        expect(phone.locator('.family-meal')).to_have_count(0)
        day.click()
        phone.locator('.family-ingredients>summary').click()
        chicken=phone.locator('.serving-food').first
        chicken.locator('summary').click()
        expect(chicken.locator('.serving-row')).to_have_count(4)
        expect(chicken).to_contain_text('262.5 g')
        expect(chicken).to_contain_text('100 g')
        phone.locator('.serving-toggle>summary').click()
        guide=phone.locator('.serving-toggle')
        expect(guide.locator('svg path')).to_have_count(4)
        guide.locator('select').select_option('rice')
        expect(guide.locator('svg path')).to_have_count(2)
        expect(guide.locator('.plate-key')).to_contain_text('40 g')
        phone.locator('.family-plates>summary').click()
        plate=phone.locator('.child-plate').first
        visit(phone,'More for Tess')
        expect(plate).to_contain_text('125 g')
        expect(guide.locator('.plate-key')).to_contain_text('50 g')
        expect(chicken).to_contain_text('125 g')
        expect(chicken.locator('summary')).to_contain_text('710 g')
        expect(plate.locator('input[type=checkbox]')).to_be_enabled()
        plate.locator('input[type=checkbox]').click()
        expect(plate.locator('input[type=checkbox]')).to_be_checked()
        expect(plate).to_contain_text('Carrots · 10 g')
        expect(plate.locator('input[type=checkbox]')).to_be_enabled()
        plate.scroll_into_view_if_needed()
        capture(phone,'family')
        plate.locator('.child-feedback>summary').click()
        visit(plate,'No')
        plate.locator('.child-feedback select').first.select_option('texture')
        plate.locator('.child-feedback select').nth(1).select_option('cabbage')
        visit(plate,'Declined')
        visit(plate,'Save feedback')
        expect(plate).to_contain_text('Review feedback')
        visit(phone,'Provisions')
        expect(phone.locator('.family-groceries')).to_contain_text('1.57 lb · 710 g')
        expect(phone.locator('.family-groceries')).to_contain_text('74 g')
        visit(admin,'Refresh')
        expect(admin.locator('#review')).to_contain_text('Texture')
        visit(phone,'Settings')
        phone.locator('.young-profiles>summary').click()
        phone.locator('.young-profiles>details>summary').first.click()
        young_form=phone.locator('.young-editor').first
        young_form.get_by_text('Meal schedule',exact=True).click()
        young_form.get_by_text('Monday',exact=True).first.click()
        young_form.locator('details[open] details[open] select').nth(4).select_option('away')
        visit(young_form,'Save profile')
        expect(phone.locator('.young-profiles')).to_contain_text('Profile saved')
        visit(phone,'Close settings')
        expect(phone.locator('.family-groceries')).to_contain_text('585 g')
        expect(phone.locator('.family-groceries')).to_contain_text('24 g')
        # One adult skips the meal. Keep the other adult and the remaining child.
        visit(phone,'Settings')
        phone.get_by_text('Diet, macros & food preferences',exact=True).click()
        adult=phone.locator('.profile-fields:has([name=diet])')
        calendar=adult.locator('.meal-schedule')
        calendar.locator('summary').first.click()
        calendar.get_by_text('Monday',exact=True).click()
        calendar.locator('details[open] select').nth(4).select_option('skip')
        visit(adult,'Save profile')
        expect(adult).to_contain_text('Profile saved')
        visit(phone,'Close settings')
        expect(phone.locator('.family-groceries')).to_contain_text('322.5 g')
        visit(admin,'Refresh')
        visit(admin,'Open week')
        expect(admin.locator('#preview')).to_contain_text('322.5 g')
        visit(phone,'Settings')
        visit(phone,'Log out')
        phone.locator('#login').wait_for()
        admin.locator('#new summary').click()
        admin.locator('#surname').fill('Owner')
        admin.locator('#key').fill('OWNER1')
        admin.locator('#original').check()
        visit(admin,'Create household')
        expect(admin.locator('#owner')).to_be_visible()
        expect(admin.locator('#people')).to_contain_text('203 g protein · 20 g net carbs · 126 g fat')
        expect(admin.locator('#people')).to_contain_text('103 g protein · 20 g net carbs · 97 g fat')
        laine=admin.locator('#people > details').nth(1)
        laine.locator('summary').first.click()
        expect(laine.locator('[name=calories]')).to_have_value('1363')
        expect(laine.locator('[name=protein]')).to_have_value('103')
        expect(laine.locator('[name=carbBasis]')).to_have_value('net')
        laine.locator('[name=carbBasis]').select_option('total')
        laine.get_by_text('Food preferences & allergies',exact=True).click()
        laine.locator('[name=allergies]').fill('Test only')
        laine.get_by_text('Previous keto plan',exact=True).click()
        visit(laine,'Use previous targets')
        expect(laine.locator('[name=carbBasis]')).to_have_value('net')
        expect(laine.locator('[name=allergies]')).to_have_value('Test only')
        visit(laine,'Save profile')
        expect(admin.locator('#people')).to_contain_text('Test only')
        phone.locator('#surname').fill('Owner')
        phone.locator('#key').fill('OWNER1')
        visit(phone,'Sign in')
        visit(phone,'Jake')
        phone.locator('.settings-trigger').wait_for(timeout=15000)
        expect(phone.locator('body')).to_contain_text('Laine')
        expect(phone.locator('body')).not_to_contain_text('Apple salad')
        visit(phone,'Nourishment')
        expect(phone.locator('.member-targets')).to_contain_text('2030 kcal · 203 g protein · 20 g net carbs')
        visit(phone,'Settings')
        phone.get_by_text('Diet, macros & food preferences',exact=True).click()
        expect(form.locator('[name=protein]')).to_have_value('203')
        expect(form.locator('[name=carbBasis]')).to_have_value('net')
        form.locator('[name=carbBasis]').scroll_into_view_if_needed()
        capture(phone,'restored')
        form.locator('[name=carbs]').fill('24.5')
        form.locator('[name=carbBasis]').select_option('total')
        visit(form,'Save profile')
        expect(form).to_contain_text('Profile saved')
        phone.locator('.settings-close').click()
        expect(phone.locator('.member-targets')).to_contain_text('24.5 g total carbs')
        expect(phone.locator('.member-targets')).not_to_contain_text('Test only')
        phone.reload()
        phone.locator('.settings-trigger').wait_for(timeout=15000)
        visit(phone,'Nourishment')
        expect(phone.locator('.member-targets')).to_contain_text('24.5 g total carbs')
        assert not errors,errors
        browser.close()
        print('Planner, profiles, same-surname separation, menu publication, feedback, groceries, PIN and logout passed.')
finally:
    child.stdin.close()
    child.wait()
