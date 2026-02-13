import { useEffect, useState } from "react";
import axios from "../api/axiosConfig";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseList from "../components/ExpenseList";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    const loadExpenses = async () => {
      try {
        const { data } = await axios.get("/expenses");
        setExpenses(data || []);
      } catch (err) {
        console.log(err);
      }
    };

    loadExpenses();
  }, []);

  const addExpense = (expense) => {
    setExpenses((prev) => [expense, ...prev]);
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="ml-64 flex-1 p-8">
        <Navbar />

        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <h1 className="text-3xl font-bold">Expenses Management</h1>
        </div>

        <ExpenseForm addExpense={addExpense} />
        <ExpenseList expenses={expenses} />
      </div>
    </div>
  );
}
