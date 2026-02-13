import { useState } from "react";
import axios from "../api/axiosConfig";

export default function AIChatAssistant() {
  const [message, setMessage] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!message.trim()) return;

    try {
      setLoading(true);

      const res = await axios.post("/ai/ask", {
        message,
      });

      setResponse(res.data.reply);
      setMessage("");
    } catch (err) {
      console.log(err);
      setResponse("AI service unavailable. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-3">AI Financial Assistant</h2>

      <div className="flex gap-2">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask: How can I save more?"
          className="border p-2 flex-1 rounded"
        />

        <button onClick={handleAsk} className="bg-blue-600 text-white px-4 rounded">
          {loading ? "Thinking..." : "Ask"}
        </button>
      </div>

      {response && <p className="mt-4 text-gray-700 whitespace-pre-line">{response}</p>}
    </div>
  );
}
