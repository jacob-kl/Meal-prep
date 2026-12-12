import copy, sys, unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from analyze_preferences import analyze, merge, read, sentiment, validate_record
ROOT=Path(__file__).resolve().parents[1]
class PreferenceTests(unittest.TestCase):
    def setUp(self):
        self.db={'schema_version':1,'feedback':[], 'receipts':[{'id':'receipt-test','date':'2026-11-29','food_before_rewards':219.02,'estimate_high':150,'estimate_low':135}]}
        for i,score in enumerate([7,6,10,10,7,10,9]):
            self.db['feedback'].append({'id':f'fixture-{i}','week':'2026-W50','meal':'Ribeye, beef-cream pan sauce & garlic green beans' if i==2 else f'Fixture meal {i}','rating':score,'notes':'','updated_at':None})
    def test_zero_and_notes_only(self):
        for score in [0,10,None]: validate_record({'id':'x','meal':'x','rating':score,'notes':'note'})
        with self.assertRaises(ValueError): validate_record({'id':'x','meal':'x','rating':False})
    def test_mixed_negation(self):
        self.assertEqual(sentiment('Loved the sauce, but the chicken was dry.')['label'],'mixed')
        self.assertEqual(sentiment('Not good.')['label'],'negative')
        self.assertEqual(sentiment('Not dry.')['label'],'positive')
        self.assertEqual(sentiment('')['label'],'missing')
    def test_import_idempotent(self):
        row={'id':'test','meal':'New meal','week':'2026-W50','meal_key':'new','rating':0,'notes':'too small','updated_at':'2026-12-12T00:00:00Z'}
        e={'schema_version':1,'export_type':'meal_feedback','feedback':[row],'legacy_ratings':{'old':7}}
        merge(self.db,e);after=copy.deepcopy(self.db);merge(self.db,e);self.assertEqual(after,self.db)
        self.assertEqual(self.db['feedback'][-1]['rating'],0)
    def test_seed_dedupe(self):
        row={'id':'new-id','meal':'Ribeye, beef-cream pan sauce & garlic green beans','week':'2026-W50','meal_key':'dinner_Wed_Ribeye, beef-cream pan sauce & garlic green beans','rating':9,'notes':'edited','updated_at':'2026-12-12T00:00:00Z'}
        n=len(self.db['feedback']);merge(self.db,{'schema_version':1,'export_type':'meal_feedback','feedback':[row]});self.assertEqual(len(self.db['feedback']),n)
    def test_independent_raters_keep_historical(self):
        from urllib.parse import quote
        key='dinner_Wed_Ribeye, beef-cream pan sauce & garlic green beans'
        base={'meal':'Ribeye, beef-cream pan sauce & garlic green beans','week':'2026-W50','meal_key':key,'rating':9,'notes':'good sauce','updated_at':'2026-12-12T00:00:00Z'}
        rows=[{**base,'id':f'meal:2026-W50:{quote(key,safe="")}:{p}','rater':p,'rating':n} for p,n in [('Jake',9),('Laine',7)]]
        e={'schema_version':1,'export_type':'meal_feedback','feedback':rows}
        count=len(self.db['feedback']);merge(self.db,e);merge(self.db,e)
        self.assertEqual(len(self.db['feedback']),count+2)
        self.assertEqual(analyze(self.db)['by_rater']['Laine']['mean'],7)
        self.assertEqual(analyze(self.db)['by_rater']['Jake']['mean'],9)
    def test_budget(self):
        r=analyze(self.db);self.assertEqual(r['by_week']['2026-W50']['n'],7);self.assertEqual(r['by_week']['2026-W50']['mean'],8.43)
        item=next(x for x in r['budget_analysis'] if x['date']=='2026-11-29');self.assertEqual(item['above_estimate_high_usd'],69.02)
    def test_older_ignored(self):
        row={'id':'new','meal':'Meal','rating':8,'notes':'new','updated_at':'2026-12-12T00:00:00Z'}
        e={'schema_version':1,'export_type':'meal_feedback','feedback':[row]};merge(self.db,e)
        e['feedback']=[{**row,'notes':'old','updated_at':'2026-12-11T00:00:00Z'}];merge(self.db,e);self.assertEqual(self.db['feedback'][-1]['notes'],'new')
if __name__=='__main__': unittest.main()
