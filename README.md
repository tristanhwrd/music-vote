# 🎵 Beat the Vote — Music Genre Voting App

A full-stack voting app where users pick their favorite music genre.
Built with **Node.js**, **Express**, and **MongoDB** (Mongoose).

---

## Project Structure

```
music-vote/
├── public/
│   └── index.html       # Frontend (served statically)
├── models/
│   └── Genre.js         # Mongoose schema
├── server.js            # Express API + static file server
├── seed.js              # Populates MongoDB with default genres
├── package.json
├── .env.example         # Copy to .env and fill in values
└── .gitignore
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## Setup

### 1. Install dependencies
```bash
cd music-vote
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env`:
```
# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/music-votes

# OR MongoDB Atlas
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/music-votes?retryWrites=true&w=majority

PORT=3000
```

### 3. Seed the database (first time only)
```bash
node seed.js
```
This inserts the 12 starter genres into MongoDB. It is safe to re-run — it won't duplicate entries.

### 4. Start the server
```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

Open your browser at **http://localhost:3000**

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/genres` | All genres sorted by votes (desc) |
| POST | `/api/vote/:id` | Increment vote count for a genre |
| GET | `/api/total` | Total votes cast across all genres |

---

## Default Genres

Rock, Pop, Hip-Hop / Rap, Country, Classical, Metal, Jazz, R&B / Soul, Electronic / EDM, Blues, Reggae, Latin

---

## Adding or Editing Genres

Edit the `genres` array in **`seed.js`** and re-run `node seed.js`.
Each genre needs: `genre` (name), `emoji`, `color` (hex), `votes` (start at 0).

To add a genre without re-seeding, insert a document directly in MongoDB Compass or with:
```js
db.genres.insertOne({ genre: "Folk", emoji: "🪕", color: "#a3b18a", votes: 0 })
```

---

## Deployment Tips

- **MongoDB Atlas**: Replace `MONGODB_URI` with your Atlas connection string.
- **Render / Railway / Fly.io**: Add `MONGODB_URI` and `PORT` as environment variables in the dashboard, push your code, done.
- The frontend auto-refreshes vote counts every **15 seconds**.
- Voting is limited to **one vote per browser session** (via `sessionStorage`). For stricter limits, add IP-based or cookie-based rate limiting in `server.js`.
