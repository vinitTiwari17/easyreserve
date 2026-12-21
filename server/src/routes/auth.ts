import { Router } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { registerSchema, loginSchema } from "../validators/auth";
import { signToken, setAuthCookie } from "../utils/token";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();

router.post("/register", async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0].message });
  const { name, email, password } = parsed.data;

  if (await User.findOne({ email })) return res.status(409).json({ message: "Email already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed });
  setAuthCookie(res, signToken(user.id));
  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.post("/login", async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid input" });
  const { email, password } = parsed.data;

  const user = await User.findOne({ email }).select("+password");
  const ok = user && (await bcrypt.compare(password, user.password));
  if (!user || !ok) return res.status(401).json({ message: "Wrong email or password" });

  setAuthCookie(res, signToken(user.id));
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.json({ message: "Logged out" });
});

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: "User not found" });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

export default router;