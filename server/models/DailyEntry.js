import mongoose from "mongoose";

const dailyEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },

    moodRating: { type: Number, min: 1, max: 5, default: null },
    moodLabel: { type: String, default: "" },
    moodNote: { type: String, default: "" },
    
    // for counter
    cigarettes: { type: Number, default: 0 },
    coffee: { type: Number, default: 0 },

    sleepHours: { type: Number, default: null },
    calories: { type: Number, default: null },
    waterMl: { type: Number, default: null },
    energy: { type: Number, min: 1, max: 10, default: null },
    focus: { type: Number, min: 1, max: 10, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

dailyEntrySchema.index({ userId: 1, date: 1 }, { unique: true });

const DailyEntry = mongoose.model("DailyEntry", dailyEntrySchema);
export default DailyEntry;