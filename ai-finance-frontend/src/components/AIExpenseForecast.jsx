import { useEffect, useState } from "react";
import axios from "../api/axiosConfig";
import { expenseForecast } from "../utils/expenseForecast";

export default function AIExpenseForecast({ expenses, refreshKey }) {
  const [predicted, setPredicted] = useState(0);

  useEffect(() => {
    const fetchForecast = async () => {
      try {
        const { data } = await axios.get("/ai/forecast");
        setPredicted(Number(data.projectedNextMonth || 0));
      } catch {
        setPredicted(expenseForecast(expenses));
      }
    };

    fetchForecast();
  }, [expenses, refreshKey]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-2">AI Next Month Expense Forecast</h2>

      <p className="text-2xl font-bold text-blue-600">₹ {predicted}</p>

      <p className="text-gray-500 text-sm mt-2">Based on your recent spending behavior</p>
    </div>
  );
}
