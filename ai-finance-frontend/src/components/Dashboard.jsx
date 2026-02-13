import { useCallback, useEffect, useState } from "react";
import axios from "../api/axiosConfig";
import OverspendingPrediction from "./OverspendingPrediction";
import GoalProgress from "./GoalProgress";
import DownloadReport from "./DownloadReport";
import AIInsightsPanel from "./AIInsightsPanel";
import IncomeForm from "./IncomeForm";
import BudgetCards from "./BudgetCards";
import BudgetChart from "./BudgetChart";
import ExpenseForm from "./ExpenseForm";
import ExpenseList from "./ExpenseList";
import BudgetPlanCards from "./BudgetPlanCards";
import OverspendingAlert from "./OverspendingAlert";
import FinancialHealthScore from "./FinancialHealthScore";
import ExpenseForecast from "./ExpenseForecast";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import AIExpenseForecast from "./AIExpenseForecast";
import AISavingSuggestions from "./AISavingSuggestions";
import AIChatAssistant from "./AIChatAssistant";
import ScenarioPlanner from "./ScenarioPlanner";

export default function Dashboard() {
  const [income, setIncome] = useState(0);
  const [savingGoal, setSavingGoal] = useState(0);
  const [expenses, setExpenses] = useState([]);
  const [budgetPlan, setBudgetPlan] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [financeRes, expenseRes] = await Promise.all([axios.get("/finance"), axios.get("/expenses")]);

      if (financeRes.data) {
        setIncome(Number(financeRes.data.income || 0));
        setSavingGoal(Number(financeRes.data.savingGoal || 0));
        setBudgetPlan(financeRes.data.budgetPlan || []);
      }

      setExpenses(expenseRes.data || []);
    } catch (err) {
      console.log(err);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData, refreshKey]);

  const addExpense = (expense) => {
    setExpenses((prev) => [expense, ...prev]);
    setRefreshKey((prev) => prev + 1);
  };

  const handleFinanceSaved = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="flex bg-gradient-to-br from-gray-100 to-gray-200 min-h-screen">
      <Sidebar />

      <div className="ml-64 flex-1 p-8">
        <Navbar />

        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h1 className="text-4xl font-bold text-gray-800">AI Financial Planner</h1>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <IncomeForm
              setIncome={setIncome}
              setSavingGoal={setSavingGoal}
              setBudgetPlan={setBudgetPlan}
              onSaved={handleFinanceSaved}
            />
            <ExpenseForm addExpense={addExpense} />
          </div>

          <BudgetPlanCards budgetPlan={budgetPlan} />
          <OverspendingAlert expenses={expenses} budgetPlan={budgetPlan} />

          <BudgetCards income={income} expenses={expenses} savingGoal={savingGoal} />
          <AIInsightsPanel refreshKey={refreshKey} />
          <ScenarioPlanner refreshKey={refreshKey} />
          <OverspendingPrediction income={income} expenses={expenses} />
          <AIExpenseForecast expenses={expenses} refreshKey={refreshKey} />
          <AISavingSuggestions expenses={expenses} />

          <GoalProgress income={income} expenses={expenses} savingGoal={savingGoal} />

          <div className="grid md:grid-cols-2 gap-6">
            <BudgetChart expenses={expenses} />
            <ExpenseForecast expenses={expenses} />
          </div>

          <FinancialHealthScore income={income} expenses={expenses} savingGoal={savingGoal} />

          <ExpenseList expenses={expenses} />

          <DownloadReport income={income} expenses={expenses} savingGoal={savingGoal} />
          <AIChatAssistant />
        </div>
      </div>
    </div>
  );
}
