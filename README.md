# Music Genre Vote

Live music-genre voting: **Express** server, **WebSocket** updates, and **SQLite** locally or **PostgreSQL** on Railway (`DATABASE_URL`).

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000`. Without `DATABASE_URL`, votes are stored in `votes.db` (gitignored).

## Deploy (Railway)

Add a **PostgreSQL** service and connect **`DATABASE_URL`** to the web service. Start command: `npm start`.
