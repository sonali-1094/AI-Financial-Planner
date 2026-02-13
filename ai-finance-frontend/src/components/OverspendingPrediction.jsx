import { overspendingPredictor } from "../utils/overspendingPredictor";

export default function OverspendingPrediction({ income, expenses }) {

  const status = overspendingPredictor(income, expenses);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-2">
        AI Overspending Prediction
      </h2>

      <p className="text-lg font-bold text-red-500">
        {status}
      </p>
    </div>
  );
}
