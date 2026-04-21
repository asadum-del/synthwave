const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const app = express();

app.use(express.json({limit: '50mb'}));
app.use(express.static('.'));

const RUNWAY_API_KEY = process.env.RUNWAY_API_KEY || 'key_a26f773c80ffee5b0f6ce250225d6904cef3273197887a7e28ce85ae2c48536bb70de392390e98159c2e86c162dcec279e5c391138a0ad7f61e499aedf98ed13';
const RUNWAY_BASE = 'https://api.dev.runwayml.com/v1';

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Proxy endpoint
app.post('/runway-proxy', async (req, res) => {
  try {
    const { path: apiPath, method = 'GET', body } = req.body;
    if (!apiPath) return res.status(400).json({ error: 'Отсутствует параметр path' });

    const options = {
      method,
      headers: {
        'Authorization': 'Bearer ' + RUNWAY_API_KEY,
        'Content-Type': 'application/json',
        'X-Runway-Version': '2024-11-06',
      },
    };
    if (body && method !== 'GET') options.body = JSON.stringify(body);

    const response = await fetch(RUNWAY_BASE + apiPath, options);
    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve index.html
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server running on port ' + PORT));
