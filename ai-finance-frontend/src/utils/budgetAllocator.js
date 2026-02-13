export function allocateBudget(income, savingGoal) {
  const remaining = income - savingGoal;

  return [
    { category: "Savings", amount: savingGoal },
    { category: "Food", amount: Math.round(remaining * 0.35) },
    { category: "Travel", amount: Math.round(remaining * 0.15) },
    { category: "Shopping", amount: Math.round(remaining * 0.15) },
    { category: "Emergency", amount: Math.round(remaining * 0.35) },
  ];
}
