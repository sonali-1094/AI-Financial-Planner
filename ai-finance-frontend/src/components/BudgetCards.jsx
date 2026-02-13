export default function BudgetCards({ income, expenses, savingGoal }) {
  const totalExpenses = expenses.reduce((sum, exp) => sum + Number(exp.amount), 0);
  const currentSavings = income - totalExpenses;

  const cards = [
    { label: "Monthly Income", value: income, color: "text-blue-600" },
    { label: "Total Expenses", value: totalExpenses, color: "text-red-600" },
    { label: "Saving Goal", value: savingGoal, color: "text-amber-600" },
    { label: "Current Savings", value: currentSavings, color: "text-green-600" },
  ];

  return (
    <div className="grid md:grid-cols-4 gap-4 mt-6">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-2xl shadow-lg p-5">
          <p className="text-sm text-gray-500">{card.label}</p>
          <p className={`text-2xl font-bold ${card.color}`}>₹{Math.round(card.value || 0)}</p>
        </div>
      ))}
    </div>
  );
}
