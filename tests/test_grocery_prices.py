import copy,json,sys,unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from price_groceries import apply_prices
class GroceryPrices(unittest.TestCase):
    def setUp(self):
        self.week=json.loads((ROOT/'weeks/2026-W51/week.json').read_text())
        self.db=json.loads((ROOT/'data/grocery-prices.json').read_text())
    def test_member(self):
        b=apply_prices(self.week,self.db,'2026-12-13')['budget']['storePricing']
        self.assertEqual(b['estimate'],173.18);self.assertEqual(b['counts']['store_linked_ad'],9)
    def test_expired(self):
        b=apply_prices(self.week,self.db,'2026-12-16')['budget']['storePricing']
        self.assertEqual(b['estimate'],193.50);self.assertEqual(b['counts']['store_linked_ad'],0)
    def test_idempotent(self):
        r=apply_prices(self.week,self.db,'2026-12-13');self.assertEqual(apply_prices(r,self.db,'2026-12-13'),r)
    def test_alternatives(self):
        r=apply_prices(self.week,self.db,'2026-12-13');b=next(i for i in r['shoppingItems'] if i['id']=='bacon');self.assertIsNone(b['pricing']['selected']);self.assertTrue(b['pricing']['alternatives'])
    def test_no_recipe_changes(self):
        before=copy.deepcopy(self.week);r=apply_prices(self.week,self.db,'2026-12-16');self.assertEqual(before,self.week)
        for k in before:
            if k not in ('budget','shopping','shoppingItems'): self.assertEqual(before[k],r[k])
        for a,b in zip(before['shoppingItems'],r['shoppingItems']):
            self.assertEqual({k:v for k,v in a.items() if k!='pricing'},{k:v for k,v in b.items() if k!='pricing'})

    def bacon(self, **kwargs):
        priced = apply_prices(self.week, self.db, '2026-12-13', **kwargs)
        return next(i['pricing'] for i in priced['shoppingItems'] if i['id']=='bacon')

    def test_preferred_package(self):
        pref = json.loads((ROOT/'data/preferences.json').read_text())['preferred_products']['bacon']
        self.assertFalse(pref['hard_constraint'])
        self.assertEqual(pref['strength'], 'preferred')
        pricing = self.bacon()
        plan = pricing['packagePlan']
        product = plan['product']
        self.assertEqual(product['name'], pref['product'])
        self.assertEqual(product['store_id'], '331')
        self.assertTrue(product['url'].endswith('/188560212'))
        self.assertEqual(product['package_oz'], 48)
        self.assertEqual(pricing['status'], 'estimate')
        self.assertFalse(plan['storeVerified'])
        self.assertEqual(plan['packages'], 1)
        self.assertEqual(pricing['scenarioCost'], 19.50)
        self.assertEqual(plan['consumedValue'], 6.50)
        self.assertEqual(plan['remainingValue'], 13)
        self.assertAlmostEqual(plan['remainingGrams'], 907.18474)
        self.assertAlmostEqual(plan['remainingGrams']+plan['consumedGrams'], product['package_g'])
        budget = apply_prices(self.week,self.db)['budget']['storePricing']
        self.assertEqual((budget['low'], budget['high']), (142.68,203.68))

    def test_optional_fallback(self):
        self.assertNotIn('packagePlan', self.bacon(preferences={}))
        self.assertEqual(apply_prices(self.week,self.db,preferences={})['budget']['storePricing']['estimate'],160.18)
        self.db['store']['store_id'] = 'other'
        self.assertNotIn('packagePlan', self.bacon())

    def test_stock_and_whole_package_rounding(self):
        plan = self.db['weeks']['2026-W51']['package_estimates']['188560212']
        plan['opening_g'] = 907.18474
        pricing = self.bacon()
        self.assertEqual(pricing['scenarioCost'], 0)
        self.assertEqual(pricing['packagePlan']['remainingValue'], 6.5)
        plan['opening_g'] = 100
        self.assertEqual(self.bacon()['packagePlan']['packages'],1)
        plan['required_g'] = 1500
        self.assertEqual(self.bacon()['scenarioCost'],39)
        for items in self.week['shopping'].values():
            for item in items:
                if item['id']=='bacon':
                    item['onHand'] = True
        self.assertEqual(self.bacon()['scenarioCost'],0)
