import express from "express";
import Todo from "../models/Todo.js";

const router = express.Router();

router.get("/:userId", async (req, res) => {
  try {
    const { date } = req.query;
    const filter = { userId: req.params.userId };
    if (date) filter.date = date;

    const todos = await Todo.find(filter).sort({ createdAt: -1 });
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to load todos" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { userId, date, text, completed = false } = req.body;

    if (!userId || !date || !text) {
      return res.status(400).json({ error: "userId, date and text are required" });
    }

    const todo = await Todo.create({
      userId,
      date,
      text,
      completed,
    });

    res.status(201).json(todo);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to add todo" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const updated = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update todo" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Todo.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json({ message: "Todo deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to delete todo" });
  }
});

export default router;