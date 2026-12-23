import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools'))
from import_receipt import import_receipt
from analyze_preferences import analyze


class ReceiptImport(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        (self.root / 'data').mkdir()
        self.paths = [self.root / name for name in ('data/grocery-prices.json', 'data/preferences.json')]
        prices, history = [json.loads((ROOT / 'data' / p.name).read_text()) for p in self.paths]
        key = '2026-W51-albertsons-receipt-01'
        self.source = next(r for r in prices['receipts'] if r['id'] == key)
        self.assertEqual([r for r in history['receipts'] if r['id'] == key], [self.source])
        for p, db in zip(self.paths, (prices, history)):
            db['receipts'] = [r for r in db['receipts'] if r['id'] != key]
            p.write_text(json.dumps(db))

    def test_replay_and_line_details(self):
        self.assertEqual(import_receipt(self.source, self.root), 2)
        before = [p.read_bytes() for p in self.paths]
        self.assertEqual(import_receipt(self.source, self.root), 0)
        self.assertEqual(before, [p.read_bytes() for p in self.paths])
        receipt = json.loads(before[0])['receipts'][-1]
        self.assertEqual(len(receipt['items']), 25)
        self.assertEqual(receipt['paid_by_group_usd'], dict(
            pantry_restock=9.98, outside_planned_cart=26.99,
            possible_bulk_inventory=14.99, potential_meal_plan_purchase=125.09))
        bacon = receipt['items'][12]
        self.assertEqual(bacon['package_size_status'], 'unconfirmed_preference')
        self.assertIsNone(bacon['verified_unit_price_usd'])
        self.assertEqual(receipt['items'][7]['package_size_status'], 'unknown')
        self.assertEqual(receipt['items'][10]['weight_status'], 'unknown')

    def test_invalid_or_conflicting_import_is_atomic(self):
        import_receipt(self.source, self.root)
        before = [p.read_bytes() for p in self.paths]
        for field, value in [('checkout_paid_usd', 177.06), ('receipt_id', 'renamed'),
                             ('source', 'conflicting edit')]:
            with self.assertRaises(ValueError):
                import_receipt(dict(self.source, **{field:value}), self.root)
        bad = copy.deepcopy(self.source)
        bad['items'][0]['line_number'] = 2
        with self.assertRaises(ValueError):
            import_receipt(bad, self.root)
        self.assertEqual(before, [p.read_bytes() for p in self.paths])

    def test_no_forecast_error_when_unreconciled(self):
        receipt = dict(self.source, food_before_rewards=170, estimate_low=120, estimate_high=150)
        row = analyze(dict(schema_version=1, feedback=[], receipts=[receipt]))['budget_analysis'][0]
        self.assertFalse(row['like_for_like_comparison_valid'])
        self.assertNotIn('above_estimate_high_pct', row)
        self.assertNotIn('inside_estimate_range', row)


class Week52Receipt(unittest.TestCase):
    def test_canonical_copies(self):
        copies = []
        for name in ('grocery-prices', 'preferences'):
            receipts = json.loads((ROOT / 'data' / f'{name}.json').read_text())['receipts']
            matches = [r for r in receipts if r['id'] == '2026-W52-albertsons-receipt-01']
            self.assertEqual(len(matches), 1, name)
            self.assertEqual(matches[0]['checkout_paid'], 169.68)
            copies.append(matches[0])
        self.assertEqual(*copies)
