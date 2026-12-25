/* Live arcade hookup for the two driving games (pie-or-die/, no-contact/).
   The games run on their own engine (kit.js) and never touch the network. This file adds what
   every live arcade game has: a way back to the arcade, a visit row for the daily report,
   a play row and a local best when a run ends, Post my score to the Hall of Fame, and Rate this game.
   The game pages fire window event 'arcade-score' with detail {game, score} at the end of a run. */
(() => {
const LIVE = /^(arcade\.slice\.house|mercerhospitality\.github\.io)$/.test(location.hostname);
const ROOT = new URL('./', document.currentScript.src).href;
const NAMES = { pie: 'Pie or Die', nocontact: 'No Contact' };
const PAGE = /no-contact/.test(location.pathname) ? 'nocontact' : 'pie';
const title = NAMES[PAGE];
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
function playerId() { let i = store.get('shArcade.pid'); if (!i) { i = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('shArcade.pid', i) } return i }
const device = () => { const s = Math.min(innerWidth, innerHeight); return s < 600 ? 'phone' : matchMedia('(pointer:coarse)').matches ? 'tablet' : 'desktop' };

/* back links go to the arcade, also when shown inside slice.house */
for (const a of document.querySelectorAll('.top a, #home, a[href="../"], a[href="../index.html"]')) {
  if (a.tagName === 'A') a.href = ROOT + 'index.html';
}
addEventListener('click', e => { const a = e.target.closest && e.target.closest('.top a'); if (a) { e.preventDefault(); e.stopImmediatePropagation(); location.href = ROOT + 'index.html' } }, true);

/* same Wix lists as the rest of the arcade */
let tok = null;
const token = () => tok || (tok = fetch('https://www.wixapis.com/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clientId: '00dad153-a9e4-4c0c-9b9c-4e789679336e', grantType: 'anonymous' }) })
  .then(r => { if (!r.ok) throw new Error('token'); return r.json() }).then(j => j.access_token).catch(e => { tok = null; throw e }));
const save = (list, data, keepalive) => token().then(t => fetch('https://www.wixapis.com/wix-data/v2/items', { method: 'POST', keepalive: !!keepalive, headers: { Authorization: t, 'Content-Type': 'application/json' }, body: JSON.stringify({ dataCollectionId: list, dataItem: { data } }) })).then(r => { if (!r.ok) throw new Error('save ' + r.status) });

/* time spent, sent when the page is hidden */
if (LIVE) {
  token().catch(() => {});
  let on = document.visibilityState === 'hidden' ? 0 : Date.now();
  const log = () => { if (!on) return; const s = Math.round((Date.now() - on) / 1000); on = 0; if (s < 2 || !tok) return;
    let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : '' } catch (e) {}
    save('ArcadeVisits', { playerId: playerId(), page: PAGE, pageName: title, seconds: Math.min(s, 14400), source: self !== top ? 'slice.house embed' : 'arcade.slice.house', referrer: ref.slice(0, 80), screen: device() }, true).catch(() => {}) };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') log(); else if (!on) on = Date.now() });
  addEventListener('pagehide', log);
}

/* the arcade's own name check, read from common.js so there is one list */
let check = null;
const nameCheck = () => check || (check = fetch(ROOT + 'common.js').then(r => r.text()).then(s => {
  const a = s.indexOf('const NC_SUB'), b = s.indexOf('function nameOk');
  if (a < 0 || b < a) throw new Error('no list');
  return new Function(s.slice(a, b) + ';return nameProblem')();
}).catch(() => n => { const r = String(n || '').trim(); return !r ? 'Type a name or initials first.' : r.length > 16 ? 'Keep it to 16 characters.' : !/^[\p{L}\p{N} ._'-]+$/u.test(r) ? 'Letters, numbers and spaces only.' : '' }));

const css = document.createElement('style');
css.textContent = `.shps{margin:12px auto 0;max-width:360px;text-align:center;font:15px/1.4 Rubik,system-ui,sans-serif}.shps[hidden]{display:none}
.shps .row{display:flex;gap:8px;justify-content:center}.shps input{flex:1;min-width:0;min-height:44px;border-radius:10px;border:2px solid #d8c8b4;padding:0 10px;font:16px Rubik,system-ui,sans-serif;color:#1e1612;background:#fff}
.shps button,.fbb{min-height:44px;border-radius:10px;border:2px solid #c8321c;background:#c8321c;color:#fff;font:600 15px Rubik,system-ui,sans-serif;padding:0 14px;cursor:pointer}
.shps .m{min-height:1.4em;margin:6px 0 0;font-weight:600}.shps .best{margin:0 0 8px;font-weight:600}
.fbb{display:block;margin:10px auto 0;border:0;background:none;color:inherit;text-decoration:underline;text-underline-offset:3px}
.fbw{position:fixed;inset:0;z-index:50;background:rgba(20,10,6,.75);display:grid;padding:14px;overflow:auto;-webkit-user-select:text;user-select:text}.fbw[hidden]{display:none}
.fbx{margin:auto;width:min(440px,100%);background:#fff8ec;color:#1e1612;border-radius:18px;padding:18px 18px 16px;font:16px/1.4 Rubik,system-ui,sans-serif}
.fbx h2{margin:0 0 4px;font-size:24px}.fbx p{margin:0 0 8px}.fbx fieldset{border:0;padding:0;margin:0 0 6px;display:flex;gap:2px;flex-direction:row-reverse;width:max-content;max-width:100%}
.fbx fieldset input{position:absolute;opacity:0}.fbx fieldset label{font-size:36px;line-height:1;min-width:46px;min-height:46px;display:grid;place-items:center;color:#d8c8b4;cursor:pointer}
.fbx input:checked~label,.fbx fieldset label:hover,.fbx fieldset label:hover~label{color:#d99a12}.fbx input:focus-visible+label{outline:3px solid #c8321c;border-radius:8px}
.fbx .t{display:block;font-weight:600;margin:8px 0}.fbx textarea{display:block;width:100%;margin-top:4px;font:16px Rubik,system-ui,sans-serif;border:2px solid #d8c8b4;border-radius:10px;padding:8px 10px}
.fbx .r{display:flex;gap:10px;margin-top:10px}.fbx .r button{flex:1;min-height:48px;border-radius:12px;border:2px solid #c8321c;font:600 16px Rubik,system-ui,sans-serif;background:#fff8ec;color:#c8321c;cursor:pointer}.fbx .r button[type=submit]{background:#c8321c;color:#fff}.fbm{min-height:1.4em;font-weight:600}`;
document.head.appendChild(css);

/* the games listen for keys and taps on the whole page, so our boxes keep theirs */
const guard = el => { for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'dblclick', 'contextmenu']) el.addEventListener(t, e => e.stopPropagation()) };

/* end of a run: play row, local best, and Post my score */
const card = document.querySelector('#end .card') || document.getElementById('end');
let ps = null, last = null;
if (card) {
  ps = document.createElement('div'); ps.className = 'shps'; ps.hidden = true;
  ps.innerHTML = `<p class="best"></p><div class="row"><input maxlength="16" autocomplete="nickname" placeholder="Your name or initials" aria-label="Name for the Hall of Fame"><button type="button">Post my score</button></div><p class="m" role="status"></p>`;
  guard(ps);
  const inp = ps.querySelector('input'), btn = ps.querySelector('button'), msg = ps.querySelector('.m');
  inp.value = store.get('shArcade.name') || '';
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); btn.click() } });
  btn.onclick = async () => {
    if (!last || last.posted) return;
    const name = inp.value.replace(/\s+/g, ' ').trim();
    const prob = (await nameCheck())(name); if (prob) { msg.textContent = prob; return }
    store.set('shArcade.name', name);
    if (!LIVE) { msg.textContent = 'This is a test copy, so nothing was sent.'; return }
    btn.disabled = true; msg.textContent = 'Posting...';
    save('ArcadeScores', { game: last.game, gameName: NAMES[last.game] || last.game, name, score: last.score, playerId: playerId() })
      .then(() => { last.posted = true; msg.textContent = 'Posted. Look for it in the Hall of Fame on the arcade page.'; btn.hidden = true; inp.disabled = true })
      .catch(() => { msg.textContent = 'That did not go through. Try again in a minute.' }).finally(() => { btn.disabled = false });
  };
  card.appendChild(ps);
}
let lastLog = 0;
addEventListener('arcade-score', e => {
  const d = e.detail || {}, game = NAMES[d.game] ? d.game : PAGE, score = Math.max(0, Math.round(+d.score || 0));
  const key = 'shArcade.' + game, prev = +store.get(key) || 0; if (score > prev) store.set(key, score);
  last = { game, score, posted: false };
  if (ps) {
    const fmt = n => (game === 'pie' ? '$' : '') + n.toLocaleString();
    ps.querySelector('.best').textContent = score > prev && prev > 0 ? 'New best: ' + fmt(score) : 'Best: ' + fmt(Math.max(prev, score));
    ps.querySelector('.m').textContent = ''; const b = ps.querySelector('button'), i = ps.querySelector('input'); b.hidden = false; i.disabled = false;
    ps.hidden = !(score > 0);
  }
  if (!LIVE || Date.now() - lastLog < 8000) return; lastLog = Date.now();
  save('ArcadePlays', { playerId: playerId(), game, gameName: NAMES[game], score, lastName: (store.get('shArcade.name') || '').slice(0, 16), screen: innerWidth < 700 ? 'phone' : 'desktop' }).catch(() => {});
});

