export default function ExpenseForecast({ expenses }) {

  if (!expenses.length) return null;

  const today = new Date();
  const dayOfMonth = today.getDate();
  const daysInMonth = new Date(
    today.getFullYear(),
    today.getMonth() + 1,
    0
  ).getDate();

  const totalSpent = expenses.reduce(
    (sum, exp) => sum + Number(exp.amount),
    0
  );

  const dailyAverage = totalSpent / dayOfMonth;
  const predictedMonthlyExpense = Math.round(dailyAverage * daysInMonth);

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mt-6 text-center">
      <h2 className="text-xl font-semibold mb-2">
        Predicted Monthly Expense
      </h2>

      <p className="text-3xl font-bold text-blue-600">
        ₹{predictedMonthlyExpense}
      </p>

      <p className="text-gray-500 mt-2">
        Based on current spending pattern
      </p>
    </div>
  );
}
