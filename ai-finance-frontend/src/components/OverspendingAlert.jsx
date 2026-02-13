export default function OverspendingAlert({ expenses, budgetPlan }) {

  if (!budgetPlan.length) return null;

  const categorySpent = {};

  expenses.forEach((exp) => {
    const cat = exp.category;
    const amt = Number(exp.amount);

    if (!categorySpent[cat]) categorySpent[cat] = 0;
    categorySpent[cat] += amt;
  });

  const alerts = [];

  budgetPlan.forEach((plan) => {
    const spent = categorySpent[plan.category] || 0;

    if (spent > plan.amount) {
      alerts.push({
        category: plan.category,
        extra: spent - plan.amount,
      });
    }
  });

  if (!alerts.length) return null;

  return (
    <div className="bg-red-100 border border-red-400 text-red-700 p-4 rounded-xl mt-6">
      <h2 className="font-bold mb-2">Overspending Alerts</h2>

      {alerts.map((alert, index) => (
        <p key={index}>
          ⚠ You exceeded <b>{alert.category}</b> budget by ₹{alert.extra}
        </p>
      ))}
    </div>
  );
}
