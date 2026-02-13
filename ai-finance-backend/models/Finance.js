import mongoose from "mongoose";

const FinanceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    income: {
      type: Number,
      required: true,
      min: 0,
    },
    savingGoal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Finance", FinanceSchema);
