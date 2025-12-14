// server.js
import express from "express";
import cookieParser from "cookie-parser";
import pool from "./db.js";
import { registerUser, loginUser, verifyEmail } from "./auth.js";
import { requireAuth } from "./middleware.js";
import { startCron } from "./cron.js";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(cors());
app.use(express.static(path.join(__dirname, "../public")));


// --- REGISTER ---
app.post("/api/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    await registerUser(email, password);
    res.json({ success: true, message: "Check your email for verification link." });
  } catch (e) {
    console.error(e);
    res.status(400).json({ error: "Registration failed." });
  }
});

// --- LOGIN ---
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const token = await loginUser(email, password);

    if (!token) return res.status(401).json({ error: "Invalid credentials" });

    res.cookie("auth_token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Login failed." });
  }
});

// --- EMAIL VERIFICATION ---
app.get("/api/verify", async (req, res) => {
  const token = req.query.token;

  const ok = await verifyEmail(token);
  if (!ok) return res.status(400).send("Invalid or expired token");

  res.redirect("/login.html?verified=1");
});

// --- DASHBOARD PROTECTED ---
app.get("/dashboard", requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "../public/dashboard.html"));
});


startCron();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
