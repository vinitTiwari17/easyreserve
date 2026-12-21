import { Schema, model } from "mongoose";

const slotSchema = new Schema({
  restaurant: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  booked: { type: Number, default: 0 },
});

slotSchema.index({ restaurant: 1, date: 1, timeSlot: 1 }, { unique: true });

export const Slot = model("Slot", slotSchema);