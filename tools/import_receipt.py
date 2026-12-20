"""Import itemized household receipts without changing weekly price scenarios."""
import argparse
from collections import Counter
from decimal import Decimal
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from analyze_preferences import validate_db, write_atomic

FIELDS = ('listed_price_usd', 'sale_savings_usd', 'department_savings_usd', 'paid_usd')
GROUPS = {'potential_meal_plan_purchase', 'pantry_restock', 'outside_planned_cart', 'bulk_inventory'}


def cents(value):
    if type(value) not in (int, float):
        raise ValueError('Expected a numeric amount')
    amount = Decimal(str(value)) * 100
    if not amount.is_finite() or amount < 0 or amount != amount.to_integral_value():
        raise ValueError('Expected a nonnegative amount in whole cents')
    return int(amount)


def normalize(source, prices):
    if source['schema_version'] != 1 or not source['receipt_id'] or not source['items']:
        raise ValueError('Invalid receipt')
    store = source['store']
    if (store['name'], store['store_id']) != (prices['store']['retailer'], prices['store']['store_id']):
        raise ValueError('Unexpected store')
    totals = Counter()
    groups = Counter()
    lines = []
    seen = set()
    for line in sorted(source['items'], key=lambda x: x['line_number']):
        number = line['line_number']
        if type(number) is not int or number < 1 or number in seen:
            raise ValueError('Invalid or duplicate receipt line number')
        seen.add(number)
        listed, sale, department, paid = (cents(line[k]) for k in FIELDS)
        if listed - sale - department != paid:
            raise ValueError(f'Line {number} does not balance')
        totals.update(dict(zip(FIELDS, (listed, sale, department, paid))))
        group = line['classification']
        if group not in GROUPS:
            raise ValueError(f'Unknown classification on line {number}')
        # A preferred SKU is only a candidate. Never infer stock or a unit cost from it.
        if line.get('preferred_product_id') == '188560212' and group == 'potential_meal_plan_purchase':
            group = 'possible_bulk_inventory'
        groups[group] += paid
        size = 'reported' if 'package_oz' in line else 'unknown'
        if line.get('preferred_product_id'):
            size = 'unconfirmed_preference'
        lines.append(dict(line, purchase_group=group, package_size_status=size,
                          weight_status='reported' if 'weight_lb' in line else 'unknown',
                          verified_unit_price_usd=None))
    listed, sale, department, paid = (totals[k] for k in FIELDS)
    expected = dict(listed_subtotal_usd=listed, sale_savings_usd=sale,
                    department_savings_usd=department, total_savings_usd=sale+department,
                    checkout_paid_usd=paid+cents(source['tax_usd']))
    for key, value in expected.items():
        if cents(source[key]) != value:
            raise ValueError(f'Unbalanced {key}')
    # Source comparisons predate package adjustments and are not forecast measurements.
    record = {k: v for k, v in source.items() if k not in ('items', 'estimate_comparison')}
    record.update(id=source['receipt_id'], date=None, checkout_paid=source['checkout_paid_usd'],
                  items=lines, paid_by_group_usd={k: v/100 for k, v in groups.items()},
                  like_for_like_comparison_valid=False,
                  reconciliation_status='Pending purchased quantities, bulk usage and opening pantry inventory')
    return record


def import_receipt(source, root=ROOT):
    paths = [root / 'data/grocery-prices.json', root / 'data/preferences.json']
    prices, history = [json.loads(path.read_text()) for path in paths]
    validate_db(history)
    record = normalize(source, prices)
    key = record['id']
    changed = []
    for path, db in zip(paths, (prices, history)):
        receipts = db.setdefault('receipts', [])
        matches = [r for r in receipts if r['id'] == key]
        if matches:
            if matches != [record]:
                raise ValueError(f'Conflicting receipt {key} in {path.name}')
            continue
        for old in receipts:
            if (old.get('store') == record['store'] and
                    old.get('assumed_purchase_date') == record.get('assumed_purchase_date') and
                    old.get('items') == record['items']):
                raise ValueError('Duplicate receipt under a different ID')
        receipts.append(record)
        changed.append((path, db))
    validate_db(history)
    # Validate both copies before replacing either. A retry repairs a missing copy.
    for path, db in changed:
        write_atomic(path, db)
    return len(changed)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('receipt', type=Path)
    args = parser.parse_args()
    print('Databases updated:', import_receipt(json.loads(args.receipt.expanduser().read_text())))
