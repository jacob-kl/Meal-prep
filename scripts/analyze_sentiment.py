"""Culinary aspect rules: evidence, not a calibrated model."""
import collections,json,re
from pathlib import Path
CONFIG=json.loads((Path(__file__).resolve().parents[1]/'config/sentiment_lexicon.json').read_text())
POS=set(CONFIG['positive']); NEG=set(CONFIG['negative'])
NEGATORS={'not','never','no','hardly','without','didnt',"didn't",'isnt',"isn't",'wasnt',"wasn't",'dont',"don't"}
ASPECTS={'flavor':r'flavou?r|season|taste|garlic|smok|spic|salt|sweet|acid|bitter|bland|heat|dijon|chile', 'texture':r'texture|crunch|crisp|sogg|rubber|tough|tender|slimy|mush|thick|thin|watery|cream|dry|moist|mousse|consistency', 'reheating':r'reheat|microwav|leftover|day [2345]|office|work lunch|holds up|dried out', 'portion':r'portion|serving|too (?:much|little|small|big|large)|doubl|halv|finish|filling|full|hungry', 'cost':r'cost|price|budget|expensive|cheap|receipt|reward|discount|markdown|waste', 'prep':r'prep|cook|pack|freez|time|easy|difficult', 'substitution':r'add(?:ed)?|omit(?:ted)?|instead|swap|substitut|replac|without|used|tried|thicken', 'dietary_compatibility':r'keto|carbohydrate|\bcarbs?\b|starch'}
def sentiment(text, meal='', recipe=None):
    if not text.strip():return {'label':'missing','score':None,'evidence':[],'aspects':{},'observations':[],'modifications':[]}
    evidence=[]; obs=[]; mods=[]; aspect_values=collections.defaultdict(list); polarities=[]
    title=(recipe or {}).get('name',meal).lower()
    for clause in re.split(r'[.!?;\n]+|\b(?:but|however|although|except)\b',text.lower()):
        clause=clause.strip(); tokens=re.findall(r"[a-z]+(?:'[a-z]+)?",clause)
        if not tokens:continue
        aspects=[a for a,p in ASPECTS.items() if re.search(p,clause)]; terms=[]
        # Comparisons are not praise. A mismatch is negative texture fidelity when the intended dish is known.
        comparison=re.search(r'\b(?:more|rather|almost|much more) like (?:a |an )?(\w+)',clause)
        for i,t in enumerate(tokens):
            if t=='like' and comparison:continue
            sign=1 if t in POS else -1 if t in NEG else 0
            if sign and any(x in NEGATORS for x in tokens[max(i-3,0):i]):sign*=-1
            if sign:terms.append({'term':t,'polarity':sign})
        def add(term,polarity,aspect,target=None,value=None):
            terms.append({'term':term,'polarity':polarity});
            if aspect not in aspects:aspects.append(aspect)
            obs.append({'target':target,'aspect':aspect,'observed_value':value,'sentiment':'negative' if polarity<0 else 'positive' if polarity>0 else 'neutral','evidence':clause})
        if comparison:
            actual=comparison.group(1); expected=next((k for k,v in CONFIG['expectations'].items() if k in title and actual in v),None)
            add('texture expectation mismatch' if expected else 'texture comparison',-1 if expected else 0,'texture',expected,actual+'_like')
        excess=re.search(r'\b'+CONFIG['excessive']+r'\b',clause)
        if excess and not re.search(r"\b(?:not|never|wasn't|isn't)\s+(?:too|overly|excessively)",clause):
            value=excess.group(); aspect='texture' if re.search(r'thin|thick|dry',value) else 'portion' if re.search(r'small|big|large|little|much',value) else 'flavor'
            add(value,-1,aspect,'sauce' if 'sauce' in clause else None,value.replace(' ','_'))
        if re.search(r'\bdried out\b',clause):add('dried out',-1,'reheating' if re.search(r'wed|day|reheat|leftover',clause) else 'texture',None,'dry')
        if re.search(r"(?:doesn't|does not|didn't|did not|not) (?:really |adequately )?(?:fit|compatible with|work for) (?:our )?keto|unnecessary carb",clause):add('dietary incompatibility',-1,'dietary_compatibility',None,'not_keto_compatible')
        if re.search(r'\b(?:could use|needs? (?:to add|more)|would add|add more|would be better with)\b',clause):add('suggested change',-1,'flavor',None,'change_requested')
        for ingredient in CONFIG['modification_ingredients']:
            if re.search(r'\b'+re.escape(ingredient.lower())+r'\b',clause) and re.search(r'\b(add(?:ed)?|used|tried|omit(?:ted)?|swap|replac\w*|instead|without|would|didn\'t|did not)\b',clause):
                failed=bool(re.search(r"(?:didn't|did not|doesn't|does not) (?:really |adequately )?(?:fix|help|work)|unsuccessful|still too",clause)); suggested=bool(re.search(r'\b(?:would|could|next time|should)\b',clause)); success=bool(re.search(r'\b(?:worked|fixed|helped)\b',clause)) and not failed
                action='omit' if re.search(r'omit|without',clause) else 'add_or_use'; mods.append({'ingredient':ingredient,'action':action,'status':'suggested' if suggested else 'attempted','outcome':'unsuccessful' if failed else 'successful' if success else 'unknown','evidence':clause})
                if failed:add('failed modification',-1,'substitution',ingredient,'unsuccessful')
        value=sum(t['polarity'] for t in terms)
        target=re.search(r'\b(chicken|steak|pork|turkey|shrimp|sauce|mash|dessert)\b',clause)
        if target and value and not any(o['evidence']==clause for o in obs):
            obs.append({'target':target.group(1),'aspect':'flavor' if 'bland' in clause else 'component_enjoyment','observed_value':None,'sentiment':'positive' if value>0 else 'negative','evidence':clause})
        polarities.extend(t['polarity'] for t in terms)
        # Do not attach generic praise to an unrelated observed texture when a specific observation exists.
        for a in aspects:
            specific=[o['sentiment'] for o in obs if o['aspect']==a and o['evidence']==clause]
            vals=[{'positive':1,'negative':-1,'neutral':0}[x] for x in specific] if specific else [value]
            aspect_values[a].extend(vals)
        if terms or aspects:evidence.append({'clause':clause,'score':value,'terms':terms,'aspects':aspects})
    # Collapse repeated references to the same attempted change, retaining evidence.
    combined={}
    for m in mods:
        k=(m['ingredient'],m['action'],m['status']); old=combined.get(k)
        if old:
            if old['outcome']=='unknown':old['outcome']=m['outcome']
            elif m['outcome']!='unknown' and m['outcome']!=old['outcome']:old['outcome']='conflicting'
            old['evidence']+='; '+m['evidence']
        else:combined[k]=m.copy()
    mods=list(combined.values())
    def label(v,neutral='mentioned'):return 'mixed' if 1 in v and -1 in v else 'positive' if any(x>0 for x in v) and not any(x<0 for x in v) else 'negative' if any(x<0 for x in v) and not any(x>0 for x in v) else 'mixed' if any(x>0 for x in v) and any(x<0 for x in v) else neutral
    return {'label':label(polarities,'neutral_or_unrecognized'),'score':sum(polarities),'evidence':evidence,'aspects':{k:label(v) for k,v in sorted(aspect_values.items())},'observations':obs,'modifications':mods}
