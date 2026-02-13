import { useEffect, useState } from "react";
import axios from "../api/axiosConfig";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BudgetChart from "../components/BudgetChart";
import ExpenseForecast from "../components/ExpenseForecast";
import FinancialHealthScore from "../components/FinancialHealthScore";
import AIExpenseForecast from "../components/AIExpenseForecast";
import ScenarioPlanner from "../components/ScenarioPlanner";

export default function AnalyticsPage() {
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState(0);
  const [savingGoal, setSavingGoal] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [financeRes, expenseRes] = await Promise.all([axios.get("/finance"), axios.get("/expenses")]);
        setIncome(Number(financeRes.data?.income || 0));
        setSavingGoal(Number(financeRes.data?.savingGoal || 0));
        setExpenses(expenseRes.data || []);
      } catch (err) {
        console.log(err);
      }
    };

    loadData();
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="ml-64 flex-1 p-8">
        <Navbar />

        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <h1 className="text-3xl font-bold">Financial Analytics</h1>
          <p className="text-gray-500">AI-driven insights about your spending behavior</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <BudgetChart expenses={expenses} />
          <ExpenseForecast expenses={expenses} />
        </div>

        <AIExpenseForecast expenses={expenses} />
        <ScenarioPlanner refreshKey={expenses.length} />

        <FinancialHealthScore income={income} expenses={expenses} savingGoal={savingGoal} />
      </div>
    </div>
  );
}
