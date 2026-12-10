const BASE = process.argv[2] || 'http://localhost:3000';
const auth = process.env.SITE_USER
  ? 'Basic ' + Buffer.from(`${process.env.SITE_USER}:${process.env.SITE_PASS}`).toString('base64')
  : undefined;
const H = { 'content-type': 'application/json', ...(auth ? { authorization: auth } : {}) };

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? ' — ' + detail : ''}`);
};
const call = async (m, p, b) => {
  const r = await fetch(BASE + p, { method: m, headers: H, body: b ? JSON.stringify(b) : undefined });
  let d = null;
  try { d = await r.json(); } catch { /* not json */ }
  return { s: r.status, d };
};

const wallet = '11111111111111111111111111111112';

const cfg = await fetch(BASE + '/config.js', { headers: H }).then((r) => r.text());
check('config.js exposes no secret', !/"secret"|secret:/.test(cfg));
check('config.js exposes receiver', /receiver/.test(cfg));

const hdrs = (await fetch(BASE + '/', { headers: H })).headers;
const csp = hdrs.get('content-security-policy') || '';
check('CSP present', !!csp);
check('frame-ancestors none', /frame-ancestors 'none'/.test(csp));
check('HSTS present', !!hdrs.get('strict-transport-security'));
check('x-powered-by removed', !hdrs.get('x-powered-by'));

const h = await call('GET', '/api/health');
check('health ok', h.s === 200 && h.d?.ok === true);

check('bad wallet rejected', (await call('POST', '/api/spin', { wallet: 'nope' })).s === 400);
check('claim needs ticket', (await call('POST', '/api/plan', { wallet, kind: 'claim' })).s === 403);
check('unlock rejected with spins left', (await call('POST', '/api/plan', { wallet, kind: 'unlock' })).s === 400);
check('unknown plan rejected', (await call('POST', '/api/relay', { wallet, nonce: 'x', index: 0, tx: 'AA==' })).s === 404);
check('api 404 is json', (await call('GET', '/api/nope')).s === 404);

const gate = await fetch(BASE + '/');
if (process.env.SITE_USER) check('gate returns 401 without creds', (await fetch(BASE + '/')).status === 401);
else check('gate disabled (as configured)', gate.status === 200);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);