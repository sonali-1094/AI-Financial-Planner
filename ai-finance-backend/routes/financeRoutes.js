import express from "express";
import Finance from "../models/Finance.js";
import auth from "../middleware/auth.js";

const router = express.Router();

function buildBudgetPlan(income, savingGoal) {
  const plannedSavings = Math.min(savingGoal, income);
  const spendable = Math.max(income - plannedSavings, 0);

  return [
    { category: "Savings", amount: Math.round(plannedSavings) },
    { category: "Food", amount: Math.round(spendable * 0.35) },
    { category: "Travel", amount: Math.round(spendable * 0.15) },
    { category: "Shopping", amount: Math.round(spendable * 0.15) },
    { category: "Emergency", amount: Math.round(spendable * 0.35) },
  ];
}

router.use(auth);

router.post("/", async (req, res) => {
  try {
    const income = Number(req.body.income ?? 0);
    const savingGoal = Number(req.body.savingGoal ?? 0);

    if (income < 0 || savingGoal < 0) {
      return res.status(400).json({ message: "Income and saving goal must be non-negative" });
    }

    const finance = await Finance.findOneAndUpdate(
      { user: req.user.id },
      { user: req.user.id, income, savingGoal },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({
      income: finance.income,
      savingGoal: finance.savingGoal,
      budgetPlan: buildBudgetPlan(finance.income, finance.savingGoal),
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to save finance profile", error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const finance = await Finance.findOne({ user: req.user.id }).sort({ updatedAt: -1 });

    if (!finance) {
      return res.json({ income: 0, savingGoal: 0, budgetPlan: [] });
    }

    return res.json({
      income: finance.income,
      savingGoal: finance.savingGoal,
      budgetPlan: buildBudgetPlan(finance.income, finance.savingGoal),
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch finance profile", error: err.message });
  }
});

export default router;
