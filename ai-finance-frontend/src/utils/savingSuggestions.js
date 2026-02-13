export function savingSuggestions(expenses) {

  if (expenses.length === 0) {
    return ["Add expenses to receive AI saving suggestions"];
  }

  const suggestions = [];

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const foodExpenses = expenses
    .filter(e => e.category === "Food")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const entertainmentExpenses = expenses
    .filter(e => e.category === "Entertainment")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  if (foodExpenses > total * 0.30) {
    suggestions.push("Reduce food spending by 10% to increase savings.");
  }

  if (entertainmentExpenses > total * 0.20) {
    suggestions.push("Limit entertainment subscriptions to optimize budget.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Your spending pattern looks healthy. Keep saving consistently!");
  }

  return suggestions;
}
