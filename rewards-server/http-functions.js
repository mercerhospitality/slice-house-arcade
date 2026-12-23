// ============================================================
// Slice Rewards server  (goes in Wix at backend/http-functions.js)
// Called by Spin and Win, Scratch the Lid and the arcade at
//   https://www.slice.house/_functions/sliceRewards
//
// No npm packages to install. It needs one secret in Wix Secrets Manager
// named SLICE_REWARDS (see README.md in this folder). Promo codes live only
// in that secret, never in this file, because this repository is public.
// ============================================================
import { response } from 'wix-http-functions';
import wixData from 'wix-data';
import { getSecret } from 'wix-secrets-backend';
import crypto from 'crypto';

// ---------- EDIT HERE: prizes, points and rewards ----------
// The wheel draws these in order. Weights add up to 100. "code" picks the promo code.
const PRIZES = [
  { key: 'p5a', code: 'p5', label: '5% off your order', wheel: '5% off', weight: 15 },
  { key: 'p10a', code: 'p10', label: '10% off your order', wheel: '10% off', weight: 15 },
  { key: 'p5b', code: 'p5', label: '5% off your order', wheel: '5% off', weight: 15 },
  { key: 'p15a', code: 'p15', label: '15% off your order', wheel: '15% off', weight: 9 },
  { key: 'p5c', code: 'p5', label: '5% off your order', wheel: '5% off', weight: 15 },
  { key: 'p10b', code: 'p10', label: '10% off your order', wheel: '10% off', weight: 15 },
  { key: 'p20', code: 'p20', label: '20% off your order', wheel: '20% off', weight: 7 },
  { key: 'p15b', code: 'p15', label: '15% off your order', wheel: '15% off', weight: 9 }
];
const LADDER = [
  { key: 'r5', code: 'p5', label: '5% off your order', cost: 50 },
  { key: 'r10', code: 'p10', label: '10% off your order', cost: 100 },
  { key: 'r15', code: 'p15', label: '15% off your order', cost: 150 },
  { key: 'r20', code: 'p20', label: '20% off your order', cost: 200 }
];
const SPIN_POINTS = 5;        // for the daily spin or scratch card
const PLAY_POINTS = 5;        // for the first game of the day
const CODE_DAYS = 14;         // how long a won code is good for
const SIGNUPS_PER_IP = 25;    // new members a day from one connection (store Wi-Fi is shared)
const TZ = 'America/Chicago';
const RULES = [
  'One free spin or scratch card per person, per day. It resets at midnight Central.',
  'Show your code at any Slice House counter with your order. One discount per visit. Good for ' + CODE_DAYS + ' days.',
  'Earn ' + PLAY_POINTS + ' points for your first game of the day and ' + SPIN_POINTS + ' for your daily spin or card.',
  'Points have no cash value. No purchase needed to play. Slice House can change or end this at any time.'
];
// -----------------------------------------------------------

const TIERS = ['p5', 'p10', 'p15', 'p20'];
const DB = { suppressAuth: true };
const READ = { suppressAuth: true, consistentRead: true };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const send = (status, body) => response({
  status,
  headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' },
  body
});
const fail = (status, error, extra) => send(status, { ok: false, error, ...extra });
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });

async function settings() {
  const s = JSON.parse(await getSecret('SLICE_REWARDS'));
  if (!s.salt || !s.codes) throw new Error('SLICE_REWARDS needs salt and codes');
  return s;
}
// This month's four codes, or null if any is missing. No codes means no prizes.
function monthCodes(s, day) {
  const c = s.codes[day.slice(0, 7)];
  return c && TIERS.every(t => c[t]) ? c : null;
}
function pickPrize() {
  const total = PRIZES.reduce((a, p) => a + p.weight, 0);
  let r = crypto.randomBytes(4).readUInt32BE(0) / 4294967296 * total;
  for (const p of PRIZES) { r -= p.weight; if (r < 0) return p; }
  return PRIZES[PRIZES.length - 1];
}
// Every award and trade-in is a row with a fixed ID, and Wix refuses a second row with
// the same ID. That is what stops double spins and double trade-ins sent at the same moment.
async function addRow(collection, row) {
  try { await wixData.insert(collection, row, DB); return true; } catch (e) {
    if (await wixData.get(collection, row._id, READ).catch(() => null)) return false;
    throw e;
  }
}
async function ledger(memberId) {
  let page = await wixData.query('SliceRewards').eq('memberId', memberId).limit(1000).find(READ);
  let rows = page.items;
  while (page.hasNext()) { page = await page.next(); rows = rows.concat(page.items); }
  return { points: rows.reduce((a, r) => a + (r.points || 0), 0), trades: rows.filter(r => r.kind === 'trade').length };
}

// GET: prize list, odds, rules and point costs. Never includes codes.
export function get_sliceRewards() {
  return send(200, {
    ok: true, rules: RULES, spinPoints: SPIN_POINTS, playPoints: PLAY_POINTS,
    prizes: PRIZES.map(p => ({ key: p.key, label: p.label, wheel: p.wheel, where: 'store', odds: p.weight })),
    ladder: LADDER.map(l => ({ key: l.key, label: l.label, cost: l.cost }))
  });
}

