import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import Expense from "../models/Expense.js";
import Finance from "../models/Finance.js";
import auth from "../middleware/auth.js";

dotenv.config();

const router = express.Router();
const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

function predictNextMonth(expenses) {
  if (!expenses.length) {
    return 0;
  }

  const monthTotals = {};

  for (const expense of expenses) {
    const d = new Date(expense.date || expense.createdAt);
    const monthKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    monthTotals[monthKey] = (monthTotals[monthKey] || 0) + Number(expense.amount);
  }

  const recentMonths = Object.entries(monthTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-3)
    .map(([, total]) => total);

  const avg = recentMonths.reduce((sum, value) => sum + value, 0) / recentMonths.length;
  return Math.round(avg * 1.05);
}

function buildRuleBasedAdviceCards({ income, savingGoal, totalSpent, categoryTotals, projectedNextMonth }) {
  const cards = [];
  const savingsNow = income - totalSpent;

  if (income <= 0) {
    return [
      {
        title: "Add Income Profile",
        reason: "Monthly income is missing, so personalized planning cannot be calculated.",
        action: "Add your monthly income and saving goal in the financial details form.",
        priority: "high",
        impact: "high",
      },
    ];
  }

  const shortfall = Math.max(savingGoal - savingsNow, 0);
  if (shortfall > 0) {
    cards.push({
      title: "Close Savings Gap",
      reason: `You are currently short by ${shortfall.toFixed(0)} against this month's saving target.`,
      action: "Reduce non-essential spending this week and move the saved amount to your savings bucket.",
      priority: "high",
      impact: "high",
    });
  } else {
    cards.push({
      title: "Savings Goal On Track",
      reason: "Current savings are meeting or exceeding your monthly target.",
      action: "Keep current category caps and review next month goals for incremental improvement.",
      priority: "medium",
      impact: "medium",
    });
  }

  const entries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
  if (entries.length > 0) {
    const [topCategory, topAmount] = entries[0];
    cards.push({
      title: `Reduce ${topCategory} Spend`,
      reason: `${topCategory} is your highest spending category (${topAmount.toFixed(0)} this month).`,
      action: `Set a weekly cap for ${topCategory} and track each purchase in this category immediately.`,
      priority: "high",
      impact: "medium",
    });
  }

  if (projectedNextMonth > income * 0.9) {
    cards.push({
      title: "Overspending Risk Next Month",
      reason: "Projected next-month expenses are close to your full monthly income.",
      action: "Pre-allocate fixed limits for Food, Travel, and Shopping before the month starts.",
      priority: "high",
      impact: "high",
    });
  } else {
    cards.push({
      title: "Stable Monthly Trend",
      reason: "Forecast indicates manageable spending relative to income.",
      action: "Automate a recurring transfer to savings at salary credit date.",
      priority: "medium",
      impact: "medium",
    });
  }

  if (cards.length < 3) {
    cards.push({
      title: "Improve Budget Discipline",
      reason: "Consistency in weekly tracking improves savings outcome.",
      action: "Review expense totals every Sunday and adjust next week category caps.",
      priority: "medium",
      impact: "medium",
    });
  }

  return cards.slice(0, 4);
}

function sanitizeAdviceCards(cards) {
  if (!Array.isArray(cards)) {
    return [];
  }

  return cards
    .filter((item) => item && typeof item === "object")
    .map((item) => ({
      title: String(item.title || "Financial Recommendation").trim(),
      reason: String(item.reason || "").trim(),
      action: String(item.action || "").trim(),
      priority: ["high", "medium", "low"].includes(String(item.priority || "").toLowerCase())
        ? String(item.priority).toLowerCase()
        : "medium",
      impact: ["high", "medium", "low"].includes(String(item.impact || "").toLowerCase())
        ? String(item.impact).toLowerCase()
        : "medium",
    }))
    .filter((item) => item.title && item.action)
    .slice(0, 4);
}

function safeParseJsonArray(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return null;
  }

  try {
    const direct = JSON.parse(rawText);
    return Array.isArray(direct) ? direct : null;
  } catch {
    const match = rawText.match(/\[[\s\S]*\]/);
    if (!match) {
      return null;
    }

    try {
      const extracted = JSON.parse(match[0]);
      return Array.isArray(extracted) ? extracted : null;
    } catch {
      return null;
    }
  }
}

const SCENARIO_CATEGORIES = ["Food", "Travel", "Shopping", "Utilities", "Health", "Others", "Emergency"];

function toNonNegativeNumber(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }
  return parsed;
}

