import express from "express";
import Habit from "../models/Habit.js";
import HabitCompletion from "../models/HabitCompletion.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const {
      userId,
      name,
      icon,
      color,
      category,
      frequency,
      startDate,
      targetPerDay,
      isActive,
    } = req.body;

    if (!userId || !name?.trim()) {
      return res.status(400).json({ error: "userId and name are required" });
    }

    const habit = await Habit.create({
      userId,
      name,
      icon,
      color,
      category,
      frequency,
      startDate,
      targetPerDay,
      isActive,
    });

    res.status(201).json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create habit" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.params.userId }).sort({
      createdAt: -1,
    });

    res.json(habits);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to fetch habits" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const habit = await Habit.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.json(habit);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update habit" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const habit = await Habit.findByIdAndDelete(req.params.id);

    if (!habit) {
      return res.status(404).json({ error: "Habit not found" });
    }

    await HabitCompletion.deleteMany({ habitId: req.params.id });

    res.json({ message: "Habit deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to delete habit" });
  }
});

router.post("/:habitId/complete", async (req, res) => {
  try {
    const { userId, date, completed = true, value = 1, notes = "" } = req.body;

    if (!userId || !date) {
      return res.status(400).json({ error: "userId and date are required" });
    }

    const entry = await HabitCompletion.findOneAndUpdate(
      {
        userId,
        habitId: req.params.habitId,
        date: new Date(date),
      },
      {
        userId,
        habitId: req.params.habitId,
        date: new Date(date),
        completed,
        value,
        notes,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    res.status(201).json(entry);
  } catch (error) {
    res
      .status(500)
      .json({ error: error.message || "Failed to complete habit" });
  }
});

router.get("/:userId/completions", async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { userId: req.params.userId };

    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const completions = await HabitCompletion.find(filter).sort({ date: -1 });
    res.json(completions);
  } catch (error) {
    res
      .status(500)
      .json({ error: error.message || "Failed to fetch completions" });
  }
});

export default router;