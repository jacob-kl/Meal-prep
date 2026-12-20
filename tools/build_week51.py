"""Generate the approved Dec 14–20 Week 51 revision. No changes to feedback or nutrition DB."""
import json, collections, itertools
from pathlib import Path
import week51_plan as p
ROOT=Path(__file__).resolve().parents[1]
W50=json.loads((ROOT/'weeks/2026-W50/week.json').read_text())
DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
DATES=[f'2026-12-{14+i}' for i in range(7)]
R=p.R

def macros(foods):
    cal,pro,net,fat,carbs,fiber=p.macro(foods)
    return dict(cal=round(cal,6),protein=round(pro,6),carbs=round(net,6),fat=round(fat,6),totalCarbs=round(carbs,6),fiber=round(fiber,6),netCarbs=True)
def fmt(k,q):return f'{q:g} {p.units[k]}'
def canon(k,q):return round(q*p.conv.get(k,1),9)
def ingredients(j,l=None):
    combined=collections.Counter(j);combined.update(l or {})
    out=[]
    for k,q in combined.items():
        name=p.labels[k]; unit=p.DB[p.K[k]]['serving_unit']; display=fmt(k,q)
        item=f'{name} — {display}' if l is None else f'{name} — Jake {fmt(k,j.get(k,0))}, Laine {fmt(k,l.get(k,0))}'
        out.append(dict(item=item,itemName=name,nutritionKey=p.K[k],foodKey=k,quantity=canon(k,q),unit=unit,displayQuantity=q,displayUnit=p.units[k],personQuantities={} if l is None else {'jake':canon(k,j.get(k,0)),'laine':canon(k,l.get(k,0))}))
    return out

def shared(k,day,category):
    r=R[k];j,l=r['j'],r['l']; steps=list(r['steps'])
    if k in ('SL','UL'):
        steps.insert(0,'Use the separately listed Jake and Laine quantities. Prepare in two small pots (or cook the measured components separately) so each receives the listed portion. This is one lunch for two, not a batch for both weekend days.')
    return dict(id='w51-'+k.lower(),name=r['name'],day=day,date=DATES[{'FB':4,'FL':4,'SB':5,'SL':5,'UB':6,'UL':6,'X':3}.get(k,int(k[-1])-1 if k[-1].isdigit() else 0)],note=r['desc'],description=r['desc'],jake=macros(j),laine=macros(l),ingredients=ingredients(j,l),steps=steps,recipeCategory=category,foodQuantities={'jake':j,'laine':l},netCarbs=True,**({'servings':{'jake':1,'laine':1,'batch':2},'yieldLabel':'Two portions for today only'} if k in ('SL','UL') else {}))
def single(k,who='l',category='Snack'):
    r=R[k];food=r[who]
    return dict(id=k if who=='l' else 'w51-'+k.lower(),name=r['name'],macros=macros(food),ingredients=ingredients(food),steps=r['steps'],note=r['desc'],description=r['desc'],recipeCategory=category,foodQuantities=food,netCarbs=True)
