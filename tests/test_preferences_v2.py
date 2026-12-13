import copy,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from analyze_preferences import analyze_all, read, ROOT
from analyze_sentiment import sentiment
from extract_recipe_features import build_features
class V2Tests(unittest.TestCase):
    def test_expectation_mismatch(self):
        r=sentiment('Loved it, but it was more like mousse','Chocolate-almond cheesecake pots')
        self.assertEqual(r['label'],'mixed');self.assertEqual(r['aspects']['texture'],'negative');self.assertEqual(r['observations'][0]['observed_value'],'mousse_like')
        r=sentiment('More like mousse'); self.assertEqual(r['label'],'neutral_or_unrecognized')
    def test_cornstarch(self):
        r=sentiment("Sauce was overly thin. We used cornstarch. Cornstarch didn't really fix it, and it doesn't fit keto.",'Ribeye')
        self.assertEqual(r['aspects']['texture'],'negative');self.assertEqual(r['aspects']['dietary_compatibility'],'negative');self.assertEqual(r['modifications'][0]['outcome'],'unsuccessful')
    def test_supplemental_outcome_preserves_phone_note(self):
        note = 'Sauce was overly thin, and Laine used cornstarch to thicken'
        rows = [dict(id=p, rater=p, week='2026-W50', rating=7, notes=note,
                     meal='Ribeye, beef-cream pan sauce & garlic green beans')
                for p in ('Jake', 'Laine')]
        analysis, _, brief = analyze_all(dict(schema_version=1, feedback=rows, receipts=[]))
        mods = {m['record_id']: m for m in brief['modifications'] if m['ingredient']=='cornstarch'}
        self.assertEqual(mods['Jake']['outcome'], 'unsuccessful')
        self.assertIn('clarification', mods['Jake']['outcome_source'])
        self.assertEqual(mods['Laine']['outcome'], 'unknown')
        self.assertEqual(analysis['feedback_analysis'][0]['raw_notes'], note)

    def test_negation_and_components(self):
        self.assertNotEqual(sentiment('Not too spicy')['label'],'negative')
        r=sentiment('Chicken was great but sauce was bland');self.assertEqual(r['label'],'mixed');self.assertEqual([(x['target'],x['sentiment']) for x in r['observations']],[('chicken','positive'),('sauce','negative')])
        self.assertEqual(sentiment('Would add garlic next time')['modifications'][0]['status'],'suggested')
    def test_recipe_quantities(self):
        f=build_features({'feedback':[]});r=next(x for x in f['recipes'] if x['name']=='Ribeye, beef-cream pan sauce & garlic green beans');self.assertEqual(r['planned_quantities']['jake']['cream_to_broth'],0.8);self.assertEqual(r['planned_quantities']['laine']['cream_to_broth'],0.8);self.assertIsNone(r['planned_quantities']['jake']['total_portion_weight_g']);d=next(x for x in f['recipes'] if x['name']=='Chocolate-almond cheesecake pots');self.assertIn('cheesecake',d['features']['style']);self.assertIn('chocolate',d['features']['flavor']);self.assertIn('almond',d['features']['ingredient']);self.assertNotIn('mousse',d['features']['style'])
    def test_overlap_and_pairing(self):
        title='Ribeye, beef-cream pan sauce & garlic green beans';base={'meal':title,'week':'2026-W50','notes':'','rating':10};db={'schema_version':1,'feedback':[{**base,'id':'h'},{**base,'id':'j','rater':'Jake','rating':9},{**base,'id':'l','rater':'Laine','rating':7}], 'receipts':[]};before=copy.deepcopy(db);a,f,b=analyze_all(db);self.assertEqual(db,before);self.assertEqual(a['raw_rating_summary']['n'],3);self.assertEqual(a['rating_summary']['n'],2);self.assertEqual(a['household']['meal_summary']['n'],1);self.assertEqual(a['household']['meal_summary']['mean'],8);self.assertEqual(a['paired_comparisons']['mean_difference'],2);self.assertEqual(a['data_quality']['excluded_overlapping_rating_ids'],['h']);self.assertEqual(a['individual']['Jake']['rating_summary']['mean'],9);self.assertEqual(b['planning_policy']['exploration_fraction'],.3)
    def test_unmatched_notes_only_and_determinism(self):
        db={'schema_version':1,'feedback':[{'id':'unknown','meal':'Unidentifiable item','rating':None,'notes':'Loved it'}],'receipts':[]};a,f,b=analyze_all(db);self.assertEqual(a['feedback_analysis'][0]['match_status'],'unmatched');self.assertEqual(a['feedback_analysis'][0]['sentiment']['label'],'positive');self.assertIsNone(a['rating_summary']);self.assertEqual((a,f,b),analyze_all(db))
if __name__=='__main__':unittest.main()
