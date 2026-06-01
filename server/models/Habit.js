import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: "circle" },
    color: { type: String, default: "#FAD2DA" },
    category: {
      type: String,
      enum: ["health", "mood", "productivity", "lifestyle", "other"],
      default: "other",
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly", "custom"],
      default: "daily",
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    targetPerDay: { type: Number, default: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Habit = mongoose.model("Habit", habitSchema);
export default Habit;