"""Deterministic recipe catalog; planned characteristics, not actual consumption."""
import collections, json, re, unicodedata
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def norm(s):
    return ' '.join(re.findall(r'\w+', unicodedata.normalize('NFKC', s).casefold()))
def load_taxonomy(root=ROOT):
    return json.loads((root/'config/feature_taxonomy.json').read_text())
def numeric(x):
    return isinstance(x, (int,float)) and not isinstance(x,bool)
def recipe_catalog(root=ROOT):
    recipes=[]
    def visit(obj, week, path, section):
        if isinstance(obj,dict):
            if isinstance(obj.get('name'),str) and isinstance(obj.get('ingredients'),list):
                recipes.append({'week':week,'path':path,'section':section,'recipe':obj,'id':f'{week}:{obj.get("id") or path}'})
            for k,v in obj.items():
                if k in ('ingredients','steps','foodQuantities','shopping','nutritionDays','dailyNutrition'): continue
                visit(v,week,f'{path}/{k}',k if k=='desserts' else section)
        elif isinstance(obj,list):
            for i,v in enumerate(obj): visit(v,week,f'{path}/{i}',section)
    for f in sorted((root/'weeks').glob('*/week.json')):
        d=json.loads(f.read_text()); week=f.parent.name
        for k,v in d.items(): visit(v,week,k,k)
    return recipes

def match_feedback(r,catalog,taxonomy):
    # Exact normalized name only, or explicit alias; never fuzzy-join unknown meals.
    target=norm(r['meal']); target=taxonomy.get('aliases',{}).get(target,target)
    candidates=[x for x in catalog if (not r.get('week') or x['week']==r['week']) and norm(x['recipe']['name'])==target]
    if len(candidates)>1 and r.get('meal_key'):
        key=norm(r['meal_key']); narrowed=[x for x in candidates if x['recipe'].get('day') and norm(x['recipe']['day']) in key]
        if narrowed: candidates=narrowed
    if len(candidates)==1:return candidates[0], 'matched_exact' if target==norm(r['meal']) else 'matched_alias', []
    return None, 'ambiguous' if candidates else 'unmatched', [x['id'] for x in candidates]

def quantity_g(i, person, recipe,section):
    unit=i.get('unit'); n=None
    if person and isinstance(i.get('personQuantities'),dict): n=i['personQuantities'].get(person)
    if n is None and section=='jakeLunch' and person=='jake':
        n=i.get('perServingQuantity'); batch=recipe.get('batchDays')
        if n is None and numeric(batch) and batch>0 and numeric(i.get('quantity')): n=i['quantity']/batch
    if n is None: return None
    if not numeric(n):return None
    if unit in ('g','g_raw','g_cooked'):return n
    if unit=='tbsp' and i.get('nutritionKey')=='Butter':return n*14
    return None

