export default function BudgetPlanCards({ budgetPlan }) {
  if (!budgetPlan || budgetPlan.length === 0) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
      {budgetPlan.map((item, index) => (
        <div
          key={index}
          className="bg-white p-4 rounded-2xl shadow-lg text-center"
        >
          <h3 className="text-gray-600">{item.category}</h3>
          <p className="text-xl font-bold text-green-600">
            ₹{item.amount}
          </p>
        </div>
      ))}
    </div>
  );
}
