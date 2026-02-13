import { useEffect, useState } from "react";
import axios from "../api/axiosConfig";

function badgeClass(value) {
  if (value === "high") return "bg-red-100 text-red-700";
  if (value === "low") return "bg-green-100 text-green-700";
  return "bg-amber-100 text-amber-700";
}

export default function AIInsightsPanel({ refreshKey }) {
  const [cards, setCards] = useState([]);
  const [source, setSource] = useState("-");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        const { data } = await axios.get("/ai/planner");
        setCards(data.adviceCards || []);
        setSource(data.source || "-");
        setError("");
      } catch (fetchError) {
        console.log(fetchError);
        setError("Unable to generate insights right now.");
        setCards([]);
      }
    };

    fetchInsights();
  }, [refreshKey]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">AI Financial Insights</h2>
        <span className="text-xs uppercase tracking-wide text-gray-500">Source: {source}</span>
      </div>

      {error ? <p className="text-red-600">{error}</p> : null}

      {!error && !cards.length ? <p className="text-gray-500">No insights available yet.</p> : null}

      <div className="grid md:grid-cols-2 gap-4">
        {cards.map((card, index) => (
          <div key={`${card.title}-${index}`} className="border rounded-xl p-4 bg-gray-50">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-gray-800">{card.title}</h3>
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${badgeClass(card.priority)}`}>
                  Priority: {card.priority}
                </span>
                <span className={`text-xs px-2 py-1 rounded-full ${badgeClass(card.impact)}`}>
                  Impact: {card.impact}
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-600 mt-3">{card.reason}</p>
            <p className="text-sm mt-2">
              <span className="font-medium text-gray-800">Action: </span>
              <span className="text-gray-700">{card.action}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
