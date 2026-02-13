export default function FinancialHealthScore({ income, expenses, savingGoal }) {

  if (!income) return null;

  const totalExpenses = expenses.reduce(
    (sum, exp) => sum + Number(exp.amount),
    0
  );

  const savedAmount = income - totalExpenses;

  let score = 100;

  if (savedAmount < savingGoal) {
    const deficit = savingGoal - savedAmount;
    score -= Math.round((deficit / savingGoal) * 50);
  }

  if (totalExpenses > income) {
    score -= 20;
  }

  if (score < 0) score = 0;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mt-6 text-center">
      <h2 className="text-xl font-semibold mb-2">
        Financial Health Score
      </h2>

      <p className="text-4xl font-bold text-green-600">
        {score} / 100
      </p>

      <p className="text-gray-500 mt-2">
        Based on savings and spending discipline
      </p>
    </div>
  );
}