def extract(entry,taxonomy):
    r=entry['recipe']; section=entry['section']; title=r['name']; ingredients=r['ingredients']; keys=[i.get('nutritionKey') or i.get('itemName') or i.get('item','') for i in ingredients if isinstance(i,dict)]
    steps=' '.join(x for x in r.get('steps',[]) if isinstance(x,str)); texts={'title':title,'ingredients':' '.join(keys),'steps':steps,'description':' '.join(str(r.get(k,'')) for k in ('description','note','seasoningNote'))}
    features={}; evidence={}
    for family,patterns in taxonomy['families'].items():
        sources={'technique':['steps'],'intended_texture':['title','description','steps'],'temperature':['title','steps'],'style':['title'],'cuisine':['title'],'ingredient':['ingredients'],'protein':['ingredients'],'cut':['ingredients'],'sweetener':['title','ingredients','steps','description'],'flavor':['title','ingredients','steps','description']}[family]
        for feature,p in patterns.items():
            hits=[s for s in sources if re.search(p,(' '.join(k for k in keys if not re.search(r'broth|bouillon|stock|seasoning',k,re.I)) if family in ('protein','cut') and s=='ingredients' else texts[s]),re.I) and not (feature=='bake' and re.search(r'\bnot baked\b',texts[s],re.I))]
            if hits: features.setdefault(family,[]).append(feature); evidence[f'{family}:{feature}']=hits
    category=r.get('recipeCategory') or ('Dessert' if section=='desserts' else 'Dinner' if section=='dinners' else 'Lunch' if section=='jakeLunch' else section)
    features['category']=[str(category).casefold()]
    def quant(person):
        amounts={}; missing=[]; grams=[]
        for i in ingredients:
            if not isinstance(i,dict) or not i.get('nutritionKey'):continue
            k=i['nutritionKey']; n=quantity_g(i,person,r,section)
            if n is None: missing.append(k)
            else: amounts[k]=amounts.get(k,0)+n; grams.append(n)
        def sum_match(pattern):
            selected=[i['nutritionKey'] for i in ingredients if isinstance(i,dict) and i.get('nutritionKey') and re.search(pattern,i['nutritionKey'],re.I)]
            if not selected or any(k not in amounts for k in selected):return None
            return sum(amounts[k] for k in set(selected))
        def ratio(a,b):return round(a/b,4) if a is not None and b is not None and b>0 else None
        cream=sum_match(r'^heavy cream$'); broth=sum_match(r'broth|bouillon|stock'); meat=sum_match(r'chicken|turkey|pork|beef|ribeye|salmon|shrimp|lamb'); garlic=sum_match(r'^garlic$')
        # Meat excludes stock/bouillon; use actual meat keys only.
        meat_keys=[k for k in keys if re.search(r'chicken|turkey|pork|beef|ribeye|salmon|shrimp|lamb',k,re.I) and not re.search(r'broth|bouillon|stock|seasoning',k,re.I)]
        meat=sum(amounts[k] for k in set(meat_keys)) if meat_keys and all(k in amounts for k in meat_keys) else None
        macros=r.get(person) or (r.get('macros') if section=='jakeLunch' and person=='jake' else None) or {}
        cal=macros.get('cal'); protein=macros.get('protein'); net=macros.get('carbs') if macros.get('netCarbs') or r.get('netCarbs') else None
        cheese=sum_match(r'cheese|cheddar|parmesan|ricotta|mozzarella'); vegetables=sum_match(r'broccoli|cauliflower|cabbage|green beans|zucchini|asparagus|bell pepper|spinach|romaine')
        return {'ingredient_grams':amounts,'unconverted_ingredients':sorted(set(missing)), 'cream_g':cream,'broth_g':broth,'cream_to_broth':ratio(cream,broth),'butter_g':sum_match(r'^butter$'),'cheese_g':cheese,'garlic_g':garlic,'raw_meat_g':meat,'garlic_g_per_100g_meat':round(100*garlic/meat,4) if garlic is not None and meat else None,'vegetable_to_meat_ratio':ratio(vegetables,meat),'known_ingredient_mass_g':round(sum(grams),3) if grams else None,'total_portion_weight_g':None,'sauce_to_meat_ratio':None,'cream_plus_broth_to_meat_ratio':ratio(cream+broth,meat) if cream is not None and broth is not None else None,'cost_per_serving_usd':None,'calories':cal,'protein_g':protein,'net_carbs_g':net,'protein_g_per_100kcal':round(100*protein/cal,4) if numeric(protein) and numeric(cal) and cal>0 else None,'net_carbs_g_per_100kcal':round(100*net/cal,4) if numeric(net) and numeric(cal) and cal>0 else None}
    people=['jake'] if section=='jakeLunch' else [p for p in ('jake','laine') if isinstance(r.get(p),dict)]
    time=r.get('time'); return {'id':entry['id'],'week':entry['week'],'name':title,'source_path':f'weeks/{entry["week"]}/week.json#{entry["path"]}','category':category,'features':features,'feature_sources':evidence,'ingredient_keys':keys,'planned_quantities':{p:quant(p) for p in people},'reported_time':time,'observed_texture':None}

def build_features(db,root=ROOT):
    tax=load_taxonomy(root); catalog=recipe_catalog(root); recipes=[extract(x,tax) for x in catalog]; lookup={x['id']:x for x in recipes}; joins=[]
    for r in db['feedback']:
        entry,status,candidates=match_feedback(r,catalog,tax)
        joins.append({'record_id':r['id'],'recipe_id':entry['id'] if entry else None,'status':status,'candidates':candidates})
    return {'schema_version':1,'method':'planned recipe data; exact normalized joins only; null means unavailable; no estimated cooked yield or cost','recipes':recipes,'feedback_joins':joins}