week={k:W50[k] for k in ('_v','carbBasis','standingPreferences','dailySupplements','planning')}
week.update(id='2026-W51',label='Week of December 14, 2026',dateRange='December 14–20, 2026',subtitle='Six suppers, three packed luncheons, a Thursday sweet and a Friday gym party.',dayDates=DATES,plannedDays=DAYS,fridayOff=True,laineChoiceDays=[0,1,2,3],laineSharedDays=[4,5,6],jakeLunchDays=[0,1,2],unplannedSupperDays=[4],weekendMiniMeals=[],feedbackNote='Four familiar-profile suppers and two exploratory suppers. French onion chicken is a new lunch; reduce sauces without starch. Baked custard should be softly set, not whipped. Positive ratings guide variety, not repeats.',nutritionNote='Jake: 1,750–1,850 planned calories on non-party days, excluding optional shakes. Thursday includes 750 kcal team lunch; Friday party intake is unknown. Thursday steak and custard together stay below 950 kcal. Laine: four weekday choices per slot, Friday breakfast/lunch and gym party, three meals Saturday and Sunday.',sharedDayPlanning={'calorieReference':1500,'plannedMeals':3,'plannedFraction':.8,'plannedCalories':1200,'snackRoomCalories':300,'days':[5,6],'includeFridayWhenOff':True})
week['dinners']=[shared('D'+str(i+1),f'{DAYS[i]} · December {14+i}','Dinner') for i in range(7)]
week['dinners'][4].update(unplanned=True,recipeCategory='Unplanned',note='Gym party; no planned supper, macros or groceries allocated.')
week['dinners'][4].pop('ingredients',None)
week['dinners'][3]['desserts']=[shared('X','Thursday · Dessert','Dessert')]
week['weekendMeals']=[shared(k,f'{DAYS[i]} · {cat}',cat) for i,a,b in [(4,'FB','FL'),(5,'SB','SL'),(6,'UB','UL')] for k,cat in [(a,'Breakfast'),(b,'Lunch')]]
slots=[('B','breakfast','Breakfast','A small start','Breakfast'),('S','secondBreakfast','Second Breakfast','Small portable choices','Snack'),('L','elevenses','Luncheon','Cold crunchy jars','Lunch'),('T','afternoonTea','Afternoon Tea','A little afternoon provision','Snack')]
week['laineChoices']=[dict(id=s,label=label,description=desc,options=[single(f'{prefix}{i}',category=cat) for i in range(1,5)]) for prefix,s,label,desc,cat in slots]
week['samplePicks']=[{s:f'{prefix}{i}' for prefix,s,*_ in slots} for i in range(1,5)]
lunch=single('JL','j','Lunch'); batch={k:q*3 for k,q in R['JL']['j'].items()};lunch.update(id='w51-jake-lunch',ingredients=ingredients(batch),batchDays=3,servingDays=[0,1,2],batchQuantities=batch,steps=[R['JL']['steps'][0].replace('For 3 bowls multiply every amount by 3. ','')]+R['JL']['steps'][1:],batchMethodTemplates=[R['JL']['steps'][0].replace('For 3 bowls multiply every amount by 3. ',''),R['JL']['steps'][1],R['JL']['steps'][2].replace('3 containers','{count} containers')]);week['jakeLunch']=lunch
extras=[]
for i in range(4):
    m=single('J'+str(i+1),'j');m.update(day=DAYS[i]+' · Afternoon Tea',days=[i]);extras.append(m)
week['extras']=week['jakePlannedExtras']=extras
shake={'whey':30,'almilk':240};week['jakeSnacks']=[dict(id='w51-shake',name='Optional whey shake',macros=macros(shake),ingredients=ingredients(shake),foodQuantities=shake,steps=['Blend whey isolate and unsweetened almond milk until smooth.'],note='Outside planned food totals; shopping allows up to seven shakes.',optional=True,excludedFromPlan=True,recipeCategory='Snack')];week['jakeSnacksOptional']=True
week['prepPlan']=[
'Sunday: Cook all three French onion chicken bowls. Cool promptly in shallow containers and refrigerate at 40°F or below within two hours. Label Mon, Tue and Wed; reheat each to 165°F. Freeze Wednesday’s portion if preferred and thaw in the refrigerator Tuesday night.',
'Sunday: Cook ground pork and ground turkey as separate batches; divide raw portions before cooking or apportion each cooked batch in proportion to raw weights. Pork 160°F, turkey 165°F. Cool promptly. Pack cold jars with dressing at the bottom; keep nuts and bacon separate. Refrigerate Mon–Wed portions; freeze Thursday cooked proteins and thaw Wednesday in the fridge. Assemble Thursday jars and egg cups Wednesday evening. Do not freeze dairy or raw vegetables.',
'Portion raw meats immediately; freeze later portions and thaw in the refrigerator the day before cooking. Ground meat, poultry and fish normally keep only 1–2 days raw refrigerated; whole pork and steak 3–5 days. Never thaw on the counter.',
'Thursday dessert: Bake custards Wednesday evening or Thursday early enough to chill at least two hours. Toast pecans separately. Steak and dessert count as one meal for Jake.',
'Saturday: roast cauliflower and make pork chowder fresh. Sunday: make chicken, kale and Swiss soup fresh. Each soup makes two portions for that day only.',
'Friday gym party: no planned supper, dessert, or party groceries. Optional shakes: 30 g whey and 240 g almond milk; outside daily planned calories.']
# One sample rotation in the nutrition view; all other valid weekday permutations checked below.
week['nutritionDays']={}
for person,who,plans in [('jake','j',p.jake),('laine','l',p.laine)]:
    rows=[]
    for i,ids in enumerate(plans):
        ms=[dict(id=('w51-'+k.lower()),name=R[k]['name'],macros=macros(R[k][who]),kind='food') for k in ids]
        if person=='jake' and i==3:ms.insert(0,dict(id='thursday-team-lunch',name='Team luncheon — planning allowance',macros={'cal':750,'protein':None,'carbs':None,'totalCarbs':None,'fat':None,'fiber':None,'estimatedCaloriesOnly':True},kind='allowance'))
        rows.append(dict(day=DAYS[i],date=DATES[i],meals=ms,complete=True,plannedCalories=sum(m['macros']['cal'] for m in ms),calorieAllowance=750 if person=='jake' and i==3 else 0,unplannedSupper=i==4,note='Breakfast and lunch only; gym-party intake unknown.' if i==4 else 'Shakes and discretionary snacks excluded.'))
    week['nutritionDays'][person]=rows
