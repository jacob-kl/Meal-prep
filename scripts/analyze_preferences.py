"""Offline feedback analysis and safe import. Python 3.10+, standard library only."""
from __future__ import annotations
import argparse, collections, datetime, json, math, re, statistics, sys, tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
POS={'love','loved','like','liked','amazing','perfect','excellent','delicious','fantastic','great','good','winner','favorite','enjoyed','tender','juicy','moist','flavorful','crispy','creamy','hearty','better'}
NEG={'hate','hated','dislike','disliked','bad','bland','dry','rubbery','soggy','bitter','salty','greasy','tough','watery','overcooked','underwhelming','boring','burnt','smelly','terrible','awful','mushy','slimy'}
NEGATORS={'not','never','no','hardly','without','didnt','didn\'t','isnt','isn\'t','wasnt','wasn\'t','dont','don\'t'}
ASPECTS={'flavor':r'flavou?r|season|taste|garlic|smok|spic|salt|sweet|acid|bitter|bland|heat|dijon|chile', 'texture':r'texture|crunch|crisp|sogg|rubber|tough|tender|slimy|mush|thick|thin|watery|cream|dry|moist', 'reheating':r'reheat|microwav|leftover|day [2345]|office|work lunch|holds up', 'portion':r'portion|serving|too (?:much|little|small|big|large)|doubl|halv|finish|filling|full|hungry', 'cost':r'cost|price|budget|expensive|cheap|receipt|reward|discount|markdown|waste', 'prep':r'prep|cook|pack|freez|time|easy|difficult', 'substitution':r'add(?:ed)?|omit(?:ted)?|instead|swap|substitut|replac|without'}
TAGS={'cream_sauce':r'cream sauce|(?:dijon|sage|beef|pan|peppercorn)[ -]cream|cream pan sauce', 'thick_soup':r'chowder|thick soup|creamy.*soup|broccoli.cheddar', 'garlic':r'garlic', 'smoky':r'smoky|smoked', 'green_chile':r'green chil[ei]|poblano|hatch', 'dijon':r'dijon|mustard', 'cabbage':r'cabbage|slaw', 'bacon':r'bacon|\bblt\b', 'butter':r'butter', 'cheddar':r'cheddar', 'citrus':r'citrus|lemon|lime', 'pork':r'pork|carnitas', 'chicken':r'chicken', 'turkey':r'turkey', 'beef':r'beef|steak|ribeye', 'seafood':r'salmon|shrimp|fish|surf.and.turf', 'dessert':r'dessert|mousse|crumble|cheesecake', 'work_lunch':r'work lunch|lunch bowl|chicken bowls', 'broccoli':r'broccoli', 'cauliflower':r'cauliflower', 'spicy':r'spicy|extra.hot|heat', 'pecan':r'pecan', 'parmesan':r'parmesan'}

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))
def validate_record(r):
    if not isinstance(r,dict) or not isinstance(r.get('id'),str) or not r['id'].strip() or not isinstance(r.get('meal'),str): raise ValueError('Feedback requires id and meal strings')
    rating=r.get('rating')
    if rating is not None and (type(rating) is not int or not 0<=rating<=10): raise ValueError(f'Invalid rating: {r["id"]}')
    if not isinstance(r.get('notes',''),str) or len(r.get('notes',''))>4000: raise ValueError(f'Invalid notes: {r["id"]}')
    if r.get('rater') not in (None,'Jake','Laine','Both','unspecified'): raise ValueError(f'Invalid rater: {r["id"]}')
    if r.get('week') is not None and not re.fullmatch(r'\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])',r['week']): raise ValueError(f'Invalid week: {r["id"]}')
    if not isinstance(r.get('tags',[]),list) or any(not isinstance(t,str) for t in r.get('tags',[])): raise ValueError(f'Invalid tags: {r["id"]}')
    if r.get('updated_at') is not None: timestamp(r['updated_at'])
    return r

def timestamp(x):
    if not x: return datetime.datetime.min.replace(tzinfo=datetime.timezone.utc)
    dt=datetime.datetime.fromisoformat(x.replace('Z','+00:00'))
    if dt.tzinfo is None: raise ValueError('Timestamp must contain timezone')
    return dt

def validate_db(d):
    if d.get('schema_version')!=1 or not isinstance(d.get('feedback'),list) or not isinstance(d.get('receipts'),list): raise ValueError('Invalid preferences schema')
    seen=set()
    for r in d['feedback']:
        validate_record(r)
        if r['id'] in seen: raise ValueError(f'Duplicate id: {r["id"]}')
        seen.add(r['id'])
    for r in d['receipts']:
        for field in ('checkout_paid','food_before_rewards','store_rewards','estimate_low','estimate_high'):
            value=r.get(field)
            if value is not None and (type(value) not in (int,float) or not math.isfinite(value) or value<0): raise ValueError(f'Invalid receipt amount: {field}')
    return d

