import express from "express";
import Measurement from "../models/Measurement.js";
import requireAuth from "../middleware/requireAuth.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const measurements = await Measurement.find({ userId: req.user.userId }).sort({ date: 1 });
    res.json(measurements);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to fetch measurements" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const payload = {
      userId: req.user.userId,
      date: req.body.date ? new Date(req.body.date) : new Date(),
      weight: req.body.weight ?? null,
      chest: req.body.chest ?? null,
      waist: req.body.waist ?? null,
      hips: req.body.hips ?? null,
      arms: req.body.arms ?? null,
      thigh: req.body.thigh ?? null,
      calf: req.body.calf ?? null,
      notes: req.body.notes || "",
    };

    const measurement = await Measurement.create(payload);
    res.status(201).json(measurement);
  } catch (error) {
    res.status(500).json({ error: error.message || "Failed to create measurement" });
  }
});

export default router;