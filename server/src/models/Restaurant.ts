import { Schema, model } from "mongoose";

const restaurantSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    cuisine: { type: String, required: true },
    city: { type: String, required: true },
    address: String,
    description: String,
    rating: { type: Number, default: 4.2, min: 1, max: 5 },
    priceLevel: { type: Number, default: 2, min: 1, max: 3 },
    totalTables: { type: Number, required: true, min: 1 },
    seatsPerTable: { type: Number, default: 4 },
    openTime: { type: String, default: "11:00" },
    closeTime: { type: String, default: "23:00" },
  },
  { timestamps: true }
);

export const Restaurant = model("Restaurant", restaurantSchema);