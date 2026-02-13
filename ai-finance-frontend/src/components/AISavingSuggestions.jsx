import { savingSuggestions } from "../utils/savingSuggestions";

export default function AISavingSuggestions({ expenses }) {

  const tips = savingSuggestions(expenses);

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-3">
        AI Saving Suggestions
      </h2>

      <ul className="list-disc pl-5 text-gray-700">
        {tips.map((tip, index) => (
          <li key={index}>{tip}</li>
        ))}
      </ul>
    </div>
  );
}
