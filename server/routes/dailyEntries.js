import express from "express";
import DailyEntry from "../models/DailyEntry.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
      userId,
      date,
      moodRating,
      moodLabel,
      moodNote,
      cigarettes,
      coffee,
      sleepHours,
      calories,
      waterMl,
      energy,
      focus,
      notes,
    } = req.body;

    if (!userId || !date) {
      return res.status(400).json({ error: "userId and date are required" });
    }

    const saved = await DailyEntry.findOneAndUpdate(
      { userId, date: new Date(date) },
      {
        userId,
        date: new Date(date),
        moodRating,
        moodLabel,
        moodNote,
        cigarettes,
        coffee,
        sleepHours,
        calories,
        waterMl,
        energy,
        focus,
        notes,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to save daily entry" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { userId: req.params.userId };

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const entries = await DailyEntry.find(filter).sort({ date: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to fetch daily entries" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updated = await DailyEntry.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: "Daily entry not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update daily entry" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await DailyEntry.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Daily entry not found" });
    }

    res.json({ message: "Daily entry deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to delete daily entry" });
  }
});

export default router;