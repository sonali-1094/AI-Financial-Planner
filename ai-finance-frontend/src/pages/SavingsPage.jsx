import { useEffect, useState } from "react";
import axios from "../api/axiosConfig";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import BudgetPlanCards from "../components/BudgetPlanCards";

export default function SavingsPage() {
  const [budgetPlan, setBudgetPlan] = useState([]);

  useEffect(() => {
    const loadPlan = async () => {
      try {
        const { data } = await axios.get("/finance");
        setBudgetPlan(data.budgetPlan || []);
      } catch (err) {
        console.log(err);
      }
    };

    loadPlan();
  }, []);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="ml-64 flex-1 p-8">
        <Navbar />

        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <h1 className="text-3xl font-bold">Savings Plan</h1>
          <p className="text-gray-500">AI-recommended saving allocations for your financial goals</p>
        </div>

        <BudgetPlanCards budgetPlan={budgetPlan} />
      </div>
    </div>
  );
}
