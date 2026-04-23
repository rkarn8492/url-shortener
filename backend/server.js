const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 5001;

// DB (in-memory)
const urlDB = new Map();
const clickDB = new Map();

// Rate limiter
const rateLimit = new Map();

// Home
app.get('/', (req, res) => {
  res.send('URL Shortener API Running');
});

// Generate code
function generateCode() {
  return crypto.randomBytes(3).toString('base64url');
}

// Rate limiter middleware
function rateLimiter(req, res, next) {
  const ip = req.ip;
  const now = Date.now();
  const window = 60 * 1000;
  const limit = 5;

  if (!rateLimit.has(ip)) {
    rateLimit.set(ip, { count: 1, start: now });
    return next();
  }

  const data = rateLimit.get(ip);

  if (now - data.start < window) {
    if (data.count >= limit) {
      return res.status(429).json({
        error: "Too Many Requests",
        retryAfter: Math.ceil((window - (now - data.start)) / 1000)
      });
    }
    data.count++;
  } else {
    rateLimit.set(ip, { count: 1, start: now });
  }

  next();
}

// Create short URL
app.post('/api/shorten', rateLimiter, (req, res) => {
  const { url } = req.body;

  if (!url) return res.status(400).json({ error: "URL required" });

  let code = generateCode();
  while (urlDB.has(code)) {
    code = generateCode();
  }

  urlDB.set(code, url);
  clickDB.set(code, []);

  res.json({
    shortUrl: `http://localhost:${PORT}/${code}`,
    code
  });
});

// Redirect + track
app.get('/:code', (req, res) => {
  const { code } = req.params;

  if (!urlDB.has(code)) {
    return res.status(404).send("Not found");
  }

  clickDB.get(code).push(Date.now());

  res.redirect(urlDB.get(code));
});

// Analytics
app.get('/api/analytics/:code', (req, res) => {
  const { code } = req.params;

  if (!clickDB.has(code)) {
    return res.status(404).json({ error: "Not found" });
  }

  const clicks = clickDB.get(code);

  const last7 = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last7[d.toISOString().split('T')[0]] = 0;
  }

  clicks.forEach(t => {
    const d = new Date(t).toISOString().split('T')[0];
    if (last7[d] !== undefined) last7[d]++;
  });

  res.json({
    totalClicks: clicks.length,
    clicksByDate: last7
  });
});


//List all URLs
app.get('/api/urls', (req, res) => {
  res.json([...urlDB.keys()]);
});


// Start server
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});