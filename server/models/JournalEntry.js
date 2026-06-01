import mongoose from "mongoose";

const journalEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    moodRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    moodLabel: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

journalEntrySchema.index({ userId: 1, date: 1 });

const JournalEntry = mongoose.model("JournalEntry", journalEntrySchema);
export default JournalEntry;