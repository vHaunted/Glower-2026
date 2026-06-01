import express from "express";
import User from "../models/User.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { name, email, avatar, timezone } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const user = await User.create({ name, email, avatar, timezone });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create user" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to fetch user" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to update user" });
  }
});

export default router;