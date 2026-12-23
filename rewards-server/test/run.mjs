// Runs the real server file against an in-memory stand-in for Wix.  node rewards-server/test/run.mjs
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'rewards-'));
const mod = (name, src) => {
  mkdirSync(join(dir, 'node_modules', name), { recursive: true });
  writeFileSync(join(dir, 'node_modules', name, 'package.json'), JSON.stringify({ name, type: 'module', main: 'index.js' }));
  writeFileSync(join(dir, 'node_modules', name, 'index.js'), src);
};
mod('wix-http-functions', 'export const response = r => r;');
mod('wix-secrets-backend', 'export const getSecret = async () => globalThis.W.secret;');
mod('wix-data', `const tick = () => new Promise(r => setTimeout(r, Math.random() * 3));
const col = c => (globalThis.W.db[c] ||= new Map());
const q = (c, f = [], lim = 50) => ({
  eq: (k, v) => q(c, [...f, [k, v]], lim), limit: n => q(c, f, n),
  rows: () => [...col(c).values()].filter(x => f.every(([k, v]) => x[k] === v)),
  async count() { await tick(); return this.rows().length; },
  async find() { await tick(); const all = this.rows(); const at = i => ({ items: all.slice(i, i + lim), hasNext: () => i + lim < all.length, next: async () => at(i + lim) }); return at(0); } });
export default { query: c => q(c),
  async get(c, id) { await tick(); return col(c).get(id) || null; },
  async insert(c, r) { await tick(); if (globalThis.W.failInsert?.(c, r)) throw new Error('down'); if (col(c).has(r._id)) throw new Error('WDE0074'); col(c).set(r._id, { ...r }); return r; },
  async remove(c, id) { await tick(); col(c).delete(id); } };`);
writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
copyFileSync(join(here, '..', 'http-functions.js'), join(dir, 'server.js'));
const srv = await import(pathToFileURL(join(dir, 'server.js')));

const month = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' }).slice(0, 7);
const CODES = { p5: 'TEST5', p10: 'TEST10', p15: 'TEST15', p20: 'TEST20' };
const reset = () => { globalThis.W = { db: {}, secret: JSON.stringify({ salt: 's', codes: { [month]: CODES } }) }; };
const post = async (b, ip = '1.1.1.1') => { const r = await srv.post_sliceRewards({ ip, body: { text: async () => typeof b === 'string' ? b : JSON.stringify(b) } }); return { status: r.status, ...r.body }; };
const pid = n => 'P-' + String(n).padStart(6, 'A');
const A = { email: 'a@x.co', playerId: pid(1), consent: true };
const give = (points, i) => { const m = [...W.db.SliceMembers.values()][0]; W.db.SliceRewards.set('g' + i, { _id: 'g' + i, memberId: m._id, kind: 'play', points }); };
let n = 0; const quiet = console.error;
const test = async (name, f) => { reset(); console.error = () => {}; try { await f(); } finally { console.error = quiet; } n++; console.log('ok  ' + name); };

