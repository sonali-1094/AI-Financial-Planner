import { jsPDF } from "jspdf";

export default function DownloadReport({ income, expenses, savingGoal }) {

  const generatePDF = () => {
    const doc = new jsPDF();

    const totalSpent = expenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0
    );

    const savings = income - totalSpent;

    doc.setFontSize(18);
    doc.text("AI Financial Planner - Monthly Report", 20, 20);

    doc.setFontSize(12);
    doc.text(`Income: ₹ ${income}`, 20, 40);
    doc.text(`Total Expenses: ₹ ${totalSpent}`, 20, 50);
    doc.text(`Savings: ₹ ${savings}`, 20, 60);
    doc.text(`Saving Goal: ₹ ${savingGoal}`, 20, 70);

    doc.save("financial-report.pdf");
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-xl font-semibold mb-3">
        Monthly Financial Report
      </h2>

      <button
        onClick={generatePDF}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Download PDF Report
      </button>
    </div>
  );
}
