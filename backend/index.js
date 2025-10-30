import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import dbConnect from "./utils/dbConnect.js";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import publicRoutes from "./routes/public.route.js"
import adminRoutes from "./routes/admin.route.js"
import Stripe from "stripe";

const app = express();
dotenv.config();

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

dbConnect();

const corsOptions = {
  origin: ["http://localhost:3003", "https://scandify.vercel.app", "https://scandifans.com"],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));

// 🚨 CRITICAL: Webhook route MUST come BEFORE express.json()
// This allows Stripe webhooks to receive raw body data for signature verification
app.use("/api/webhook", express.raw({ type: "application/json" }));

// Regular JSON parsing for all other routes
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ limit: "2mb", extended: true }));

app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).send({
    success: true,
    message: "Server is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);

const PORT = process.env.PORT || 7001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