def write_atomic(path,obj):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=path.parent,delete=False) as f:
        temp=Path(f.name);json.dump(obj,f,indent=2,ensure_ascii=False,allow_nan=False);f.write('\n')
    try: temp.replace(path)
    finally: temp.unlink(missing_ok=True)

def legacy_sentiment(text):
    """Clause-level lexical heuristic; no model training or claims of calibration."""
    if not text.strip(): return {'label':'missing','score':None,'evidence':[],'aspects':{}}
    evidence=[]; aspect_values=collections.defaultdict(list)
    for clause in re.split(r'[.!?;\n]+|\b(?:but|however|although|except)\b',text.lower()):
        tokens=re.findall(r"[a-z]+(?:'[a-z]+)?",clause)
        if not tokens: continue
        value=0; words=[]
        for i,t in enumerate(tokens):
            sign=1 if t in POS else -1 if t in NEG else 0
            if sign and any(x in NEGATORS for x in tokens[max(i-3,0):i]): sign*=-1
            if sign: value+=sign;words.append({'term':t,'polarity':sign})
        for pattern in [r'\btoo (?:small|big|large|little|much|thin|thick|spicy|sweet|salty)\b',r'\b(?:could|needs? to) (?:use|add|be)\b']:
            if re.search(pattern,clause): value-=1;words.append({'term':'change requested','polarity':-1})
        aspects=[a for a,p in ASPECTS.items() if re.search(p,clause)]
        for a in aspects: aspect_values[a].append(value)
        if words or aspects: evidence.append({'clause':clause.strip(),'score':value,'terms':words,'aspects':aspects})
    values=[x['score'] for x in evidence]; has_pos=any(x>0 for x in values);has_neg=any(x<0 for x in values)
    # Detect mixed clauses even when positive and negative terms cancel.
    terms=[w['polarity'] for e in evidence for w in e['terms']];has_pos|=1 in terms;has_neg|=-1 in terms
    label='mixed' if has_pos and has_neg else 'positive' if has_pos else 'negative' if has_neg else 'neutral_or_unrecognized'
    def alabel(v): return 'mixed' if any(x>0 for x in v) and any(x<0 for x in v) else 'positive' if sum(v)>0 else 'negative' if sum(v)<0 else 'mentioned'
    return {'label':label,'score':sum(values),'evidence':evidence,'aspects':{k:alabel(v) for k,v in sorted(aspect_values.items())}}

def norm(s): return ' '.join(re.findall(r'\w+',s.casefold()))
def merge(db, export):
    validate_db(db)
    if export.get('schema_version')!=1 or export.get('export_type')!='meal_feedback' or not isinstance(export.get('feedback'),list): raise ValueError('Not a supported feedback export')
    records={r['id']:r for r in db['feedback']}; counts=collections.Counter()
    for incoming in export['feedback']:
        validate_record(incoming); rid=incoming['id'];old=records.get(rid)
        if not old and incoming.get('week') and incoming.get('meal_key'):
            candidates=[r for r in records.values() if r.get('week')==incoming['week'] and (r.get('rater') or 'unspecified')==(incoming.get('rater') or 'unspecified') and (r.get('meal_key')==incoming['meal_key'] or (not r.get('meal_key') and norm(incoming['meal_key']).endswith(norm(r['meal']))))]
            if len(candidates)==1: old=candidates[0];rid=old['id']
            elif len(candidates)>1: raise ValueError('Ambiguous match for '+incoming['meal'])
        new={**(old or {}),**incoming,'id':rid}
        if old and timestamp(new.get('updated_at'))<timestamp(old.get('updated_at')): counts['older_ignored']+=1;continue
        if old and new==old: counts['unchanged']+=1;continue
        if old and timestamp(new.get('updated_at'))==timestamp(old.get('updated_at')): raise ValueError(f'Conflicting same-time record {rid}; resolve manually')
        records[rid]=new;counts['updated' if old else 'added']+=1
    db['feedback']=list(records.values())
    legacy=export.get('legacy_ratings',{})
    if not isinstance(legacy,dict): raise ValueError('Invalid legacy ratings')
    # Do not guess a week or double-count old device keys. Keep unique key/score pairs for review.
    archive=db.setdefault('legacy_ratings_unassigned',[])
    existing={(x['meal_key'],x['rating']) for x in archive}
    for key,score in legacy.items():
        if type(score) is int and 0<=score<=10 and (key,score) not in existing:
            archive.append({'meal_key':key,'rating':score,'source':'Legacy browser storage; week and rater unknown'});existing.add((key,score));counts['legacy_archived']+=1
    validate_db(db);return dict(counts)

