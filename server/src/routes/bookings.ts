import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { Booking } from "../models/Booking";
import { Restaurant } from "../models/Restaurant";
import { Slot } from "../models/Slot";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { hourlySlots } from "../utils/slots";

const router = Router();

const bookingSchema = z.object({
  restaurantId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time"),
  guests: z.number().int().min(1).max(20),
});

// Take tables from a slot in one safe step. Returns false if the slot is full.
async function reserve(restaurantId: string, date: string, timeSlot: string, needed: number, total: number) {
  for (let i = 0; i < 2; i++) {
    try {
      await Slot.findOneAndUpdate(
        { restaurant: restaurantId, date, timeSlot, booked: { $lte: total - needed } },
        { $inc: { booked: needed } },
        { upsert: true }
      );
      return true;
    } catch (e: any) {
      if (e.code !== 11000) throw e;
    }
  }
  return false;
}

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const { restaurantId, date, timeSlot, guests } = parsed.data;

  if (!isValidObjectId(restaurantId)) return res.status(400).json({ message: "Invalid restaurant" });
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });

  if (date < new Date().toISOString().slice(0, 10)) return res.status(400).json({ message: "Date is in the past" });
  if (!hourlySlots(restaurant.openTime, restaurant.closeTime).includes(timeSlot))
    return res.status(400).json({ message: "Invalid time slot" });

  const needed = Math.ceil(guests / restaurant.seatsPerTable);
  if (needed > restaurant.totalTables) return res.status(400).json({ message: "Too many guests" });

  const ok = await reserve(restaurantId, date, timeSlot, needed, restaurant.totalTables);
  if (!ok) return res.status(409).json({ message: "Sorry, this slot is fully booked" });

  try {
    const booking = await Booking.create({ user: req.userId, restaurant: restaurantId, date, timeSlot, guests, tablesUsed: needed });
    res.status(201).json(booking);
  } catch (e) {
    await Slot.updateOne({ restaurant: restaurantId, date, timeSlot }, { $inc: { booked: -needed } });
    throw e;
  }
});

router.get("/mine", requireAuth, async (req: AuthRequest, res) => {
  res.json(
    await Booking.find({ user: req.userId }).populate("restaurant", "name city").sort({ date: -1, timeSlot: -1 })
  );
});

router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: "Booking not found" });
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.userId, status: "confirmed" },
    { status: "cancelled" }
  );
  if (!booking) return res.status(404).json({ message: "Booking not found" });
  await Slot.updateOne(
    { restaurant: booking.restaurant, date: booking.date, timeSlot: booking.timeSlot },
    { $inc: { booked: -booking.tablesUsed } }
  );
  res.json({ message: "Booking cancelled" });
});

export default router;