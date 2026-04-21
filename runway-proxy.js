// Runway ML Proxy Function для Netlify
const RUNWAY_API_KEY = process.env.RUNWAY_API_KEY || 'key_a26f773c80ffee5b0f6ce250225d6904cef3273197887a7e28ce85ae2c48536bb70de392390e98159c2e86c162dcec279e5c391138a0ad7f61e499aedf98ed13';
const RUNWAY_BASE    = 'https://api.dev.runwayml.com/v1';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Content-Type': 'application/json',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: CORS_HEADERS, body: '' };
  }
  try {
    const { path, method = 'GET', body } = JSON.parse(event.body || '{}');
    if (!path) {
      return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: 'Отсутствует параметр path' }) };
    }
    const fetchOptions = {
      method,
      headers: {
        'Authorization':    'Bearer ' + RUNWAY_API_KEY,
        'Content-Type':     'application/json',
        'X-Runway-Version': '2024-11-06',
      },
    };
    if (body && method !== 'GET') fetchOptions.body = JSON.stringify(body);
    const response = await fetch(`${RUNWAY_BASE}${path}`, fetchOptions);
    const data     = await response.json();
    return { statusCode: response.status, headers: CORS_HEADERS, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};
