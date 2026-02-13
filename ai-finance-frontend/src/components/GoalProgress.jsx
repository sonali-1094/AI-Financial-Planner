export default function GoalProgress({ income, expenses, savingGoal }) {

  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const currentSavings = income - totalSpent;

  const progress = savingGoal > 0
    ? Math.min((currentSavings / savingGoal) * 100, 100)
    : 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-3">
        Saving Goal Progress
      </h2>

      <div className="w-full bg-gray-200 rounded-full h-4">
        <div
          className="bg-green-500 h-4 rounded-full transition-all"
          style={{ inlineSize: `${progress}%` }}
        ></div>
      </div>

      <p className="mt-2 text-gray-700">
        {progress.toFixed(1)}% of your saving goal achieved
      </p>
    </div>
  );
}
