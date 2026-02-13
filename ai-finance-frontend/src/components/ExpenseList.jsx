export default function ExpenseList({ expenses }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Expense History</h2>

      {!expenses.length ? (
        <p className="text-gray-500">No expenses added yet.</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="p-2">Title</th>
              <th className="p-2">Category</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Date</th>
            </tr>
          </thead>

          <tbody>
            {expenses.map((exp) => (
              <tr key={exp._id} className="border-b">
                <td className="p-2">{exp.title || "Expense"}</td>
                <td className="p-2">{exp.category}</td>
                <td className="p-2">₹{Number(exp.amount).toFixed(0)}</td>
                <td className="p-2">{new Date(exp.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
