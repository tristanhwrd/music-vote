require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const Genre = require("./models/Genre");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── MongoDB Connection ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// ── API Routes ────────────────────────────────────────────────────────────────

// GET /api/genres — fetch all genres with vote counts, sorted by votes desc
app.get("/api/genres", async (req, res) => {
  try {
    const genres = await Genre.find().sort({ votes: -1 });
    res.json(genres);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch genres" });
  }
});

// POST /api/vote/:id — cast a vote for a genre
app.post("/api/vote/:id", async (req, res) => {
  try {
    const genre = await Genre.findByIdAndUpdate(
      req.params.id,
      { $inc: { votes: 1 } },
      { new: true }
    );
    if (!genre) return res.status(404).json({ error: "Genre not found" });
    res.json(genre);
  } catch (err) {
    res.status(500).json({ error: "Failed to cast vote" });
  }
});

// GET /api/total — total votes cast
app.get("/api/total", async (req, res) => {
  try {
    const result = await Genre.aggregate([
      { $group: { _id: null, total: { $sum: "$votes" } } },
    ]);
    res.json({ total: result[0]?.total || 0 });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch total" });
  }
});

// Fallback — serve the frontend
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🎵 Server running at http://localhost:${PORT}`);
});