/* Rate this game, on the start, pause and game over cards */
let box = null, opener = null;
function open() {
  if (!box) {
    box = document.createElement('div'); box.className = 'fbw';
    box.innerHTML = `<form class="fbx" role="dialog" aria-modal="true" novalidate><h2></h2><p>How was it? What should we fix?</p>
      <fieldset aria-label="How fun was it?">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="r" id="fb${n}" value="${n}"><label for="fb${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</label>`).join('')}</fieldset>
      <label class="t">What happened, or what would make it better?<textarea name="f" rows="4" maxlength="1000"></textarea></label>
      <p class="fbm" role="status"></p><div class="r"><button type="button">Close</button><button type="submit">Send</button></div></form>`;
    const f = box.firstElementChild, msg = f.querySelector('.fbm'), send = f.querySelector('[type=submit]');
    f.querySelector('h2').textContent = title;
    guard(box); box.addEventListener('keydown', e => { if (e.key === 'Escape') close() });
    f.querySelector('[type=button]').onclick = close;
    f.onsubmit = e => { e.preventDefault(); const d = new FormData(f), r = +d.get('r') || 0, fix = String(d.get('f') || '').trim();
      if (!r) { msg.textContent = 'Tap a star first.'; return }
      if (!LIVE) { msg.textContent = 'This is a test copy, so nothing was sent.'; return }
      send.disabled = true; msg.textContent = 'Sending...';
      save('ArcadeFeedback', { game: title, rating: r, replay: '', liked: '', fix, name: store.get('shArcade.name') || '', playerId: playerId(), device: device() + ' · ' + navigator.userAgent.slice(0, 120) })
        .then(() => { msg.textContent = 'Got it. Thank you.'; f.reset(); setTimeout(() => { close(); msg.textContent = '' }, 1400) })
        .catch(() => { msg.textContent = 'That did not go through. Try again in a minute.' }).finally(() => { send.disabled = false }) };
    document.body.appendChild(box);
  }
  box.hidden = false; box.querySelector('input').focus();
}
function close() { if (!box || box.hidden) return; box.hidden = true; if (opener) opener.focus() }
for (const spot of [(document.getElementById('go') || {}).parentNode, card]) {
  if (!spot) continue;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'fbb'; b.textContent = 'Rate this game'; b.onclick = e => { e.stopPropagation(); opener = b; open() };
  spot.appendChild(b);
}
})();