await test('prize list never leaks codes and odds total 100', () => {
  const g = srv.get_sliceRewards().body; assert(!JSON.stringify(g).includes('TEST'));
  assert.equal(g.prizes.reduce((a, p) => a + p.odds, 0), 100); assert.equal(g.ladder.length, 4);
});
await test('spin gives the code that matches the prize, plus points', async () => {
  const r = await post({ ...A, action: 'spin' }); assert(r.ok && r.token);
  assert.equal(r.code, 'TEST' + r.prize.label.match(/\d+/)[0]); assert.equal(r.points, 5);
});
await test('second spin the same day is refused', async () => {
  const { token } = await post({ ...A, action: 'spin' }); const r = await post({ ...A, token, action: 'spin' });
  assert(r.already && !r.code); assert.equal(r.points, 5);
});
await test('a new email on the same device gets no second spin', async () => {
  await post({ ...A, action: 'spin' }); const r = await post({ ...A, email: 'b@x.co', action: 'spin' }); assert(r.already && !r.code);
});
await test('a cleared browser or faked device cannot reuse the email', async () => {
  await post({ ...A, action: 'spin' });
  for (const token of [undefined, 'guess']) for (const action of ['spin', 'status', 'redeem', 'play']) {
    const r = await post({ ...A, playerId: pid(2), token, action, key: 'r5' }); assert.equal(r.status, 403); assert.equal(r.points, undefined);
  }
});
await test('20 spins at the same moment give one prize', async () => {
  const { token } = await post({ ...A, action: 'spin' }); W.db.SliceRewards = new Map();
  const rs = await Promise.all(Array.from({ length: 20 }, (_, i) => post({ ...A, token, playerId: pid(i), action: 'spin' })));
  assert.equal(rs.filter(r => r.ok).length, 1);
});
await test('first game of the day pays once', async () => {
  const { token } = await post({ ...A, action: 'spin' });
  const rs = await Promise.all(Array.from({ length: 10 }, () => post({ ...A, token, action: 'play', game: 'rush' })));
  assert.equal(rs.filter(r => r.added).length, 1); assert.equal((await post({ ...A, token, action: 'status' })).points, 10);
});
await test('trade-in takes points and gives the right code', async () => {
  const { token } = await post({ ...A, action: 'spin' }); give(100, 1);
  const r = await post({ ...A, token, action: 'redeem', key: 'r10' }); assert.equal(r.code, 'TEST10'); assert.equal(r.points, 5);
  const s = await post({ ...A, token, action: 'redeem', key: 'r5' }); assert.equal(s.status, 400); assert(!s.code);
});
await test('20 trade-ins at the same moment spend points once', async () => {
  const { token } = await post({ ...A, action: 'spin' }); give(50, 1);
  const rs = await Promise.all(Array.from({ length: 20 }, () => post({ ...A, token, action: 'redeem', key: 'r5' })));
  assert.equal(rs.filter(r => r.ok).length, 1); assert.equal((await post({ ...A, token, action: 'status' })).points, 5);
});
await test('balances add up past 1,000 history rows', async () => {
  const { token } = await post({ ...A, action: 'spin' }); for (let i = 0; i < 2100; i++) give(1, i);
  assert.equal((await post({ ...A, token, action: 'status' })).points, 2105);
});
await test('no codes for this month means no spin is used up', async () => {
  const good = W.secret; W.secret = JSON.stringify({ salt: 's', codes: { [month]: { p5: 'TEST5' } } });
  assert.equal((await post({ ...A, action: 'spin' })).status, 503); assert(!W.db.SliceMembers?.size);
  W.secret = good; assert((await post({ ...A, action: 'spin' })).ok);
});
await test('a database failure does not use up the spin', async () => {
  const { token } = await post({ ...A, action: 'spin' }); W.db.SliceRewards = new Map();
  W.failInsert = (c, r) => r.kind === 'spin'; assert.equal((await post({ ...A, token, action: 'spin' })).status, 500);
  W.failInsert = null; assert((await post({ ...A, token, action: 'spin' })).ok);
});
await test('banned device, no consent, bad input', async () => {
  assert.equal((await post({ ...A, consent: false, action: 'spin' })).status, 400);
  for (const b of ['nope', 'null', { ...A, action: 'hack' }, { ...A, email: 'x', action: 'spin' }, { ...A, playerId: 'zz', action: 'spin' }]) assert.equal((await post(b)).status, 400);
  W.db.ArcadeBans = new Map([['x', { _id: 'x', playerId: pid(1) }]]); assert.equal((await post({ ...A, action: 'spin' })).status, 403);
});
await test('mass sign-ups from one connection are capped', async () => {
  let ok = 0; for (let i = 0; i < 30; i++) ok += (await post({ email: i + '@x.co', playerId: pid(i), consent: true, action: 'spin' })).ok ? 1 : 0;
  assert.equal(ok, 25); assert((await post({ ...A, playerId: pid(99), action: 'spin' }, '2.2.2.2')).ok);
});
await test('prize odds hold over 5,000 spins', async () => {
  const c = {}; const N = 5000; await Promise.all(Array.from({ length: N }, async (_, i) => {
    const r = await post({ email: i + '@x.co', playerId: 'P-' + i.toString(36).toUpperCase().padStart(6, '0'), consent: true, action: 'spin' }, 'ip' + i); c[r.code] = (c[r.code] || 0) + 1; }));
  for (const [k, v] of Object.entries({ TEST5: 45, TEST10: 30, TEST15: 18, TEST20: 7 })) assert(Math.abs(c[k] / N * 100 - v) < 3, k + ' ' + c[k]);
});
console.log(`\n${n} tests passed`);
