"""Overlay reviewed price observations on unchanged weekly shopping requirements."""
import argparse
import copy
from datetime import date
from decimal import Decimal, ROUND_HALF_UP, ROUND_CEILING
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def money(x):
    return float(Decimal(str(x)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP))

def preferred_package(item, db, entry, preferences):
    pref = preferences.get(item['id'])
    if not pref or pref['retailer'] != db['store']['retailer'] or pref['store_id'] != db['store']['store_id']:
        return None
    sku = pref['product_id']
    product = db.get('products', {}).get(sku)
    plan = entry.get('package_estimates', {}).get(sku)
    if not product or not plan:
        return None  # Soft preference, use normal alternatives when unavailable.
    if (product['ingredient_id'] != item['id'] or product['store_id'] != pref['store_id']
            or product['product_id'] != sku or product['package_oz'] != pref['package_oz']
            or plan['recipe_g'] != item['grams']):
        raise ValueError('Review package or recipe quantity for '+sku)
    size, need, opening, price = (Decimal(str(v)) for v in (
        product['package_g'], plan['required_g'], plan['opening_g'], plan['estimate']))
    if size <= 0 or need <= 0 or opening < 0 or not 0 <= plan['low'] <= plan['estimate'] <= plan['high']:
        raise ValueError('Invalid package assumptions for '+sku)
    count = int((max(0, need-opening)/size).to_integral_value(rounding=ROUND_CEILING))
    remaining = opening + count*size - need
    # Value opening stock at the same estimated replacement cost as new stock.
    consumed = money(price*need/size)
    closing = money(Decimal(str(money(price*opening/size))) + count*price - Decimal(str(consumed)))
    return dict(product=product, packages=count, packageEstimate=float(price), basis=plan['basis'],
                openingGrams=float(opening), consumedGrams=float(need), consumedValue=consumed,
                remainingGrams=float(remaining), remainingValue=closing,
                checkoutLow=money(count*plan['low']), checkoutHigh=money(count*plan['high']),
                checkout=money(count*price), storeVerified=False)


def apply_prices(week, db, shopping_date=None, preferences=None):
    if db.get('schema_version') != 1:
        raise ValueError('Unsupported grocery price schema')
    entry = db['weeks'].get(week['id'])
    if entry is None:
        return week
    day = date.fromisoformat(shopping_date or entry['shoppingDate'])
    if preferences is None:
        preferences = json.loads((ROOT/'data/preferences.json').read_text()).get('preferred_products', {})
    out = copy.deepcopy(week)
    indexed = {}
    for o in entry['observations']:
        indexed.setdefault(o['ingredient_id'], []).append(o)
    categories = {}
    counts = dict(store_linked_ad=0, estimate=0, pantry_check=0)
    rows = []
    for cat, items in out['shopping'].items():
        for item in items:
            alternatives = indexed.get(item['id'], [])
            candidates = [o for o in alternatives if o.get('include_in_scenario') and o['source_type']=='store_linked_ad' and date.fromisoformat(o['valid_from']) <= day <= date.fromisoformat(o['valid_through'])]
            if len(candidates)>1:
                raise ValueError('Multiple selected offers: '+item['id'])
            selected = candidates[0] if candidates and not item['onHand'] else None
            package = None if item['onHand'] else preferred_package(item, db, entry, preferences)
            if package:
                selected = None
                status = 'estimate' if package['packages'] else 'pantry_check'
                low, high, cost = package['checkoutLow'], package['checkoutHigh'], package['checkout']
            elif item['onHand']:
                status, low, high, cost = 'pantry_check', 0, 0, 0
            elif selected:
                status = 'store_linked_ad'
                low = high = cost = money(Decimal(str(selected['unit_price']))*Decimal(str(selected['purchase_quantity'])))
            else:
                status, low, high, cost = 'estimate', item['estimateLow'], item['estimateHigh'], item['allowance']
            item['pricing'] = dict(status=status,scenarioLow=low,scenarioHigh=high,scenarioCost=cost,selected=selected,alternatives=alternatives)
            if package:
                item['pricing']['packagePlan'] = package
            counts[status]+=1
            rows.append(item)
        categories[cat] = {key:money(sum(i['pricing'][field] for i in items)) for key,field in [('low','scenarioLow'),('high','scenarioHigh'),('estimate','scenarioCost')]}
    out['shoppingItems']=rows
    total = {key:money(sum(c[key] for c in categories.values())) for key in ('low','high','estimate')}
    baseline=out['budget']['packageCart']
    out['budget']['storePricing'] = dict(store=db['store'],shoppingDate=day.isoformat(),observedOn=entry['observedOn'],adUrl=entry['adUrl'],storeListing=entry['storeListing'],basis=entry['basis'],counts=counts,**total,baseline=baseline,conditionalSavings=money(baseline-total['estimate']),categories=categories)
    return out

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('week');p.add_argument('--shopping-date');a=p.parse_args()
    path=ROOT/'weeks'/a.week/'week.json'
    week=json.loads(path.read_text());db=json.loads((ROOT/'data/grocery-prices.json').read_text())
    result=apply_prices(week,db,a.shopping_date)
    path.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps(result['budget'].get('storePricing'),indent=2))
if __name__=='__main__':main()