function buildScenarioCuts(rawCuts = {}) {
  const cuts = {};

  for (const category of SCENARIO_CATEGORIES) {
    const rawValue = rawCuts?.[category];
    const parsed = Number(rawValue);
    const clamped = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), 80) : 0;
    cuts[category] = clamped;
  }

  return cuts;
}

function evaluateRiskLevel(simulatedIncome, simulatedSpent) {
  if (simulatedIncome <= 0) {
    return "high";
  }

  const ratio = simulatedSpent / simulatedIncome;
  if (ratio > 0.9) {
    return "high";
  }
  if (ratio > 0.75) {
    return "medium";
  }
  return "low";
}

function buildScenarioActionPlan({ totalReduction, extraIncome, topImpactCategory, goalGap, riskLevel }) {
  const steps = [];

  if (topImpactCategory && topImpactCategory.freedAmount > 0) {
    steps.push(
      `Prioritize ${topImpactCategory.category}; this cut alone frees ${Math.round(topImpactCategory.freedAmount)} this month.`
    );
  }

  if (extraIncome > 0) {
    steps.push(`Route the full extra income (${Math.round(extraIncome)}) directly to savings before discretionary spending.`);
  }

  if (goalGap > 0) {
    steps.push(`You still need ${Math.round(goalGap)} to hit the goal; tighten non-essential categories for the next 2 weeks.`);
  } else {
    steps.push("This scenario reaches your savings goal. Lock it in as your default monthly budget.");
  }

  if (riskLevel === "high") {
    steps.push("High risk remains: cap variable categories weekly and review spending every 3 days.");
  } else if (riskLevel === "medium") {
    steps.push("Risk is moderate: use weekly category caps to avoid end-of-month budget drift.");
  } else {
    steps.push("Risk is low: automate savings transfer on salary day to keep consistency.");
  }

  return steps.slice(0, 4);
}

async function getAiAdviceCards({ income, savingGoal, totalSpent, categoryTotals, projectedNextMonth, fallback }) {
  if (!client) {
    return fallback;
  }

  const prompt = `You are a personal finance planner.
Return ONLY valid JSON array (no markdown, no extra text).
Generate 3 to 4 recommendation cards with fields:
- title (max 6 words)
- reason (1 sentence)
- action (1 sentence, concrete)
- priority (high|medium|low)
- impact (high|medium|low)

Use this user profile:
monthly_income=${income}
saving_goal=${savingGoal}
current_total_spend=${totalSpent}
projected_next_month_spend=${projectedNextMonth}
category_totals=${JSON.stringify(categoryTotals)}

Focus on:
1) increasing savings
2) reducing overspending
3) near-term budget actions`;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a strict JSON generator for financial recommendation cards. Output only a JSON array.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    });

    const content = completion.choices?.[0]?.message?.content || "";
    const parsed = safeParseJsonArray(content);
    const cleaned = sanitizeAdviceCards(parsed);

    return cleaned.length ? cleaned : fallback;
  } catch {
    return fallback;
  }
}

async function getAiTextAnswer({ message, income, savingGoal, totalSpent, categoryTotals, projectedNextMonth, fallback }) {
  if (!client) {
    return fallback;
  }

  const prompt = `You are a practical personal finance assistant.
Give concise, actionable guidance in bullet style.

User profile:
- Monthly income: ${income}
- Monthly saving goal: ${savingGoal}
- Current total spending: ${totalSpent}
- Projected next month spending: ${projectedNextMonth}
- Category totals: ${JSON.stringify(categoryTotals)}

User request: ${message}`;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are an intelligent financial planner." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    });

    const content = completion.choices?.[0]?.message?.content;
    return content || fallback;
  } catch {
    return fallback;
  }
}

router.use(auth);

router.get("/planner", async (req, res) => {
  try {
    const [finance, expenses] = await Promise.all([
      Finance.findOne({ user: req.user.id }).sort({ updatedAt: -1 }),
      Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(300),
    ]);

    const income = Number(finance?.income || 0);
    const savingGoal = Number(finance?.savingGoal || 0);
    const totalSpent = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
    const projectedNextMonth = predictNextMonth(expenses);
    const categoryTotals = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount);
      return acc;
    }, {});

    const fallbackCards = buildRuleBasedAdviceCards({
      income,
      savingGoal,
      totalSpent,
      categoryTotals,
      projectedNextMonth,
    });

    const aiCards = await getAiAdviceCards({
      income,
      savingGoal,
      totalSpent,
      categoryTotals,
      projectedNextMonth,
      fallback: fallbackCards,
    });

    return res.json({
      income,
      savingGoal,
      totalSpent,
      currentSavings: income - totalSpent,
      projectedNextMonth,
      overspending: totalSpent > income,
      categoryTotals,
      adviceCards: aiCards,
      source: client ? "llm" : "rule-based",
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to build planner insights", error: err.message });
  }
});