# Shopping derived from the same approved recipe allocations, including optional shake provisions.
agg=collections.Counter();uses=collections.defaultdict(set)
for i in range(7):
    for who,plans in [('j',p.jake),('l',p.laine)]:
        for ident in plans[i]:
            for k,q in R[ident][who].items():
                agg[k]+=q
                use=('Jake office lunches' if ident=='JL' else 'Jake snacks' if ident.startswith('J') else DAYS[int(ident[-1])-1][:3]+' supper' if ident.startswith('D') else 'Thu custard' if ident=='X' else {'FB':'Fri breakfast','FL':'Fri lunch','SB':'Sat breakfast','SL':'Sat soup','UB':'Sun waffles','UL':'Sun soup'}.get(ident,'Laine daytime choices'))
                uses[k].add(use)
for k,q in shake.items():agg[k]+=7*q;uses[k].add('optional shakes')
G=[('Meat, fish & eggs',[
('thigh','6 lb family packs',20,29),('pork','3 lb whole loin',8,13),('ground','2 × 1 lb',8,13),('turkey','1 lb',4,6),('salmon','1 lb',10,16),('steak','1 lb chuck tender',8,14),('bacon','1 lb raw',5,8),('egg','18-count',5,8)]),
('Dairy & chilled',[
('whites','16 oz carton',3,5),('swiss','12 oz or 2 × 8 oz',6,10),('cheddar','16 oz block',5,8),('cc','8 oz block',3,5),('cottage','16 oz tub',3,5),('yog','1 single 150 g cup',1,2),('greek','16 oz tub',4,6),('ricotta','15 oz tub',4,6),('cream','1 pint',4,6),('butter','1 lb',4,6),('almilk','64 fl oz carton',3,5)]),
('Produce & frozen',[
('onion','1 medium/large onion',1,2),('kale','1 bunch or 12 oz bag',3,5),('spin','10 oz bag',3,5),('romaine','1 hearts pack',3,5),('cabbage','1 small head',2,3),('ginger','small knob',1,2),('zuc','2 small',2,3),('herb','1 small dill + parsley bunch',3,5),('cuke','1 English cucumber',1,2),('pepper','1 bell pepper',1,2),('cauli','1 large head / 2 × 12 oz bags',3,5),('bok','1 small head / pack',2,4),('radish','1 bunch',2,3),('garlic','1 bulb (or jar on hand)',1,2),('rasp','small frozen bag',4,6)]),
('Pantry top-ups',[
('coconut','1 × 13.5 oz can',2,4)])]
pantry=[('broth','prepared from bouillon',1,4),('chbroth','prepared from bouillon',1,4),('oil','bottle',7,12),('sesame','bottle',5,8),('soy','bottle',3,5),('vinegar','bottle',3,5),('mayo','jar',6,10),('pecan','8 oz bag',5,9),('almond','small bag',4,7),('flour','bag',8,12),('pickle','jar',3,5),('dijon','jar',2,4),('worc','bottle',3,5),('parmesan','container',4,6),('spices','thyme, rosemary, oregano, sage, paprika, salt/pepper',0,0),('curry','jar',3,5),('sweet','bag',6,10),('vanilla','bottle',4,8),('whey','tub (optional shakes)',0,0)]
G=[(cat,[row for row in entries if row[0] in agg]) for cat,entries in G];pantry=[row for row in pantry if row[0] in agg];allk={k for _,g in G for k,*_ in g}|{k for k,*_ in pantry};assert set(agg)==allk,(set(agg)-allk,allk-set(agg))
lo=sum(x[2] for _,g in G for x in g);hi=sum(x[3] for _,g in G for x in g);
# Convert only known mass measures. Other volume units stay explicit rather than inventing gram equivalents.
def shopping_row(k,pack,lo,hi,onhand):
    q=agg[k];u=p.units[k];grams=q if u=='g' else q*14 if k=='butter' else q*50 if k=='egg' else None
    amount=f'{q:g} {u}'
    if grams is not None:amount=f'{grams:.1f} g ({grams/453.59237:.3f} lbs)'+(f'; {q:g} {u}' if u!='g' else '')
    return dict(id=k,itemName=p.labels[k],display=f'{p.labels[k]} — {amount}. {pack}. '+('Check pantry before buying.' if onhand else f'Estimated ${lo}–${hi}.'),grams=grams,lbs=grams/453.59237 if grams is not None else None,recipeQuantity=q,unit=u,package=pack,allowance=0 if onhand else (lo+hi)/2,estimateLow=lo,estimateHigh=hi,onHand=onhand,uses=sorted(uses[k]),mealUses=sorted(uses[k]))
