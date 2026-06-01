import express from "express";
import JournalEntry from "../models/JournalEntry.js";

const router = express.Router();

router.get("/:userId", async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { userId: req.params.userId };
    if (date) filter.date = date;

    const entries = await JournalEntry.find(filter).sort({ createdAt: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to load journal entries" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { userId, date, title = "", content, moodRating = null, moodLabel = "" } = req.body;

    if (!userId || !date || !content) {
      return res.status(400).json({ error: "userId, date and content are required" });
    }

    const entry = await JournalEntry.create({
      userId,
      date,
      title,
      content,
      moodRating,
      moodLabel,
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create journal entry" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updated = await JournalEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: "Journal entry not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update journal entry" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await JournalEntry.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Journal entry not found" });
    }

    res.json({ message: "Journal entry deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to delete journal entry" });
  }
});

export default router;