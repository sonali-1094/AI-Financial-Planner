import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

export default function BudgetChart({ expenses }) {

  const categoryTotals = {};

  expenses.forEach((exp) => {
    const category = exp.category;
    const amount = Number(exp.amount);

    if (!categoryTotals[category]) {
      categoryTotals[category] = 0;
    }

    categoryTotals[category] += amount;
  });

  const data = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
  }));

  const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B5CF6"];

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">
        Expense Distribution
      </h2>

      {data.length === 0 ? (
        <p className="text-gray-500">No expenses added yet</p>
      ) : (
        <div className="flex justify-center">
          <PieChart width={350} height={300}>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={100}
              dataKey="value"
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      )}
    </div>
  );
}
