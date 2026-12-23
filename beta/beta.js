/* Added to every beta game by tools/import-beta.py: a way back to the beta page, a Send feedback button,
   and one visit row per play so beta games show up in the daily report. */
(() => {
const LIVE = /^(arcade\.slice\.house|mercerhospitality\.github\.io)$/.test(location.hostname);
/* beta/pinball.html is pinball, beta/pie-or-die/ is pie-or-die */
const game = location.pathname.replace(/\/(index\.html)?$/, '').split('/').pop().replace('.html', '');
const HOME = new URL('../beta.html', document.currentScript.src).href;
const title = ((document.querySelector('.top h1') || {}).textContent || document.title).trim();
const store = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) {} } };
function playerId() { let i = store.get('shArcade.pid'); if (!i) { i = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('shArcade.pid', i) } return i }
const device = () => { const s = Math.min(innerWidth, innerHeight); return s < 600 ? 'phone' : matchMedia('(pointer:coarse)').matches ? 'tablet' : 'desktop' };

/* the arcade is also shown inside slice.house, where the games' own back link does nothing */
const back = document.querySelector('.top a');
if (back) addEventListener('click', e => { if (back.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); location.href = HOME } }, true);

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
    save('ArcadeVisits', { playerId: playerId(), page: 'beta-' + game, pageName: 'Beta: ' + title, seconds: Math.min(s, 14400), source: self !== top ? 'slice.house embed' : 'arcade.slice.house', referrer: '', screen: device() }, true).catch(() => {}) };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') log(); else if (!on) on = Date.now() });
  addEventListener('pagehide', log);
}

/* feedback */
const css = document.createElement('style');
css.textContent = `.fbw{position:fixed;inset:0;z-index:50;background:rgba(20,10,6,.75);display:grid;padding:14px;overflow:auto;-webkit-user-select:text;user-select:text}.fbw[hidden]{display:none}
.fbx{margin:auto;width:min(440px,100%);background:#fff8ec;color:#1e1612;border-radius:18px;padding:18px 18px 16px;font:16px/1.4 Rubik,system-ui,sans-serif}
.fbx h2{margin:0 0 4px;font-size:24px;color:#1e1612}.fbx p{margin:0 0 8px}.fbx fieldset{border:0;padding:0;margin:0 0 6px;display:flex;justify-content:flex-start;gap:2px;flex-direction:row-reverse;width:max-content;max-width:100%}
.fbx fieldset input{position:absolute;opacity:0}.fbx fieldset label{font-size:36px;line-height:1;min-width:46px;min-height:46px;display:grid;place-items:center;color:#d8c8b4;cursor:pointer}
.fbx input:checked~label,.fbx fieldset label:hover,.fbx fieldset label:hover~label{color:#d99a12}.fbx input:focus-visible+label{outline:3px solid #c8321c;border-radius:8px}
.fbx .t{display:block;font-weight:600;margin:8px 0}.fbx textarea,.fbx .n{display:block;width:100%;margin-top:4px;font:16px Rubik,system-ui,sans-serif;color:#1e1612;background:#fff;border:2px solid #d8c8b4;border-radius:10px;padding:8px 10px;resize:vertical}
.fbx .r{display:flex;gap:10px;margin-top:10px}.fbx button{flex:1;min-height:48px;border-radius:12px;border:2px solid #c8321c;font:600 16px Rubik,system-ui,sans-serif;background:#fff8ec;color:#c8321c;cursor:pointer}.fbx button[type=submit]{background:#c8321c;color:#fff}.fbm{min-height:1.4em;font-weight:600}
.fbb{display:block;margin:10px auto 0;min-height:44px;padding:0 14px;border:0;background:none;color:#fbf1e0;font:600 15px Rubik,system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
document.head.appendChild(css);
let box = null;
function open() {
  if (!box) {
    box = document.createElement('div'); box.className = 'fbw';
    box.innerHTML = `<form class="fbx" role="dialog" aria-modal="true" novalidate><h2></h2><p>This one is still being built. What should we fix?</p>
      <fieldset aria-label="How fun was it?">${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="r" id="fb${n}" value="${n}"><label for="fb${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</label>`).join('')}</fieldset>
      <label class="t">What happened, or what would make it better?<textarea name="f" rows="4" maxlength="1000"></textarea></label>
      <label class="t">Your name (optional)<input class="n" name="n" maxlength="60" autocomplete="name"></label>
      <p class="fbm" role="status"></p><div class="r"><button type="button">Close</button><button type="submit">Send</button></div></form>`;
    const f = box.firstElementChild, msg = f.querySelector('.fbm'), send = f.querySelector('[type=submit]');
    f.querySelector('h2').textContent = title;
    /* the games listen for taps and keys on the whole page */
    for (const t of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'dblclick', 'contextmenu']) box.addEventListener(t, e => { if (t === 'keydown' && e.key === 'Escape') close(); e.stopPropagation() });
    f.querySelector('[type=button]').onclick = close;
    f.onsubmit = e => { e.preventDefault(); const d = new FormData(f), r = +d.get('r') || 0, fix = String(d.get('f') || '').trim();
      if (!r) { msg.textContent = 'Tap a star first.'; return }
      if (!LIVE) { msg.textContent = 'This is a preview, so nothing was sent.'; return }
      send.disabled = true; msg.textContent = 'Sending...';
      save('ArcadeFeedback', { game: 'Beta: ' + title, rating: r, replay: '', liked: '', fix, name: String(d.get('n') || '').trim(), playerId: playerId(), device: device() + ' · ' + navigator.userAgent.slice(0, 120) })
        .then(() => { msg.textContent = 'Got it. Thank you.'; f.reset(); setTimeout(() => { close(); msg.textContent = '' }, 1400) })
        .catch(() => { msg.textContent = 'That did not go through. Try again in a minute.' }).finally(() => { send.disabled = false }) };
    document.body.appendChild(box);
  }
  box.hidden = false; box.querySelector('input').focus();
}
function close() { if (box.hidden) return; box.hidden = true; if (last) last.focus() }
/* it sits on the start, pause and game over cards, so it never crowds the score or the controls */
let last = null;
for (const spot of [(document.getElementById('go') || {}).parentNode, document.querySelector('#end .card')]) {
  if (!spot) continue;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'fbb'; b.textContent = 'Send feedback'; b.onclick = e => { e.stopPropagation(); last = b; open() };
  if (spot.closest('#end')) b.style.color = 'inherit';
  spot.appendChild(b);
}
})();
