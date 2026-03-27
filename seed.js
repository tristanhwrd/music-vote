require("dotenv").config();
const mongoose = require("mongoose");
const Genre = require("./models/Genre");

const genres = [
  { genre: "Rock",       emoji: "🎸", color: "#e63946", votes: 0 },
  { genre: "Pop",        emoji: "🎤", color: "#f4a261", votes: 0 },
  { genre: "Hip-Hop / Rap", emoji: "🎧", color: "#2a9d8f", votes: 0 },
  { genre: "Country",    emoji: "🤠", color: "#e9c46a", votes: 0 },
  { genre: "Classical",  emoji: "🎻", color: "#a8dadc", votes: 0 },
  { genre: "Metal",      emoji: "🤘", color: "#6d6875", votes: 0 },
  { genre: "Jazz",       emoji: "🎷", color: "#f77f00", votes: 0 },
  { genre: "R&B / Soul", emoji: "🎵", color: "#c77dff", votes: 0 },
  { genre: "Electronic / EDM", emoji: "🎛️", color: "#00b4d8", votes: 0 },
  { genre: "Blues",      emoji: "🎺", color: "#457b9d", votes: 0 },
  { genre: "Reggae",     emoji: "🌿", color: "#40916c", votes: 0 },
  { genre: "Latin",      emoji: "💃", color: "#ff6b6b", votes: 0 },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    // Only insert genres that don't already exist
    for (const g of genres) {
      await Genre.findOneAndUpdate(
        { genre: g.genre },
        { $setOnInsert: g },
        { upsert: true, new: true }
      );
    }

    console.log("✅ Genres seeded successfully");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