def legacy_analyze(db):
    validate_db(db); totals=collections.defaultdict(list); by_week=collections.defaultdict(list); notes=[]; scores=[]; raters=collections.defaultdict(list)
    for r in db['feedback']:
        score=r.get('rating'); text=r.get('notes',''); tagset=set(r.get('tags',[])); title=r['meal'].lower()
        # Infer tags from recipe title only; note mentions may be requests to omit an ingredient.
        tagset.update(t for t,p in TAGS.items() if re.search(p,title))
        if score is not None:
            scores.append(score);raters[r.get('rater') or 'unspecified'].append(score)
            if r.get('week'): by_week[r['week']].append(score)
            for t in tagset: totals[t].append(score)
        notes.append({'id':r['id'],'meal':r['meal'],'week':r.get('week'),'rating':score,'tags':sorted(tagset),'sentiment':legacy_sentiment(text),'raw_notes':text})
    summary=lambda xs:{'n':len(xs),'mean':round(statistics.mean(xs),2),'min':min(xs),'max':max(xs)}
    receipts=[]
    for r in db['receipts']:
        row={k:r.get(k) for k in ['id','date','planned_week','checkout_paid','food_before_rewards','store_rewards','estimate_low','estimate_high']}
        if r.get('like_for_like_comparison_valid') is False:
            for key in ('assumed_purchase_date', 'purchase_date_status', 'listed_subtotal_usd',
                        'sale_savings_usd', 'department_savings_usd', 'total_savings_usd',
                        'paid_by_group_usd', 'like_for_like_comparison_valid', 'reconciliation_status'):
                if key in r:
                    row[key] = r[key]
            receipts.append(row)
            continue
        actual=r.get('food_before_rewards');hi=r.get('estimate_high');lo=r.get('estimate_low')
        if actual is not None and hi is not None:
            row['above_estimate_high_usd']=round(actual-hi,2);row['above_estimate_high_pct']=round((actual/hi-1)*100,2) if hi else None
        if actual is not None and lo is not None and hi is not None: row['inside_estimate_range']=lo<=actual<=hi
        receipts.append(row)
    return {'schema_version':1,'method':'lexicon-v1; descriptive, no causal or calibrated prediction; title tags are associations, not ingredient endorsements','rating_summary':summary(scores) if scores else None,'by_week':{k:summary(v) for k,v in sorted(by_week.items())},'by_rater':{k:summary(v) for k,v in sorted(raters.items())},'tag_stats':{k:{**summary(v),'evidence':'single observation' if len(v)==1 else 'limited sample' if len(v)<5 else 'descriptive sample'} for k,v in sorted(totals.items())},'note_sentiment_counts':dict(collections.Counter(n['sentiment']['label'] for n in notes)),'feedback_analysis':notes,'budget_analysis':receipts,'legacy_unassigned_count':len(db.get('legacy_ratings_unassigned',[])),'planning_rules_unchanged':True}

from analyze_sentiment import sentiment
from preferences_v2 import analyze_v2

def analyze_all(db):
    return analyze_v2(db,legacy_analyze(db),ROOT)

def analyze(db):
    return analyze_all(db)[0]

def write_analysis_outputs(db, output=ROOT/'data/preferences-analysis.json'):
    analysis,features,brief=analyze_all(db)
    write_atomic(output,analysis)
    write_atomic(Path(output).parent/'recipe-features.json',features)
    write_atomic(Path(output).parent/'planning-brief.json',brief)
    return analysis

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--preferences',type=Path,default=ROOT/'data/preferences.json');p.add_argument('--output',type=Path,default=ROOT/'data/preferences-analysis.json');p.add_argument('--import-feedback',nargs='+',type=Path,default=[]);p.add_argument('--dry-run',action='store_true');a=p.parse_args()
    try:
        db=validate_db(read(a.preferences))
        for f in a.import_feedback: print(f'{f.name}: {merge(db,read(f))}')
        result=analyze(db)
        if not a.dry_run:
            if a.import_feedback: write_atomic(a.preferences,db)
            result=write_analysis_outputs(db,a.output)
        print(json.dumps({'rating_summary':result['rating_summary'],'note_sentiment_counts':result['note_sentiment_counts'],'receipts':len(result['budget_analysis']),'dry_run':a.dry_run},indent=2))
    except (ValueError,TypeError,KeyError,OSError) as e: sys.exit(f'Preferences error: {e}')
if __name__=='__main__': main()
