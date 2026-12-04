// /api/codes
//   POST {payload}   -> {code, key?}  saves a shared graph under a short code (key only for surveys)
//   GET  ?c=KTM-482  -> {payload}     looks a code up
const { redis, cleanCode, newCode, randomKey, body, send, fail, TTL, MAX_PAYLOAD } = require('./_store');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const code = cleanCode(req.query.c);
      if (!code) return send(res, 400, { error: 'That is not a code.' });
      const raw = await redis('GET', 'code:' + code);
      if (!raw) return send(res, 404, { error: 'Code not found.' });
      return send(res, 200, { code, payload: JSON.parse(raw) });
    }

    if (req.method === 'POST') {
      const p = body(req).payload;
      if (!p || typeof p !== 'object' || !Array.isArray(p.rows) || p.rows.length > 8) return send(res, 400, { error: 'Bad graph.' });
      const raw = JSON.stringify(p);
      if (raw.length > MAX_PAYLOAD) return send(res, 413, { error: 'Graph is too big to share.' });
      for (let tries = 0; tries < 8; tries++) {
        const code = newCode();
        const ok = await redis('SET', 'code:' + code, raw, 'NX', 'EX', TTL);
        if (ok !== 'OK') continue; // code already taken, try another
        if (p.k !== 'collect') return send(res, 200, { code });
        const key = randomKey(); // lets only the survey's maker reset its votes
        await redis('SET', 'owner:' + code, key, 'EX', TTL);
        return send(res, 200, { code, key });
      }
      return send(res, 503, { error: 'Could not make a code. Try again.' });
    }

    res.setHeader('Allow', 'GET, POST');
    send(res, 405, { error: 'Method not allowed' });
  } catch (e) { fail(res, e); }
};
