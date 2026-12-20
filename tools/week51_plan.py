import json, collections, math
from pathlib import Path
DB=json.loads((Path(__file__).resolve().parents[1]/'data/nutrition.json').read_text())
# quantities entered in database units except onion (g, 80 g per half cup), cream cheese (g, 14 g/tbsp), and sour cream (g, 30 g/2 tbsp).
K={'thigh':'Chicken thighs (boneless, skinless)','pork':'Pork loin','ground':'Ground pork','salmon':'Atlantic salmon (raw)','steak':'Flank/sirloin steak','turkey':'Ground turkey 93/7','bacon':'Bacon (cooked)','egg':'Eggs (large)','whites':'Liquid egg whites','cheddar':'Cheddar cheese','swiss':'Swiss cheese','cream':'Heavy cream','cc':'Cream cheese','cottage':'Cottage cheese 4%','yog':'Oikos Triple Zero yogurt','greek':'Greek yogurt (plain 5%)','ricotta':'Ricotta cheese (part-skim)','butter':'Butter','oil':'Olive oil','mayo':'Mayonnaise (avocado oil)','pecan':'Pecans','almond':'Almonds','flour':'Almond flour','cabbage':'Green cabbage','zuc':'Zucchini','kale':'Kale','cuke':'English cucumber','romaine':'Romaine lettuce','bok':'Bok choy','beans':'Green beans','cauli':'Cauliflower','spin':'Baby spinach','onion':'Yellow onion','garlic':'Garlic','broth':'Beef broth','chbroth':'Chicken broth','dijon':'Dijon mustard','ginger':'Fresh ginger','soy':'Soy sauce (reduced sodium)','sesame':'Sesame oil','vinegar':'Rice vinegar','coconut':'Coconut milk (full-fat, canned)','curry':'Curry powder','pepper':'Bell pepper','spices':'Spices (oregano/thyme/cumin/paprika/salt)','vanilla':'Vanilla extract','sweet':'Monk fruit sweetener (zero-net-carb blend)','rasp':'Raspberries','pickle':'Dill pickles','almilk':'Almond milk (unsweetened)','whey':'Whey protein isolate','worc':'Worcestershire sauce','sour':'Daisy sour cream','radish':'Radish','parmesan':'Parmesan cheese (grated)','herb':'Fresh herbs (parsley/dill/cilantro)'}
# all weighed amounts are raw unless stated. butter in tbsp, eggs count, egg whites cup, garlic clove, seasonings tsp.
conv={'onion':1/80*.5,'cc':1/14,'sour':2/30}
labels={'thigh':'Chicken thighs, boneless skinless (raw)','pork':'Pork loin (raw)','ground':'Ground pork (raw)','salmon':'Salmon fillet (raw)','steak':'Chuck tender / sirloin (raw)','turkey':'Ground turkey 93/7 (raw)','bacon':'Bacon (cooked weight)','egg':'Large eggs','whites':'Liquid egg whites','cheddar':'Block cheddar','swiss':'Swiss cheese','cream':'Heavy cream','cc':'Cream cheese','cottage':'4% cottage cheese','yog':'Oikos Triple Zero plain yogurt','greek':'Plain Greek yogurt, 5%','ricotta':'Part-skim ricotta','butter':'Butter','oil':'Olive oil','mayo':'Avocado-oil mayo','pecan':'Pecans','almond':'Almonds','flour':'Almond flour','cabbage':'Green cabbage','zuc':'Zucchini','kale':'Kale','cuke':'English cucumber','romaine':'Romaine','bok':'Bok choy','beans':'Green beans','cauli':'Cauliflower','spin':'Baby spinach','onion':'Yellow onion (cook)','garlic':'Garlic cloves','broth':'Prepared beef broth','chbroth':'Prepared chicken broth','dijon':'Dijon mustard','ginger':'Fresh ginger','soy':'Reduced-sodium soy sauce','sesame':'Sesame oil','vinegar':'Rice vinegar','coconut':'Full-fat canned coconut milk','curry':'Curry powder','pepper':'Bell pepper','spices':'Dry seasoning blend','vanilla':'Vanilla extract','sweet':'Monk fruit blend (sugar equivalent)','rasp':'Raspberries','pickle':'Dill pickles','almilk':'Unsweetened almond milk','whey':'Whey isolate','worc':'Worcestershire','sour':'Sour cream','radish':'Radishes','parmesan':'Grated Parmesan','herb':'Fresh parsley/dill'}
units={k:('g' if v in conv or DB[v]['serving_unit'].startswith('g') else DB[v]['serving_unit']) for k,v in K.items() if v not in conv}
units.update({k:'g' for k in conv});units['sweet']='tbsp';units['whites']='cup'
# use butter tbsp, oil tbsp, etc. Seasoning blend is measured total, specify mix in method.
def macro(items):
 a=[0.]*5
 for k,q in items.items():
  v=DB[K[k]]; f=q*conv.get(k,1)/v['serving_qty'];
  for i,x in enumerate(['cal','protein','carbs','fat','fiber']): a[i]+=v[x]*f
 return (a[0],a[1],a[2]-a[4],a[3],a[2],a[4])
