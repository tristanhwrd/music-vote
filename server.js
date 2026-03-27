const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const DB_PATH = path.join(__dirname, 'votes.db');
const usePg = Boolean(process.env.DATABASE_URL);

let pgPool;
let sqlDb;

async function initDb() {
  if (usePg) {
    const { Pool } = require('pg');
    const url = process.env.DATABASE_URL;
    const isLocal = /localhost|127\.0\.0\.1/.test(url);
    pgPool = new Pool({
      connectionString: url,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS votes (
        id SERIAL PRIMARY KEY,
        genre TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    return;
  }

  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    sqlDb = new SQL.Database(fileBuffer);
  } else {
    sqlDb = new SQL.Database();
  }
  sqlDb.run(`
    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      genre TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
  saveSqlite();
}

function saveSqlite() {
  if (!sqlDb) return;
  const data = sqlDb.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function getVoteCounts() {
  if (usePg) {
    const { rows: countRows } = await pgPool.query(
      'SELECT genre, COUNT(*)::int AS count FROM votes GROUP BY genre'
    );
    const { rows: totalRows } = await pgPool.query(
      'SELECT COUNT(*)::int AS total FROM votes'
    );
    const total = totalRows[0]?.total ?? 0;
    const counts = {};
    countRows.forEach((r) => {
      counts[r.genre] = r.count;
    });
    return { counts, total };
  }

  const rows = sqlDb.exec('SELECT genre, COUNT(*) as count FROM votes GROUP BY genre');
  const totalResult = sqlDb.exec('SELECT COUNT(*) as total FROM votes');
  const total = totalResult[0]?.values[0][0] || 0;
  const counts = {};
  if (rows[0]) {
    rows[0].values.forEach(([genre, count]) => {
      counts[genre] = count;
    });
  }
  return { counts, total };
}

async function insertVote(genre) {
  if (usePg) {
    await pgPool.query('INSERT INTO votes (genre) VALUES ($1)', [genre]);
    return;
  }
  sqlDb.run('INSERT INTO votes (genre) VALUES (?)', [genre]);
  saveSqlite();
}

function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/votes', async (req, res) => {
  try {
    res.json(await getVoteCounts());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/vote', async (req, res) => {
  const { genre } = req.body;
  const validGenres = [
    'Rock', 'Pop', 'Rap', 'Country', 'Classical', 'Metal', 'Jazz', 'R&B',
    'Electronic', 'Folk', 'Reggae', 'Blues',
  ];

  if (!validGenres.includes(genre)) {
    return res.status(400).json({ error: 'Invalid genre' });
  }

  try {
    await insertVote(genre);
    const data = await getVoteCounts();
    broadcast({ type: 'update', ...data });
    res.json({ success: true, ...data });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server error' });
  }
});

wss.on('connection', (ws) => {
  getVoteCounts()
    .then((data) => {
      ws.send(JSON.stringify({ type: 'init', ...data }));
    })
    .catch((err) => console.error(err));
});

const PORT = process.env.PORT || 3000;
initDb()
  .then(() => {
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server listening on port ${PORT} (${usePg ? 'PostgreSQL' : 'SQLite'})`);
    });
  })
  .catch((err) => {
    console.error('Failed to start:', err);
    process.exit(1);
  });
