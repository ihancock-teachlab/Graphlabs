// /api/votes — live class surveys
//   GET  ?c=KTM-482                 -> {counts}  current votes, one number per choice
//   POST {c, i, d}                  -> {counts}  add (d = 1) or take away (d = -1) a vote for choice i
//   POST {c, reset: true, key}      -> {counts}  set every count back to 0 (survey maker only)
const { redis, cleanCode, body, send, fail, TTL } = require('./_store');

async function survey(code) {
  const raw = code && await redis('GET', 'code:' + code);
  const p = raw ? JSON.parse(raw) : null;
  return p && p.k === 'collect' ? p : null;
}

async function counts(code, n) {
  const flat = (await redis('HGETALL', 'votes:' + code)) || [];
  const out = Array(n).fill(0);
  for (let j = 0; j < flat.length; j += 2) {
    const i = Number(flat[j]);
    if (i >= 0 && i < n) out[i] = Math.max(0, Number(flat[j + 1]) || 0);
  }
  return out;
}

module.exports = async (req, res) => {
  try {
    const b = req.method === 'POST' ? body(req) : {};
    const code = cleanCode(req.method === 'GET' ? req.query.c : b.c);
    const p = await survey(code);
    if (!p) return send(res, 404, { error: 'Survey not found.' });
    const n = p.rows.length;

    if (req.method === 'GET') return send(res, 200, { counts: await counts(code, n) });

    if (req.method === 'POST') {
      if (b.reset) {
        const key = await redis('GET', 'owner:' + code);
        if (!key || b.key !== key) return send(res, 403, { error: 'Only the person who made this survey can reset it.' });
        await redis('DEL', 'votes:' + code);
        return send(res, 200, { counts: Array(n).fill(0) });
      }
      const i = Number(b.i), d = Number(b.d);
      if (!Number.isInteger(i) || i < 0 || i >= n || (d !== 1 && d !== -1)) return send(res, 400, { error: 'Bad vote.' });
      const v = await redis('HINCRBY', 'votes:' + code, String(i), d);
      if (v < 0) await redis('HSET', 'votes:' + code, String(i), 0);
      await redis('EXPIRE', 'votes:' + code, TTL);
      return send(res, 200, { counts: await counts(code, n) });
    }

    res.setHeader('Allow', 'GET, POST');
    send(res, 405, { error: 'Method not allowed' });
  } catch (e) { fail(res, e); }
};
