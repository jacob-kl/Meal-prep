function shoppingEstimate(week, checked) {
  let remaining = 0, restock = 0;
  for (const item of week.shoppingItems) {
    if (checked[item.id]) continue;
    remaining += Math.round((item.pricing?.scenarioCost ?? item.allowance ?? 0) * 100);
    restock += Math.round((item.restockAllowance ?? 0) * 100);
  }
  const buffer = remaining ? Math.round((week.budget.buffer ?? 0) * 100) : 0;
  return {remaining: remaining / 100, withBuffer: (remaining + buffer) / 100, restock: restock / 100};
}
