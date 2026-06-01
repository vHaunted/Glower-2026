import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import mongoose from "mongoose";
import { formatFoodData } from "./utils/formatFood.js";

import userRoutes from "./routes/users.js";
import authRoutes from "./routes/auth.js";
import habitRoutes from "./routes/habits.js";
import dailyEntryRoutes from "./routes/dailyEntries.js";
import todoRoutes from "./routes/todoRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";
import measurementRoutes from "./routes/measurements.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/daily-entries", dailyEntryRoutes);
app.use("/api/todos", todoRoutes);
app.use("/api/journal", journalRoutes);
app.use("/api/measurements", measurementRoutes);

const USDA_BASE = "https://api.nal.usda.gov/fdc/v1";

app.get("/api/food", async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      return res.status(400).json({ error: "Missing query parameter q" });
    }

    const response = await axios.get(`${USDA_BASE}/foods/search`, {
      params: {
        api_key: process.env.USDA_API_KEY,
        query,
        pageSize: 8,
      },
    });

    const foods = response.data.foods || [];

    const formatted = foods.map((food) => ({
      id: food.fdcId,
      name: food.description,
      dataType: food.dataType,
    }));

    res.json(formatted);
  } catch (error) {
    console.error("USDA search error:", error.response?.data || error.message);
    res.status(500).json({ error: "Error fetching search data" });
  }
});

app.get("/api/food/:fdcId", async (req, res) => {
  try {
    const { fdcId } = req.params;

    const response = await axios.get(`${USDA_BASE}/food/${fdcId}`, {
      params: {
        api_key: process.env.USDA_API_KEY,
        format: "full",
      },
    });

    const formatted = formatFoodData(response.data);
    res.json(formatted);
  } catch (error) {
    console.error("USDA detail error:", error.response?.data || error.message);
    res.status(500).json({ error: "Error fetching food details" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});