def sumM(*ms):return tuple(sum(x) for x in zip(*ms))
R={};
def add(id,name,j,l,steps,desc='',group=''):
 R[id]={'name':name,'j':j,'l':l,'steps':steps,'desc':desc,'group':group}
# Dinners 5 familiar, 2 explore. dinner Friday lighter for custard.
add('D1','Bacon & onion skillet chicken with buttery kale',{'thigh':400,'bacon':30,'onion':20,'kale':120,'butter':1.25,'oil':.5,'spices':.5},{'thigh':125,'bacon':14,'onion':10,'kale':60,'butter':.65,'oil':.25,'spices':.25},['Cook bacon until crisp; weigh cooked portions. Sear seasoned thighs in olive oil until 165°F.','In the same pan, soften diced onion in butter; add chopped kale and cook until tender. Use thyme and smoked paprika in the seasoning blend.','Return chicken to the skillet, scatter bacon over each plate and serve with the buttery greens.'],'A hearty skillet for the Green Dragon.','Familiar')
add('D2','Ginger-sesame pork lettuce boats with warm cabbage',{'pork':330,'cabbage':130,'romaine':70,'ginger':8,'soy':1,'sesame':1.25,'oil':1,'vinegar':.5,'mayo':12},{'pork':115,'cabbage':65,'romaine':40,'ginger':4,'soy':.5,'sesame':.5,'oil':.5,'vinegar':.25,'mayo':12},['Slice pork thinly across the grain. Mix ginger, soy and vinegar.','Sear pork in olive oil in a hot pan to 145°F, rest 3 minutes. Stir-fry shredded cabbage in the same pan. Toss both with the ginger mixture and sesame oil until glossy.','Spoon into dry romaine leaves, drizzle measured mayo. Serve mild; Jake can add his own hot sauce (not included).'],'An eastern-road supper with crunch and ginger.','Explore')
add('D3','Dill-mustard salmon with golden zucchini',{'salmon':300,'zuc':170,'butter':1.25,'dijon':1.5,'herb':8,'oil':.5},{'salmon':120,'zuc':90,'butter':.5,'dijon':.75,'herb':4,'oil':.25},['Pat salmon dry; brush with Dijon and chopped dill. Roast at 400°F until 145°F, about 12–18 minutes depending on thickness.','Cut zucchini into thick half-moons and sear in olive oil in a wide skillet, working in batches to brown rather than steam.','Melt butter over the zucchini and fish; salt and pepper to taste.'],'A bright supper from the riverbank.','Familiar')
add('D4','Herbed pork & ricotta skillet with wilted spinach',{'ground':240,'ricotta':90,'spin':100,'oil':.5,'onion':25,'garlic':2,'spices':1,'parmesan':1},{'ground':100,'ricotta':55,'spin':60,'oil':.25,'onion':10,'garlic':1,'spices':.5,'parmesan':.5},['Brown ground pork with diced onion, garlic and oregano/thyme seasoning until 160°F. Keep the rendered fat for the planned macros.','Stir in spinach and cook off excess moisture. Fold in ricotta off the heat, then sprinkle Parmesan.','Serve in shallow bowls; do not boil the ricotta or dilute it with broth.'],'A cottage skillet with soft cheese and herbs.','Familiar')
add('D5','Garlic-herb chuck tender with blistered green beans',{'steak':220,'beans':130,'butter':1.25,'garlic':1,'oil':.25,'herb':5},{'steak':115,'beans':80,'butter':.5,'garlic':1,'oil':.15,'herb':3},['Pat the steaks dry, season and sear in olive oil to 145°F; rest 3 minutes. Chuck tender can be firm, so slice thinly across the grain.','Blister green beans in the same pan until tender-crisp, adding garlic near the end.','Melt butter with chopped parsley and spoon over meat and beans. Leave room for the baked custard.'],'A little feast before the fireside sweet.','Familiar')
add('D6','Coconut curry chicken with seared bok choy',{'thigh':380,'coconut':105,'bok':150,'ginger':8,'curry':1.5,'oil':.75,'garlic':1},{'thigh':150,'coconut':65,'bok':100,'ginger':4,'curry':.75,'oil':.5,'garlic':1},['Brown bite-size chicken in oil. Add garlic, ginger and mild curry powder for 30 seconds.','Pour in full-fat coconut milk; simmer uncovered until chicken reaches 165°F and sauce is thick enough to coat a spoon. Do not add water unless necessary.','Sear halved bok choy in the reserved oil and serve under the chicken. Jake can season his own portion separately.'],'A new spice-road supper, mild at the table.','Explore')
add('D7','Roast pork loin, onion jus & crisp-edged cauliflower',{'pork':350,'cauli':160,'onion':30,'butter':1.5,'oil':.75,'broth':45,'worc':.5,'spices':.5},{'pork':155,'cauli':130,'onion':15,'butter':.75,'oil':.5,'broth':25,'worc':.25,'spices':.25},['Rub pork with oil, rosemary/thyme seasoning, salt and pepper. Roast at 400°F until 145°F; rest 3 minutes.','Roast cauliflower florets on a separate tray until deeply browned. Toss with half the butter.','Soften onion in pan drippings, add broth and Worcestershire, reduce until glossy. Whisk in remaining butter off heat. This is a jus, not a cream sauce.'],'A proper Sunday roast from Bag End.','Familiar')
add('X','Baked vanilla custard with toasted pecans',{'egg':1,'cream':45,'pecan':12,'vanilla':.25,'sweet':.75},{'egg':1,'cream':35,'pecan':8,'vanilla':.25,'sweet':.5},['Heat oven to 300°F. Whisk each egg gently with cream, monk fruit and vanilla; avoid whipping in air. Divide into two labelled ramekins.','Set ramekins in a roasting dish; add hot water halfway up the sides. Bake 25–40 minutes until edges set, center gently jiggles and custard reaches 160°F. Do not overbake.','Chill at least 2 hours. Toast chopped pecans in a dry pan and scatter on top just before serving. Intended texture: smooth, softly set custard with crisp pecans.'],'A true baked custard, not a whipped pot.','New dessert')
add('JL','French onion chicken bowls with Swiss',{'thigh':420,'onion':30,'swiss':55,'cc':35,'broth':60,'butter':1,'spices':.5},{},['For 3 bowls multiply every amount by 3. Slice onions and cook slowly in butter until deep golden, adding a splash of measured broth if needed.','Brown chicken in the same skillet, add remaining broth and thyme; cover briefly until chicken reaches 165°F. Uncover and reduce liquid until nearly evaporated.','Stir in cream cheese off heat until smooth; portion evenly into 3 containers and top with Swiss while hot. Reheat covered to 165°F. The sauce should cling, not pool.'],'Three road-ready boxes. No strong-smelling office vegetables.','Office prep')
# Jake planned snack default, adjusted to hit target (cheddar/pecan) later.
# Fri / Sat / Sun shared breakfast + lunch, Laine full-sized vs weekday dinner small.
add('FB','Bacon, spinach & Swiss omelet',{'egg':3,'whites':.25,'bacon':30,'swiss':35,'spin':45,'butter':.5},{'egg':2,'whites':.25,'bacon':20,'swiss':25,'spin':30,'butter':.4},['Cook bacon and weigh cooked portions. Wilt spinach in butter.','Whisk eggs and whites, cook in the same pan, fold in Swiss and bacon. Cook eggs until set.'],'Flex-day breakfast at home.')
add('FL','Warm pork & cheddar lettuce wraps',{'pork':230,'cheddar':40,'romaine':65,'cuke':50,'mayo':15,'dijon':.5},{'pork':125,'cheddar':25,'romaine':40,'cuke':40,'mayo':15,'dijon':.5},['Sear thin pork slices to 145°F and rest 3 minutes.','Stir mayo and Dijon; dry lettuce leaves and add warm pork, cheese and cucumber. Spoon dressing over each portion.'],'Fresh luncheon, not a prep container.')
add('SB','Pork sausage-style patties & soft scrambled eggs',{'ground':125,'egg':2,'butter':.5,'spices':.5},{'ground':65,'egg':2,'butter':.35,'spices':.25},['Season ground pork with sage, pepper and salt; shape into small patties and cook to 160°F.','Scramble eggs in measured butter until set. Serve immediately.'],'Saturday breakfast at the hearth.')
add('SL','Roasted cauliflower & pork chowder',{'ground':120,'cauli':150,'chbroth':100,'cream':50,'cc':25,'cheddar':25,'onion':15,'butter':.5,'spices':.5},{'ground':75,'cauli':100,'chbroth':65,'cream':35,'cc':15,'cheddar':20,'onion':10,'butter':.35,'spices':.25},['Roast cauliflower at 425°F until golden. Brown ground pork and onion in butter to 160°F.','Blend half the cauliflower with broth and cream cheese. Add puree, remaining florets and cream to pork. Simmer uncovered until thick.','Remove from heat, stir in cheddar. Season with smoked paprika and pepper. Makes exactly two portions for Saturday lunch.'],'A thick chowder for two; not Sunday leftovers.')
add('UB','Almond waffles with butter & raspberry yogurt',{'egg':2,'flour':45,'butter':.75,'greek':75,'rasp':20,'sweet':.5},{'egg':1,'flour':30,'butter':.5,'greek':85,'rasp':20,'sweet':.25},['Whisk eggs, almond flour, melted butter and monk fruit into a thick batter; loosen with a teaspoon of water if needed.','Cook in a greased waffle iron until browned and set. Top each portion with yogurt and raspberries.'],'Sunday waffle tradition.')
add('UL','Chicken, kale & white-cheese soup',{'thigh':250,'kale':85,'chbroth':100,'cream':55,'swiss':30,'cc':20,'butter':.5,'garlic':1},{'thigh':125,'kale':60,'chbroth':75,'cream':40,'swiss':20,'cc':15,'butter':.35,'garlic':1},['Dice chicken, brown in butter and add garlic. Add broth and finely chopped kale; simmer until chicken reaches 165°F and kale is tender.','Reduce uncovered before adding cream and cream cheese. Stir until smooth and finish with Swiss off heat.','Simmer gently only if needed for thickness. Makes exactly two portions for Sunday lunch.'],'A separate pot for Sunday, rich and hearty.')
# Laine four interchangeable choices in each of four slots. Daytime meat is ground pork, patties cooked fully, cold lunches.
add('B1','Swiss & spinach egg cups',{}, {'egg':2,'swiss':30,'spin':25,'butter':.35},['Whisk eggs with spinach and Swiss. Grease two muffin wells with butter; bake at 350°F until set (160°F), about 15–20 min.'],'Breakfast')
add('B2','Pecan cottage bowl',{}, {'cottage':155,'pecan':19,'sweet':.25},['Spoon cottage cheese into a jar. Pack pecans separately; add monk fruit to taste.'],'Breakfast')
add('B3','Ground pork breakfast patties & egg',{}, {'ground':65,'egg':1,'butter':.35,'spices':.25},['Season pork with sage and pepper, shape into patties; cook to 160°F. Fry egg in measured butter until set.'],'Breakfast')
add('B4','Oikos & almond crunch',{}, {'yog':120,'almond':24,'cream':15},['Stir cream into yogurt; pack chopped almonds separately.'],'Breakfast')
add('S1','Cheddar & pork bites',{}, {'ground':70,'cheddar':28,'spices':.25},['Shape pork into small seasoned bites; cook to 160°F. Chill, pack with cheddar cubes.'],'Second Breakfast')
add('S2','Cottage cheese with almonds',{}, {'cottage':140,'almond':24},['Pack cottage cheese and almonds separately.'],'Second Breakfast')
add('S3','Swiss roll-ups with cucumber',{}, {'swiss':55,'cuke':60,'mayo':10},['Spread measured mayo onto Swiss slices and wrap around cucumber sticks.'],'Second Breakfast')
add('S4','Pecan yogurt cream',{}, {'greek':135,'pecan':17,'sweet':.25},['Stir monk fruit into yogurt. Pack pecans separately.'],'Second Breakfast')
add('L1','Dill-pickle pork & cheddar crunch jar',{}, {'ground':100,'cheddar':23,'pickle':30,'romaine':45,'mayo':14},['Cook crumbled pork to 160°F, chill. Layer mayo, chopped pickle, pork and cheddar, then dry romaine. Shake before eating.'],'Luncheon')
add('L2','Sesame pork & cabbage crunch jar',{}, {'ground':105,'cabbage':75,'soy':.5,'sesame':.5,'mayo':15,'vinegar':.5},['Brown pork to 160°F; chill. Mix soy, sesame oil, vinegar and mayo; layer below pork and shredded cabbage.'],'Luncheon')
add('L3','Herbed pork, cucumber & Swiss jar',{}, {'ground':95,'swiss':30,'cuke':60,'romaine':35,'mayo':14,'spices':.25},['Season pork with thyme and oregano, cook to 160°F, then chill. Layer mayo, cucumber, pork, Swiss and romaine.'],'Luncheon')
add('L4','Roasted pepper pork & cheddar jar',{}, {'ground':100,'cheddar':25,'pepper':40,'romaine':40,'mayo':13},['Cook pork to 160°F; roast bell pepper strips, cool and blot dry. Layer mayo, pork, pepper, cheddar and romaine.'],'Luncheon')
add('T1','Cheddar & pecan nibble box',{}, {'cheddar':35,'pecan':18},['Cube cheese and pack with pecans.'],'Afternoon Tea')
add('T2','Cottage cheese & almond crunch',{}, {'cottage':150,'almond':20},['Pack cottage cheese and almonds separately.'],'Afternoon Tea')
add('T3','Pork & Swiss picnic bites',{}, {'ground':75,'swiss':30,'spices':.25},['Season pork and cook small patties to 160°F, then chill. Pack with Swiss cubes.'],'Afternoon Tea')
add('T4','Creamy Oikos with pecans',{}, {'yog':100,'cream':20,'pecan':18},['Stir cream into yogurt. Add pecans just before eating.'],'Afternoon Tea')
DAYS=['Mon 14','Tue 15','Wed 16','Thu 17','Fri 18','Sat 19','Sun 20']
jake=[['JL','D1'],['JL','D2'],['JL','D3'],['D4'],['FB','FL','D5','X'],['SB','SL','D6'],['UB','UL','D7']]
laine=[['B1','S1','L1','T1','D1'],['B2','S2','L2','T2','D2'],['B3','S3','L3','T3','D3'],['B4','S4','L4','T4','D4'],['FB','FL','D5','X'],['SB','SL','D6'],['UB','UL','D7']]
# Portion refinement for calorie ceiling and choice-menu carb variability.
R['JL']['j'].update(thigh=400,swiss=35,cc=25)
R['FB']['j'].update(egg=2,bacon=20,swiss=30)
R['FL']['j'].update(pork=195,cheddar=30,mayo=10)
R['FB']['l'].update(bacon=15,swiss=22)
R['FL']['l'].update(pork=100,cheddar=20,mayo=10)
R['X']['l'].update(cream=30,pecan=7)
R['SB']['j'].update(ground=95,butter=.35)
R['SL']['j'].update(ground=90,cauli=115,cream=35,cc=15,cheddar=20,butter=.35)
R['SL']['l'].update(ground=65,cream=30,cheddar=18)
R['UB']['j'].update(flour=30,greek=65,butter=.5)
R['UL']['j'].update(thigh=200,kale=65,cream=35,swiss=20,cc=15,butter=.35)
R['UL']['l'].update(cream=30,swiss=17,cc=12)
# Four options per slot for four weekdays. Keep portions similar and avoid repeating ground pork every lunch.
R['B1']['l'].update(swiss=23,butter=.25)
R['B2']['l'].update(cottage=85,pecan=24)
R['B3']['l'].update(ground=60,butter=.25)
R['B4']['l'].update(yog=65,almond=14,cream=25)
R['S1']['l'].update(ground=55,cheddar=22)
R['S2']['l']={'cottage':85,'pecan':24}
R['S2']['name']='Cottage cheese with pecans';R['S2']['steps']=['Pack cottage cheese and pecans separately.']
R['S3']['l'].update(swiss=48,cuke=35,mayo=8)
R['S4']['l'].update(greek=85,pecan=22)
R['L1']['l'].update(ground=75,cheddar=18,mayo=9,pickle=20,romaine=35)
R['L2']['l']={'turkey':130,'cabbage':55,'soy':.5,'sesame':.5,'mayo':12,'vinegar':.5}
R['L2']['name']='Sesame turkey & cabbage crunch jar';R['L2']['steps']=['Cook ground turkey to 165°F; chill. Mix soy, sesame oil, vinegar and mayo; layer below turkey and shredded cabbage.']
R['L3']['l'].update(ground=70,swiss=23,cuke=35,romaine=25,mayo=9)
R['L4']['l']={'turkey':125,'cheddar':24,'pepper':25,'romaine':30,'mayo':13}
R['L4']['name']='Roasted pepper turkey & cheddar jar';R['L4']['steps']=['Cook turkey to 165°F; roast bell pepper strips, cool and blot dry. Layer mayo, turkey, pepper, cheddar and romaine.']
R['T1']['l'].update(cheddar=30,pecan=17)
R['T2']['l']={'cottage':85,'pecan':24};R['T2']['name']='Cottage cheese & pecan crunch';R['T2']['steps']=['Pack cottage cheese and pecans separately.']
R['T3']['l']={'turkey':100,'swiss':28,'mayo':7,'spices':.25};R['T3']['name']='Turkey & Swiss picnic bites';R['T3']['steps']=['Season ground turkey and cook small patties to 165°F, then chill. Pack with Swiss cubes and measured mayo for dipping.']
R['T4']['l'].update(yog=65,cream=25,pecan=15)
R['B4']['l'].update(yog=45,almond=15,cream=40)
R['S2']['l']={'cottage':80,'bacon':25,'pecan':5};R['S2']['name']='Cottage cheese & crisp bacon';R['S2']['steps']=['Cook bacon crisp, weigh cooked amount and cool. Pack separately from cottage cheese and pecans to keep it crisp.']
R['T2']['l']={'cottage':80,'almond':12,'cream':25};R['T2']['name']='Creamed cottage & almond crunch';R['T2']['steps']=['Stir cream into cottage cheese and pack almonds separately.']
R['T4']['l'].update(yog=55,cream=27)
R['D4']['l'].update(ricotta=40,spin=50,onion=5,oil=.4)
R['T3']['l'].update(turkey=90,swiss=23,mayo=6)
R['L4']['l'].update(turkey=115,mayo=11)
R['D6']['steps'][0]='Reserve a little of the measured oil for bok choy. Brown bite-size chicken in the remaining oil. Add garlic, ginger and mild curry powder for 30 seconds.'
R['D4']['l'].update(ricotta=30,oil=.5)
R['D4']['j'].update(ground=230,oil=.72)
R['S2']['name']='Cottage cheese & crisp bacon with pecans'
R['D3']['steps'][0]='Pat salmon dry; brush with Dijon and chopped dill (use the measured fresh herbs). Roast at 400°F until 145°F, about 12–18 minutes depending on thickness.'
R['D3']['steps'][2]='Melt measured butter over the zucchini and fish; salt and pepper to taste.'
R['D5']['name']='Parsley-garlic chuck tender with roasted radishes'
for p,q in [('j',160),('l',90)]:
 R['D5'][p].pop('beans');R['D5'][p]['radish']=q
