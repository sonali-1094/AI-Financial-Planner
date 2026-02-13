export function aiSavingsAllocator(income, goal) {

  const savings = Math.min(goal, income * 0.20);
  const needs = income * 0.50;
  const wants = income * 0.30;

  return [
    { category: "Needs", amount: Math.round(needs) },
    { category: "Wants", amount: Math.round(wants) },
    { category: "Savings", amount: Math.round(savings) }
  ];
}
