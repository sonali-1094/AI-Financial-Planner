import { useState } from "react";
import axios from "../api/axiosConfig";

export default function ExpenseForm({ addExpense }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const expenseAmount = Number(amount);
    if (!expenseAmount || expenseAmount <= 0) {
      return;
    }

    const newExpense = {
      title: title.trim() || category,
      amount: expenseAmount,
      category,
    };

    try {
      const res = await axios.post("/expenses", newExpense);
      addExpense(res.data);
      setTitle("");
      setAmount("");
      setCategory("Food");
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Add Expense</h2>

      <form onSubmit={handleSubmit} className="grid md:grid-cols-4 gap-4">
        <input
          type="text"
          placeholder="Title (optional)"
          className="border rounded-lg p-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          min="1"
          placeholder="Amount"
          className="border rounded-lg p-2"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select className="border rounded-lg p-2" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option>Food</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Emergency</option>
          <option>Utilities</option>
          <option>Health</option>
          <option>Others</option>
        </select>

        <button className="bg-green-500 text-white rounded-lg px-4 py-2">Add Expense</button>
      </form>
    </div>
  );
}