// POST { action: 'spin' | 'play' | 'status' | 'redeem', email, token, playerId, consent, game, key }
export async function post_sliceRewards(request) {
  try { return await handle(request); } catch (e) {
    console.error('sliceRewards', e);
    return fail(500, 'Slice Rewards is taking a break. Try again in a bit.');
  }
}

async function handle(request) {
  let b;
  try { b = JSON.parse(await request.body.text()); } catch (e) { return fail(400, 'Bad request.'); }
  if (!b || typeof b !== 'object') return fail(400, 'Bad request.');
  const email = String(b.email || '').trim().toLowerCase();
  const playerId = String(b.playerId || '').toUpperCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail(400, 'That email does not look right.');
  if (!/^P-[A-Z0-9]{6}$/.test(playerId)) return fail(400, 'Bad request.');
  if (!['spin', 'play', 'status', 'redeem'].includes(b.action)) return fail(400, 'Bad request.');

  const ban = await wixData.query('ArcadeBans').eq('playerId', playerId).limit(1).find(READ);
  if (ban.items.length) return fail(403, 'Slice Rewards is turned off for this device.');

  const cfg = await settings();
  const day = today();
  const memberId = 'm-' + sha(cfg.salt + '|' + email).slice(0, 32);
  const member = await wixData.get('SliceMembers', memberId, READ).catch(() => null);
  let token = '';

  if (member) {
    // Points and codes are only for the device that signed up with this email.
    if (sha(String(b.token || '')) !== member.tokenHash) {
      return fail(403, 'That email is already playing on another device.', { otherDevice: true });
    }
  } else {
    if (b.action === 'status') return send(200, { ok: true, mine: false });
    if (b.action !== 'spin') return fail(403, 'Spin once to join Slice Rewards first.');
    if (b.consent !== true) return fail(400, 'Check the box to join Slice Rewards first.');
  }

  if (b.action === 'status') return send(200, { ok: true, mine: true, points: (await ledger(memberId)).points });

  if (b.action === 'play') {
    const added = await addRow('SliceRewards', {
      _id: 'play-' + memberId + '-' + day, memberId, email, playerId, kind: 'play', points: PLAY_POINTS,
      game: String(b.game || '').replace(/[^a-z0-9]/gi, '').slice(0, 20), prize: 'First game of the day'
    });
    return send(200, { ok: true, added, points: (await ledger(memberId)).points });
  }

  const codes = monthCodes(cfg, day);
  if (!codes) return fail(503, 'Prizes are being restocked. Try again soon.');
  const expires = new Date(Date.now() + CODE_DAYS * 864e5);

  if (b.action === 'redeem') {
    const item = LADDER.find(l => l.key === b.key);
    if (!item) return fail(400, 'That reward is not on the list.');
    const { points, trades } = await ledger(memberId);
    if (points < item.cost) return fail(400, 'You need ' + (item.cost - points) + ' more points for that.', { points });
    const added = await addRow('SliceRewards', {
      _id: 'trade-' + memberId + '-' + trades, memberId, email, playerId, kind: 'trade', points: -item.cost,
      prize: item.label, prizeKey: item.key, code: codes[item.code], where: 'store', expires, redeemed: false
    });
    if (!added) return fail(409, 'That trade-in is already going through.');
    return send(200, {
      ok: true, redeemed: true, prize: { key: item.key, label: item.label, where: 'store' },
      code: codes[item.code], expires: expires.toISOString(), pointsWon: -item.cost, points: points - item.cost
    });
  }

  // spin or scratch
  if (!member) {
    const ipHash = sha(cfg.salt + '|' + String(request.ip || '')).slice(0, 24);
    const n = await wixData.query('SliceMembers').eq('joinedDay', day).eq('ipHash', ipHash).count(READ);
    if (n >= SIGNUPS_PER_IP) return fail(429, 'Too many new sign-ups from here today. Try again tomorrow.');
    token = crypto.randomBytes(24).toString('hex');
    const joined = await addRow('SliceMembers', { _id: memberId, email, playerId, tokenHash: sha(token), joinedDay: day, ipHash });
    if (!joined) return fail(403, 'That email is already playing on another device.', { otherDevice: true });
  }
  const tokenOut = token ? { token } : {};
  // One a day per device as well as per email, so switching emails does not give a second spin.
  const already = async () => fail(200, 'You already played today. Come back tomorrow.', {
    already: true, points: (await ledger(memberId)).points, ...tokenOut
  });
  const deviceRow = 'device-' + playerId + '-' + day;
  if (!await addRow('SliceRewards', { _id: deviceRow, playerId, kind: 'device', points: 0 })) return already();

  const prize = pickPrize();
  let added = false;
  try {
    added = await addRow('SliceRewards', {
      _id: 'spin-' + memberId + '-' + day, memberId, email, playerId, kind: 'spin', points: SPIN_POINTS,
      game: b.game === 'scratch' ? 'scratch' : 'spin', prize: prize.label, prizeKey: prize.key,
      code: codes[prize.code], where: 'store', expires, redeemed: false
    });
  } catch (e) {
    await wixData.remove('SliceRewards', deviceRow, DB).catch(() => {}); // let them try again
    throw e;
  }
  if (!added) return already();
  return send(200, {
    ok: true, prize: { key: prize.key, label: prize.label, where: 'store' }, code: codes[prize.code],
    expires: expires.toISOString(), pointsWon: SPIN_POINTS, points: (await ledger(memberId)).points, ...tokenOut
  });
}
