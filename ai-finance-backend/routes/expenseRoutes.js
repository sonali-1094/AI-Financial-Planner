import express from "express";
import Expense from "../models/Expense.js";
import auth from "../middleware/auth.js";

const router = express.Router();

router.use(auth);

router.post("/", async (req, res) => {
  try {
    const amount = Number(req.body.amount ?? 0);
    const category = String(req.body.category || "Others").trim();
    const title = String(req.body.title || category || "Expense").trim();
    const date = req.body.date ? new Date(req.body.date) : new Date();

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const expense = await Expense.create({
      user: req.user.id,
      title,
      amount,
      category,
      date,
    });

    return res.status(201).json(expense);
  } catch (err) {
    return res.status(500).json({ message: "Failed to add expense", error: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1, createdAt: -1 });
    return res.json(expenses);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch expenses", error: err.message });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: 1 });

    const categoryTotals = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount);
      return acc;
    }, {});

    const totalSpent = expenses.reduce((sum, item) => sum + Number(item.amount), 0);

    return res.json({
      totalSpent,
      count: expenses.length,
      categoryTotals,
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch expense summary", error: err.message });
  }
});

export default router;