router.post("/ask", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    const [finance, expenses] = await Promise.all([
      Finance.findOne({ user: req.user.id }).sort({ updatedAt: -1 }),
      Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(300),
    ]);

    const income = Number(finance?.income || 0);
    const savingGoal = Number(finance?.savingGoal || 0);
    const totalSpent = expenses.reduce((sum, item) => sum + Number(item.amount), 0);
    const projectedNextMonth = predictNextMonth(expenses);
    const categoryTotals = expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + Number(item.amount);
      return acc;
    }, {});

    const fallbackText = buildRuleBasedAdviceCards({
      income,
      savingGoal,
      totalSpent,
      categoryTotals,
      projectedNextMonth,
    })
      .map((card) => `- ${card.title}: ${card.action}`)
      .join("\n");

    const reply = await getAiTextAnswer({
      message,
      income,
      savingGoal,
      totalSpent,
      categoryTotals,
      projectedNextMonth,
      fallback: fallbackText,
    });

    return res.json({ reply, source: client ? "llm" : "rule-based" });
  } catch (error) {
    return res.status(500).json({ message: "AI request failed", error: error.message });
  }
});

router.get("/forecast", async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(300);
    const projectedNextMonth = predictNextMonth(expenses);
    return res.json({ projectedNextMonth });
  } catch (error) {
    return res.status(500).json({ message: "Forecast failed", error: error.message });
  }
});

router.post("/scenario", async (req, res) => {
  try {
    const [finance, expenses] = await Promise.all([
      Finance.findOne({ user: req.user.id }).sort({ updatedAt: -1 }),
      Expense.find({ user: req.user.id }).sort({ date: -1 }).limit(300),
    ]);

    const income = toNonNegativeNumber(finance?.income);
    const savingGoal = toNonNegativeNumber(finance?.savingGoal);
    const extraIncome = toNonNegativeNumber(req.body?.extraIncome);
    const cuts = buildScenarioCuts(req.body?.cuts);

    const categoryTotals = expenses.reduce((acc, item) => {
      const key = item.category || "Others";
      acc[key] = (acc[key] || 0) + toNonNegativeNumber(item.amount);
      return acc;
    }, {});

    const totalSpent = Object.values(categoryTotals).reduce((sum, value) => sum + toNonNegativeNumber(value), 0);
    const baselineSavings = income - totalSpent;

    const categoryImpacts = SCENARIO_CATEGORIES.map((category) => {
      const currentSpend = toNonNegativeNumber(categoryTotals[category]);
      const cutPercent = cuts[category] || 0;
      const freedAmount = Number(((currentSpend * cutPercent) / 100).toFixed(2));
      const simulatedSpend = Number((currentSpend - freedAmount).toFixed(2));

      return {
        category,
        currentSpend,
        cutPercent,
        freedAmount,
        simulatedSpend,
      };
    }).sort((a, b) => b.freedAmount - a.freedAmount);

    const totalReduction = Number(
      categoryImpacts.reduce((sum, item) => sum + toNonNegativeNumber(item.freedAmount), 0).toFixed(2)
    );

    const simulatedSpent = Number(Math.max(totalSpent - totalReduction, 0).toFixed(2));
    const simulatedIncome = Number((income + extraIncome).toFixed(2));
    const simulatedSavings = Number((simulatedIncome - simulatedSpent).toFixed(2));
    const savingsDelta = Number((simulatedSavings - baselineSavings).toFixed(2));
    const goalGap = Number(Math.max(savingGoal - simulatedSavings, 0).toFixed(2));
    const riskLevel = evaluateRiskLevel(simulatedIncome, simulatedSpent);

    const actionPlan = buildScenarioActionPlan({
      totalReduction,
      extraIncome,
      topImpactCategory: categoryImpacts[0],
      goalGap,
      riskLevel,
    });

    return res.json({
      baseline: {
        income,
        spent: Number(totalSpent.toFixed(2)),
        savings: Number(baselineSavings.toFixed(2)),
        savingGoal,
      },
      simulated: {
        income: simulatedIncome,
        spent: simulatedSpent,
        savings: simulatedSavings,
        savingsDelta,
        goalGap,
        riskLevel,
      },
      scenario: {
        extraIncome,
        cuts,
        totalReduction,
      },
      categoryImpacts,
      actionPlan,
    });
  } catch (error) {
    return res.status(500).json({ message: "Scenario simulation failed", error: error.message });
  }
});

export default router;
