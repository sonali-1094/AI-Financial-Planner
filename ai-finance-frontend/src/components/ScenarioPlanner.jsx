import { useEffect, useMemo, useState } from "react";
import axios from "../api/axiosConfig";

const CATEGORY_LIST = ["Food", "Travel", "Shopping", "Utilities", "Health", "Others", "Emergency"];

const PRESETS = {
  conservative: {
    extraIncome: 0,
    cuts: { Food: 8, Travel: 5, Shopping: 12, Utilities: 3, Health: 0, Others: 5, Emergency: 0 },
  },
  balanced: {
    extraIncome: 3000,
    cuts: { Food: 12, Travel: 10, Shopping: 20, Utilities: 5, Health: 0, Others: 10, Emergency: 0 },
  },
  aggressive: {
    extraIncome: 7000,
    cuts: { Food: 20, Travel: 20, Shopping: 35, Utilities: 10, Health: 5, Others: 20, Emergency: 0 },
  },
};

function toCurrency(value) {
  return `₹ ${Math.round(Number(value || 0)).toLocaleString("en-IN")}`;
}

function riskBadgeClass(riskLevel) {
  if (riskLevel === "high") {
    return "bg-red-100 text-red-700";
  }
  if (riskLevel === "low") {
    return "bg-green-100 text-green-700";
  }
  return "bg-amber-100 text-amber-700";
}

export default function ScenarioPlanner({ refreshKey }) {
  const [cuts, setCuts] = useState(
    CATEGORY_LIST.reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {})
  );
  const [extraIncome, setExtraIncome] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runScenario = async (nextCuts = cuts, nextExtraIncome = extraIncome) => {
    try {
      setLoading(true);
      const { data } = await axios.post("/ai/scenario", {
        cuts: nextCuts,
        extraIncome: Number(nextExtraIncome || 0),
      });
      setResult(data);
      setError("");
    } catch (scenarioError) {
      console.log(scenarioError);
      setError("Unable to run simulation right now.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runScenario();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const applyPreset = (presetName) => {
    const preset = PRESETS[presetName];
    if (!preset) {
      return;
    }

    const presetCuts = {
      ...CATEGORY_LIST.reduce((acc, category) => {
        acc[category] = 0;
        return acc;
      }, {}),
      ...preset.cuts,
    };

    setCuts(presetCuts);
    setExtraIncome(preset.extraIncome);
    runScenario(presetCuts, preset.extraIncome);
  };

  const topImpacts = useMemo(() => {
    if (!result?.categoryImpacts?.length) {
      return [];
    }

    return result.categoryImpacts.filter((item) => item.freedAmount > 0).slice(0, 4);
  }, [result]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold text-gray-800">What-If Scenario Planner</h2>
        <div className="flex gap-2">
          <button
            onClick={() => applyPreset("conservative")}
            className="px-3 py-1.5 rounded-lg text-sm bg-blue-100 text-blue-700"
          >
            Conservative
          </button>
          <button onClick={() => applyPreset("balanced")} className="px-3 py-1.5 rounded-lg text-sm bg-slate-100">
            Balanced
          </button>
          <button onClick={() => applyPreset("aggressive")} className="px-3 py-1.5 rounded-lg text-sm bg-rose-100">
            Aggressive
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 mb-4">
        Simulate category cuts and side-income before changing your real budget.
      </p>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Extra Monthly Income</label>
          <input
            type="number"
            min="0"
            className="border rounded-lg px-3 py-2 w-full"
            value={extraIncome}
            onChange={(e) => setExtraIncome(Number(e.target.value || 0))}
          />
          <p className="text-xs text-gray-500 mt-1">Example: side hustle, freelance, bonus.</p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {CATEGORY_LIST.map((category) => (
            <div key={category}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">{category}</span>
                <span className="font-medium">{cuts[category]}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={cuts[category]}
                onChange={(e) =>
                  setCuts((prev) => ({
                    ...prev,
                    [category]: Number(e.target.value),
                  }))
                }
                className="w-full"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 mt-5">
        <button onClick={() => runScenario()} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
          {loading ? "Simulating..." : "Run Simulation"}
        </button>
        <button
          onClick={() => applyPreset("conservative")}
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg border"
        >
          Reset
        </button>
      </div>

      {error ? <p className="text-red-600 mt-4">{error}</p> : null}

      {result ? (
        <div className="mt-6">
          <div className="grid md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border">
              <p className="text-xs uppercase tracking-wide text-gray-500">Current Savings</p>
              <p className="text-lg font-bold text-gray-800">{toCurrency(result.baseline?.savings)}</p>
            </div>
            <div className="p-4 rounded-xl bg-green-50 border border-green-100">
              <p className="text-xs uppercase tracking-wide text-gray-500">Simulated Savings</p>
              <p className="text-lg font-bold text-green-700">{toCurrency(result.simulated?.savings)}</p>
            </div>
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
              <p className="text-xs uppercase tracking-wide text-gray-500">Savings Improvement</p>
              <p className="text-lg font-bold text-blue-700">{toCurrency(result.simulated?.savingsDelta)}</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
              <p className="text-xs uppercase tracking-wide text-gray-500">Risk Level</p>
              <span className={`inline-flex mt-1 px-2 py-1 text-sm rounded-full ${riskBadgeClass(result.simulated?.riskLevel)}`}>
                {String(result.simulated?.riskLevel || "medium").toUpperCase()}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div className="p-4 rounded-xl bg-white border">
              <p className="text-sm text-gray-500">Remaining Goal Gap</p>
              <p className="text-xl font-bold text-gray-800">{toCurrency(result.simulated?.goalGap)}</p>
            </div>
            <div className="p-4 rounded-xl bg-white border">
              <p className="text-sm text-gray-500">Total Reduction From Cuts</p>
              <p className="text-xl font-bold text-gray-800">{toCurrency(result.scenario?.totalReduction)}</p>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="font-semibold text-gray-800 mb-2">Top Impact Categories</h3>
            {!topImpacts.length ? (
              <p className="text-sm text-gray-500">Adjust category sliders to see where savings can come from.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-3">
                {topImpacts.map((item) => (
                  <div key={item.category} className="border rounded-lg p-3 bg-gray-50">
                    <p className="font-medium text-gray-800">{item.category}</p>
                    <p className="text-sm text-gray-600">
                      Cut: {item.cutPercent}% | Freed: <span className="font-semibold">{toCurrency(item.freedAmount)}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5">
            <h3 className="font-semibold text-gray-800 mb-2">Action Plan</h3>
            <ul className="space-y-2">
              {(result.actionPlan || []).map((step, index) => (
                <li key={index} className="text-sm text-gray-700 bg-slate-50 border rounded-lg p-3">
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
