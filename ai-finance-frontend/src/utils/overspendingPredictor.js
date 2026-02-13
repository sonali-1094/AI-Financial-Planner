export function overspendingPredictor(income, expenses) {

  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const remainingBudget = income - totalSpent;

  if (remainingBudget < income * 0.10) {
    return "High Risk of Overspending";
  }

  if (remainingBudget < income * 0.25) {
    return "Moderate Risk";
  }

  return "Budget Healthy";
}
