// Shared helpers for the Graph Lab API. Files starting with "_" are not endpoints on Vercel.
// Storage: Upstash Redis, added from the Vercel Marketplace. Vercel sets one of these pairs for you.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const TTL = 60 * 60 * 24 * 180;          // codes and votes last 180 days
const MAX_PAYLOAD = 20000;               // characters of graph data per code
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // no I, L or O: easy to read aloud

async function redis(...cmd) {
  if (!URL_ || !TOKEN) { const e = new Error('Storage is not connected'); e.status = 503; throw e; }
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (!r.ok || j.error) { const e = new Error(j.error || 'Storage error'); e.status = 502; throw e; }
  return j.result;
}

// "ktm482", "KTM 482" and "ktm-482" all become "KTM-482"; anything else is null.
function cleanCode(c) {
  const t = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = t.match(/^([A-Z]{3})(\d{3})$/);
  return m && [...m[1]].every(ch => LETTERS.includes(ch)) ? `${m[1]}-${m[2]}` : null;
}

function newCode() {
  const pick = () => LETTERS[Math.floor(Math.random() * LETTERS.length)];
  return pick() + pick() + pick() + '-' + String(Math.floor(100 + Math.random() * 900));
}

function randomKey() {
  return [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}

function send(res, status, data) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(data);
}

function fail(res, e) {
  send(res, e.status || 500, { error: e.status ? e.message : 'Something went wrong' });
}

module.exports = { redis, cleanCode, newCode, randomKey, body, send, fail, TTL, MAX_PAYLOAD };
