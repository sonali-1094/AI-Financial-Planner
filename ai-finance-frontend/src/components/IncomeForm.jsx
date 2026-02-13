import { useState } from "react";
import axios from "../api/axiosConfig";

export default function IncomeForm({ setIncome, setSavingGoal, setBudgetPlan, onSaved }) {
  const [incomeInput, setIncomeInput] = useState("");
  const [goalInput, setGoalInput] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const incomeVal = Number(incomeInput);
    const goalVal = Number(goalInput);

    if (incomeVal < 0 || goalVal < 0) {
      return;
    }

    try {
      const { data } = await axios.post("/finance", {
        income: incomeVal,
        savingGoal: goalVal,
      });

      setIncome(Number(data.income || 0));
      setSavingGoal(Number(data.savingGoal || 0));
      setBudgetPlan(data.budgetPlan || []);
      if (onSaved) onSaved();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md mb-6">
      <h2 className="text-xl font-semibold mb-4">Enter Financial Details</h2>

      <input
        type="number"
        min="0"
        placeholder="Monthly Income"
        className="border p-2 w-full mb-3"
        value={incomeInput}
        onChange={(e) => setIncomeInput(e.target.value)}
      />

      <input
        type="number"
        min="0"
        placeholder="Saving Goal"
        className="border p-2 w-full mb-3"
        value={goalInput}
        onChange={(e) => setGoalInput(e.target.value)}
      />

      <button className="bg-blue-500 text-white px-4 py-2 rounded w-full">Generate Budget Plan</button>
    </form>
  );
}