week['shopping']={cat:[shopping_row(*x,False) for x in entries] for cat,entries in G if entries}
week['shopping']['Pantry / check before buying']=[shopping_row(*x,True) for x in pantry]
week['shoppingItems']=[x for rows in week['shopping'].values() for x in rows]
week['shoppingSeasonings']='Thyme, rosemary, oregano, sage, paprika, salt and pepper, mild curry powder, vanilla and monk fruit. Measured quantities are in the recipes.'
week['budget']={'targetLow':150,'targetHigh':200,'packageCart':(lo+hi)/2,'buffer':int((lo+hi)/2+0.5)-(lo+hi)/2,'workingEstimate':int((lo+hi)/2+0.5),'estimateLow':lo,'estimateHigh':hi,'basis':f'Estimated whole-package checkout ${lo}–${hi} with usual pantry staples on hand. Optional shake milk included; gym-party food, tax, rewards and nonfood excluded. Not live store quotes.','packageSavings':'Use pantry butter, cheese, nuts and broth first; choose markdown steak or frozen salmon if cheaper.'}
# Validate approved targets, every meal and exact shopping reconciliation.
for i,row in enumerate(week['nutritionDays']['jake']):
    assert i==4 or 1750<=row['plannedCalories']<=1850,(i,row)
    assert all(m['macros']['cal']<=950 for m in row['meals'])
    assert week['dinners'][i]['jake']['cal']+sum(d['jake']['cal'] for d in week['dinners'][i].get('desserts',[]))<=950
for i in range(4):
    for codes in itertools.product(range(1,5),repeat=4):
        net=p.macro(R['D'+str(i+1)]['l'])[2]+(p.macro(R['X']['l'])[2] if i==3 else 0)+sum(p.macro(R[prefix+str(code)]['l'])[2] for prefix,code in zip('BSLT',codes))
        assert net<=20+1e-8,(i,codes,net)
assert all(abs(week['nutritionDays']['laine'][i]['plannedCalories']-1200)<30 for i in (5,6))
assert week['budget']['estimateLow']==138 and week['budget']['estimateHigh']==223,(lo,hi)
assert {x['id'] for x in week['shoppingItems']}==set(agg)
assert all(abs(x['recipeQuantity']-agg[x['id']])<1e-8 and x['uses'] for x in week['shoppingItems'])
assert not any(k in R['JL']['j'] for k in ('cauli','spin','salmon'))
price_path=ROOT/'data/grocery-prices.json'
if price_path.exists():
    from price_groceries import apply_prices
    week=apply_prices(week,json.loads(price_path.read_text()))
path=ROOT/'weeks/2026-W51/week.json';path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(week,indent=2,ensure_ascii=False)+'\n')
print(f'Built {path.relative_to(ROOT)}; 1,024 Laine weekday combinations checked; shopping ${lo}–${hi}.')
