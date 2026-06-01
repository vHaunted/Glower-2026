import mongoose from "mongoose";

const measurementSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    date: { type: Date, default: Date.now },
    weight: { type: Number, default: null },
    chest: { type: Number, default: null },
    waist: { type: Number, default: null },
    hips: { type: Number, default: null },
    arms: { type: Number, default: null },
    thigh: { type: Number, default: null },
    calf: { type: Number, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const Measurement = mongoose.model("Measurement", measurementSchema);
export default Measurement;