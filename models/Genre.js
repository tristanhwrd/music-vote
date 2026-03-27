const mongoose = require("mongoose");

const genreSchema = new mongoose.Schema({
  genre: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  votes: {
    type: Number,
    default: 0,
    min: 0,
  },
  emoji: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("Genre", genreSchema);