R['D5']['steps'][1]='Halve radishes, toss with a little of the measured oil and salt, roast at 425°F for 20–25 minutes until browned and tender.'
R['D5']['steps'][2]='Melt butter with chopped parsley and minced garlic; spoon over meat and radishes. Leave room for the baked custard.'
R['D5']['steps'][0]='Reserve a little measured oil for the radishes. Pat steak dry, season and sear in remaining oil to 145°F; rest 3 minutes. Slice thinly across the grain.'
# Party revision: keep steak night, move steak and dessert to Thursday, no planned Friday supper.
R['D4'] = R['D5']
R['D4']['desc'] = 'A little Thursday feast before the fireside sweet.'
R['D5'] = {'name':'Gym party — no planned supper','j':{},'l':{},'steps':[], 'desc':'Eat at the gym party as desired.', 'group':'Party'}
jake[3]=['D4','X']; laine[3]=['B4','S4','L4','T4','D4','X']
jake[4]=['FB','FL']; laine[4]=['FB','FL']
# Use planned portions of cheddar and pecans to bring Jake's days into range, separate from optional shake.
for i in range(7):
 if i==4: continue # no food allocation for unknown party
 base=sumM(*(macro(R[k]['j']) for k in jake[i]))[0]+(750 if i==3 else 0)
 need=max(0,1800-base)
 if need>=45:
  cheese=round(need*.55/4.03); nuts=round(need*.45/6.91)
  sid='J'+str(i+1);add(sid,'Cheddar & pecan snack',{'cheddar':cheese,'pecan':nuts},{},['Pack cheese and pecans separately.'],'Planned snack, not the optional shake.');jake[i].append(sid)
if __name__=='__main__':
 for k,r in R.items(): print(k,r['name'],*(tuple(round(x,1) for x in macro(r[p])) for p in ['j','l']))
 print('DAILY:')
 for i in range(7):
  j=sumM(*(macro(R[k]['j']) for k in jake[i])); l=sumM(*(macro(R[k]['l']) for k in laine[i])); print(DAYS[i],tuple(round(x,1) for x in j),tuple(round(x,1) for x in l),'Jake need',round(1800-j[0]-(750 if i==3 else 0)))
