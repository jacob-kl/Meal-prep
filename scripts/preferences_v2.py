"""Derived descriptive analytics with clustered meal-level weighting."""
import collections,statistics,json
from extract_recipe_features import build_features,norm
from analyze_sentiment import sentiment
from build_planning_brief import build_brief
LAMBDA=5

def summary(xs):
    return {'n':len(xs),'mean':round(statistics.mean(xs),2),'min':min(xs),'max':max(xs),'sd':round(statistics.stdev(xs),3) if len(xs)>1 else None} if xs else None

def analyze_v2(db,legacy,root):
    policy=json.loads((root/'config/planning_policy.json').read_text()); features=build_features(db,root); joins={x['record_id']:x for x in features['feedback_joins']}; catalog={x['id']:x for x in features['recipes']}; groups=collections.defaultdict(list); rows=[]
    for r in db['feedback']:
        j=joins[r['id']]; recipe=catalog.get(j['recipe_id']); key=j['recipe_id'] or (f'{r["week"]}:title:{norm(r["meal"])}' if r.get('week') and j['status']!='ambiguous' else r['id'])
        families=recipe['features'] if recipe else {'legacy':r.get('tags',[])}; tags=sorted({f'{family}:{v}' for family,values in families.items() for v in values}); row={'id':r['id'],'meal':r['meal'],'week':r.get('week'),'rater':r.get('rater') or 'unspecified','rating':r.get('rating'),'recipe_id':j['recipe_id'],'match_status':j['status'],'meal_group':key,'tags':tags,'sentiment':sentiment(r.get('notes',''),r['meal'],recipe),'raw_notes':r.get('notes',''),'analysis_eligible':True,'rating_eligible':r.get('rating') is not None,'exclusion_reason':None}; groups[key].append(row); rows.append(row)
    excluded=[]
    for group in groups.values():
        explicit=[x for x in group if x['rater'] in ('Jake','Laine') and x['rating'] is not None]
        if explicit:
            for x in group:
                if x['rater'] in ('Both','unspecified') and x['rating'] is not None:
                    x['rating_eligible']=False;x['exclusion_reason']='overlapping unattributed/household rating; raw preserved';excluded.append(x['id'])
        # Preserve qualitative evidence even from excluded ratings.
    def view(selected):
        bymeal=collections.defaultdict(list)
        for x in selected:
            if x['rating_eligible']:bymeal[x['meal_group']].append(x)
        meal_means={k:statistics.mean(x['rating'] for x in v) for k,v in bymeal.items()}; baseline=statistics.mean(meal_means.values()) if meal_means else None; feat=collections.defaultdict(dict)
        for k,rs in bymeal.items():
            for tag in {t for x in rs for t in x['tags']}:feat[tag][k]=rs
        stats={}
        for tag,ms in sorted(feat.items()):
            vals=[meal_means[k] for k in ms]; ids=sorted({x['id'] for rs in ms.values() for x in rs}); raters=sorted({x['rater'] for rs in ms.values() for x in rs}); s=summary(vals); stats[tag]={**s,'unique_meals':len(vals),'rating_records':len(ids),'raters':raters,'record_ids':ids,'shrunk_mean':round((sum(vals)+LAMBDA*baseline)/(len(vals)+LAMBDA),3),'missing_feature_status':'not extracted or absent; absence not inferred','evidence':'limited' if len(vals)<5 else 'descriptive'}
        return {'rating_summary':summary([x['rating'] for rs in bymeal.values() for x in rs]),'meal_summary':summary(list(meal_means.values())),'feature_stats':stats}
    paired=[]
    for key,g in sorted(groups.items()):
        j=[x for x in g if x['rater']=='Jake' and x['rating_eligible']]; l=[x for x in g if x['rater']=='Laine' and x['rating_eligible']]
        if len(j)==len(l)==1:paired.append({'meal_group':key,'meal':j[0]['meal'],'jake':j[0]['rating'],'laine':l[0]['rating'],'difference':j[0]['rating']-l[0]['rating'],'record_ids':[j[0]['id'],l[0]['id']]})
    household=view(rows); individual={p:view([x for x in rows if x['rater']==p]) for p in ('Jake','Laine')}; eligible=[x for x in rows if x['rating_eligible']]; weeks=collections.defaultdict(list); raters=collections.defaultdict(list)
    for x in eligible:
        if x['week']:weeks[x['week']].append(x['rating'])
        raters[x['rater']].append(x['rating'])
    result={**legacy,'analysis_version':2,'method':'recipe-joined culinary rules; household feature means weight unique meals equally; shrinkage lambda=5; descriptive only','raw_rating_summary':legacy['rating_summary'],'rating_summary':summary([x['rating'] for x in eligible]),'by_week':{k:summary(v) for k,v in sorted(weeks.items())},'by_rater':{k:summary(v) for k,v in sorted(raters.items())},'tag_stats':household['feature_stats'],'household':household,'individual':individual,'paired_comparisons':{'n':len(paired),'mean_difference':round(statistics.mean(x['difference'] for x in paired),2) if paired else None,'meals':paired},'feedback_analysis':rows,'note_sentiment_counts':dict(collections.Counter(x['sentiment']['label'] for x in rows)),'data_quality':{'raw_records':len(rows),'eligible_ratings':len(eligible),'unique_rated_meals':household['meal_summary']['n'] if household['meal_summary'] else 0,'excluded_overlapping_rating_ids':sorted(excluded),'join_status_counts':dict(collections.Counter(x['match_status'] for x in rows)),'unmatched_or_ambiguous_record_ids':[x['id'] for x in rows if not x['recipe_id']],'warnings':['Historical overlap is a conservative analytical exclusion, not deletion.','Recipe quantities are planned, not consumed or cooked yield.','Unmatched historical tags are not equivalent to recipe-derived features.','Associations are not causal and samples are sparse.']}}
    result['supplemental_feedback']=[{**x,'sentiment':sentiment(x['notes'],x['meal'])} for x in policy['supplemental_feedback']]
    # Resolve only unknown outcomes with a unique, source-linked clarification.
    for row in rows:
        for mod in row['sentiment']['modifications']:
            if mod['outcome'] != 'unknown':
                continue
            matches = [
                (note, detail) for note in result['supplemental_feedback']
                if all(note[key] == row[key] for key in ('week', 'meal', 'rater'))
                for detail in note['sentiment']['modifications']
                if all(detail[key] == mod[key] for key in ('ingredient', 'action', 'status'))
                and detail['outcome'] in ('successful', 'unsuccessful')
            ]
            if len(matches) == 1:
                note, detail = matches[0]
                mod.update(outcome=detail['outcome'], outcome_source=note['source'],
                           outcome_evidence=detail['evidence'])
    brief=build_brief(db,result,features);brief['explicit_planning_preferences']=policy['explicit_preferences'];brief['supplemental_feedback']=result['supplemental_feedback'];return result,features,brief
