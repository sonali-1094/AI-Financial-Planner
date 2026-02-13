export function expenseForecast(expenses) {

  if (expenses.length === 0) return 0;

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const avg = total / expenses.length;

  // simple trend prediction (+10% expected inflation / growth)
  return Math.round(avg * expenses.length * 1.1);
}
