import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { z } from "zod";
import { Restaurant } from "../models/Restaurant";
import { Slot } from "../models/Slot";
import { requireAuth, requireAdmin } from "../middleware/auth";
import { hourlySlots } from "../utils/slots";

const router = Router();
const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  const { q, city, cuisine } = req.query;
  const filter: any = {};
  if (typeof q === "string" && q) filter.name = { $regex: escapeRegex(q), $options: "i" };
  if (typeof city === "string" && city) filter.city = { $regex: escapeRegex(city), $options: "i" };
  if (typeof cuisine === "string" && cuisine) filter.cuisine = { $regex: escapeRegex(cuisine), $options: "i" };
  res.json(await Restaurant.find(filter).sort({ name: 1 }));
});

router.get("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return res.status(404).json({ message: "Not found" });
  const r = await Restaurant.findById(req.params.id);
  if (!r) return res.status(404).json({ message: "Not found" });
  res.json(r);
});

router.get("/:id/availability", async (req, res) => {
  const { id } = req.params;
  const date = String(req.query.date || "");
  if (!isValidObjectId(id) || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return res.status(400).json({ message: "Invalid request" });
  const r = await Restaurant.findById(id);
  if (!r) return res.status(404).json({ message: "Not found" });

  const taken = await Slot.find({ restaurant: id, date });
  const map = new Map(taken.map((s) => [s.timeSlot, s.booked]));
  res.json(
    hourlySlots(r.openTime, r.closeTime).map((t) => ({
      timeSlot: t,
      tablesLeft: r.totalTables - (map.get(t) || 0),
    }))
  );
});

const createSchema = z.object({
  name: z.string().min(2),
  cuisine: z.string().min(2),
  city: z.string().min(2),
  address: z.string().optional(),
  totalTables: z.number().int().min(1),
  seatsPerTable: z.number().int().min(1).default(4),
  openTime: z.string().regex(/^\d{2}:00$/).default("11:00"),
  closeTime: z.string().regex(/^\d{2}:00$/).default("23:00"),
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  res.status(201).json(await Restaurant.create(parsed.data));
});

export default router;