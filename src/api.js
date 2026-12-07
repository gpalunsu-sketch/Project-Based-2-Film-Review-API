const versions = { v1: require('./routes/v1'), v2: require('./routes/v2') };

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}
async function readBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1e6) throw Object.assign(new Error('Body terlalu besar'), { status: 413 });
  }
  try { return raw ? JSON.parse(raw) : {}; }
  catch { throw Object.assign(new Error('JSON tidak valid'), { status: 400 }); }
}
// Mengembalikan true bila request ditangani (/v1, /v2, /graphql).
async function handleApi(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const [root, ...rest] = url.pathname.split('/').filter(Boolean);
  if (root === 'graphql') {
    try {
      if (req.method !== 'POST') return send(res, 405, { errors: [{ message: 'Gunakan POST' }] }), true;
      const { query, variables } = await readBody(req);
      const { graphql } = require('graphql');
      const result = await graphql({
        schema: require('./graphql/schema'), source: query || '',
        rootValue: require('./graphql/resolvers'), variableValues: variables,
      });
      send(res, 200, result);
    } catch (e) { send(res, e.status || 500, { errors: [{ message: e.message }] }); }
    return true;
  }
  if (!Object.hasOwn(versions, root || '')) return false;
  const v = versions[root];
  try {
    const body = ['POST', 'PUT'].includes(req.method) ? await readBody(req) : {};
    const out = await v.handle(req.method, rest, body || {}, url.searchParams);
    send(res, out.status, out.body, v.headers);
  } catch (e) {
    const status = e.status || 500;
    send(res, status, v.error(status === 500 ? 'Kesalahan server' : e.message, status), v.headers);
  }
  return true;
}
module.exports = { handleApi };
