/* Slice House Arcade controller support (gamepad.js)
   Works with almost any USB or Bluetooth controller the browser can see (Xbox, PlayStation, Switch Pro,
   8BitDo, generic USB "SNES" pads, arcade sticks). Standalone: no other files needed.

   What it does on any page:
   - D-pad / left stick: sends arrow keys if the game uses them, otherwise moves an on-screen cursor
     that hops between buttons. Right stick always moves the cursor.
   - A: the game's main key, or a tap/click at the cursor (hold A to drag).
   - Start: presses the game's start/play button. Select (Back/Share/-): opens the controls card.
   - Menus and start screens always work like a cursor, so every game can be started from the pad.
   - A built-in mapper (Pad.openSetup()) lets players click a button name, then press the button on
     their controller. Saved per controller in localStorage and used by every game on the same site.

   Per-game layout (optional), set before or after this script loads:
     window.PAD_PROFILE = {name:'Slice Rush', keys:{a:' ', b:'x', l:'q', r:'e'}, arrows:true, help:{a:'Fire'}}
   keys maps logical buttons (up down left right a b x y l r lt rt start select) to KeyboardEvent.key values.
   arrows:true sends D-pad/left stick as ArrowUp/Down/Left/Right. Unmapped buttons keep cursor behavior.
   Optional: window.PAD_SETUP_URL (a page with the mapper), window.PAD_STORE (localStorage key). */
(function(){
if(window.Pad)return;
/* Games may freeze rAF/timers while paused; the controller must keep working, so use the real ones. */
const R=window.__real||{},RAF=R.raf||requestAnimationFrame.bind(window),NOW=R.now||performance.now.bind(performance),TO=R.to||setTimeout.bind(window);
const BTN=['up','down','left','right','a','b','x','y','l','r','lt','rt','start','select'];
const LABEL={up:'D-pad up',down:'D-pad down',left:'D-pad left',right:'D-pad right',a:'A (main / tap)',b:'B (back)',x:'X',y:'Y',l:'Left bumper (L / LB)',r:'Right bumper (R / RB)',lt:'Left trigger (LT / L2)',rt:'Right trigger (RT / R2)',start:'Start / Menu / +',select:'Select / Back / -'};
const SHORT={up:'Up',down:'Down',left:'Left',right:'Right',a:'A',b:'B',x:'X',y:'Y',l:'L',r:'R',lt:'LT',rt:'RT',start:'Start',select:'Select'};
const STORE=()=>window.PAD_STORE||'shArcade.padmap';
const DZ=.22;
/* ---------- default bindings ---------- */
function defaults(gp){
  if(gp&&gp.mapping==='standard')return{up:[['b',12],['a',1,-1]],down:[['b',13],['a',1,1]],left:[['b',14],['a',0,-1]],right:[['b',15],['a',0,1]],a:[['b',0]],b:[['b',1]],x:[['b',2]],y:[['b',3]],l:[['b',4]],r:[['b',5]],lt:[['b',6]],rt:[['b',7]],select:[['b',8]],start:[['b',9]]};
  // Non-standard (generic HID / DirectInput): axes 0/1 are the stick or D-pad, axis 9 is often a hat switch.
  const d={up:[['a',1,-1]],down:[['a',1,1]],left:[['a',0,-1]],right:[['a',0,1]],a:[['b',0]],b:[['b',1]],x:[['b',2]],y:[['b',3]],l:[['b',4]],r:[['b',5]],lt:[['b',6]],rt:[['b',7]],select:[['b',8]],start:[['b',9]]};
  if(gp&&gp.axes.length>9){d.up.push(['h',9,'u']);d.down.push(['h',9,'d']);d.left.push(['h',9,'l']);d.right.push(['h',9,'r'])}
  if(gp&&gp.buttons.length>15){d.up.push(['b',12]);d.down.push(['b',13]);d.left.push(['b',14]);d.right.push(['b',15])}
  return d}
function loadMaps(){try{return JSON.parse(localStorage.getItem(STORE())||'{}')}catch(e){return{}}}
function saveMaps(m){try{localStorage.setItem(STORE(),JSON.stringify(m))}catch(e){}}
function padKey(gp){return (gp.id||'pad').replace(/\s+/g,' ').slice(0,80)}
function bindings(gp){const m=loadMaps()[padKey(gp)],d=defaults(gp);if(!m)return d;const o={};BTN.forEach(k=>o[k]=m[k]&&m[k].length?m[k]:d[k]);return o}
/* hat switch: one axis encodes 8 directions (-1 = up, then clockwise in steps of 2/7; >1 = centered) */
function hat(v,dir){if(v>1.05||v<-1.05)return false;const i=Math.round((v+1)*3.5)%8;return{u:[0,1,7],r:[1,2,3],d:[3,4,5],l:[5,6,7]}[dir].includes(i)}
function val(gp,b,rest){if(!b)return 0;if(b[0]==='b'){const x=gp.buttons[b[1]];return x?(typeof x==='object'?(x.pressed?Math.max(x.value,.9):x.value):x):0}
  if(b[0]==='a'){let v=gp.axes[b[1]]||0;if(rest&&rest[b[1]]!=null&&Math.abs(rest[b[1]])>.5)v=(v-rest[b[1]])/2;const s=v*b[2];return s>DZ?Math.min(1,s):0}
  if(b[0]==='h')return hat(gp.axes[b[1]]??2,b[2])?1:0;return 0}
const rests={};// resting axis values per pad (triggers that rest at -1 on some pads)
function state(gp){const bs=bindings(gp),r=rests[gp.index],o={};BTN.forEach(k=>{let v=0;for(const b of bs[k])v=Math.max(v,val(gp,b,r));o[k]=v});return o}
/* ---------- UI: cursor, toast, help card ---------- */
let css=false;function style(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
#padCur{position:fixed;left:0;top:0;width:34px;height:34px;margin:-4px 0 0 -4px;z-index:2147483646;pointer-events:none;display:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));transition:transform .06s}
#padCur.down{transform:scale(.82)}
.padFocus{outline:3px solid #ffc23a!important;outline-offset:3px!important;box-shadow:0 0 0 6px rgba(255,194,58,.35)!important}
#padToast{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:2147483645;background:#1e1612;color:#fff;border:2px solid #ffc23a;border-radius:14px;padding:10px 14px;font:600 15px Rubik,system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 8px 24px rgba(0,0,0,.4);max-width:92vw}
#padToast[hidden]{display:none!important}
#padToast button{font:600 14px Rubik,system-ui,sans-serif;border:0;border-radius:10px;padding:7px 12px;background:#ffc23a;color:#3a1d00;cursor:pointer}
#padModal{position:fixed;inset:0;z-index:2147483644;background:rgba(20,10,6,.82);display:grid;place-items:center;padding:14px;font:15px/1.4 Rubik,system-ui,sans-serif}
#padModal .pm{background:#fdfaf5;color:#1e1612;border-radius:18px;max-width:560px;width:100%;max-height:92vh;overflow:auto;padding:18px 18px 14px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
#padModal h2{margin:0 0 4px;font:700 24px "American Typewriter","Courier Prime",ui-monospace,monospace;color:#c8321c}
#padModal p{margin:4px 0 10px;color:#6b5a50}
#padModal table{width:100%;border-collapse:collapse}#padModal td{padding:6px 4px;border-top:1px solid #ecdfd0;vertical-align:middle}
#padModal td.k{font-weight:700;white-space:nowrap}#padModal td.v{color:#6b5a50;font-size:13px}
#padModal .lit{background:#fff1c2}
#padModal button{font:600 14px Rubik,system-ui,sans-serif;min-height:38px;border-radius:10px;border:2px solid #ecdfd0;background:#fff;color:#1e1612;padding:6px 12px;cursor:pointer}
#padModal button.pri{background:#c8321c;border-color:#c8321c;color:#fff}#padModal button.wait{background:#ffc23a;border-color:#ffc23a;color:#3a1d00}
#padModal .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#padModal select{font:15px Rubik,system-ui,sans-serif;padding:6px;border-radius:8px;max-width:100%}
@media (prefers-color-scheme:dark){#padModal .pm{background:#241a15;color:#f6ede2}#padModal p,#padModal td.v{color:#b9a796}#padModal td{border-color:#3a2b23}#padModal button{background:#17110e;color:#f6ede2;border-color:#3a2b23}#padModal .lit{background:#4a3a14}}`;document.head.appendChild(s)}
let cur=null,cx=innerWidth/2,cy=innerHeight/2,curShown=0;
function cursor(){if(cur)return cur;style();cur=document.createElement('div');cur.id='padCur';cur.innerHTML='<svg viewBox="0 0 34 34" width="34" height="34"><path d="M4 3 L31 12 Q20 22 13 31 Z" fill="#f2c04e" stroke="#7a3a10" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 3 L31 12 Q29 15 27 16 L6 8 Z" fill="#c8321c"/><circle cx="14" cy="15" r="2.6" fill="#b5261a"/><circle cx="18" cy="22" r="2.2" fill="#b5261a"/></svg>';document.body.appendChild(cur);return cur}
function showCur(){cursor().style.display='block';curShown=NOW();place()}
function place(){if(!cur)return;cx=Math.max(2,Math.min(innerWidth-2,cx));cy=Math.max(2,Math.min(innerHeight-2,cy));cur.style.left=cx+'px';cur.style.top=cy+'px'}
let toastT=0;function toast(html,ms){style();let t=document.getElementById('padToast');if(!t){t=document.createElement('div');t.id='padToast';document.body.appendChild(t)}t.innerHTML=html;t.hidden=false;clearTimeout(toastT);toastT=TO(()=>t.hidden=true,ms||5000);const b=t.querySelector('[data-padsetup]');if(b)b.onclick=()=>{t.hidden=true;openSetup()}}
/* ---------- pointer emulation ---------- */
let downEl=null,lastHover=null,capEl=null;
/* Synthetic pointers can't really be captured: remember who asked, send moves/up there, never throw. */
const _cap=Element.prototype.setPointerCapture,_rel=Element.prototype.releasePointerCapture;
Element.prototype.setPointerCapture=function(id){if(downEl){capEl=this;try{_cap.call(this,id)}catch(e){}return}return _cap.call(this,id)};
Element.prototype.releasePointerCapture=function(id){if(this===capEl)capEl=null;try{return _rel.call(this,id)}catch(e){}};
function evt(type,el,extra){const o={bubbles:true,cancelable:true,composed:true,clientX:cx,clientY:cy,screenX:cx,screenY:cy,pageX:cx+scrollX,pageY:cy+scrollY,button:0,buttons:downEl?1:0,view:window,...extra};
  if(type.startsWith('pointer')){try{el.dispatchEvent(new PointerEvent(type,{pointerId:1,pointerType:'mouse',isPrimary:true,width:1,height:1,pressure:downEl?.5:0,...o}))}catch(e){}}
  else el.dispatchEvent(new MouseEvent(type,o))}
function at(){const m=document.getElementById('padModal');let el=document.elementFromPoint(cx,cy);if(m&&el&&!m.contains(el))return null;return el}
function press(){const el=at();if(!el)return;downEl=el;cur&&cur.classList.add('down');evt('pointerdown',el,{buttons:1});evt('mousedown',el,{buttons:1});
  const f=el.closest('input,textarea,select,button,a,[tabindex]');if(f&&f.focus)try{f.focus({preventScroll:true})}catch(e){}}
function release(){if(!downEl)return;const el=capEl||at()||downEl,d=downEl;downEl=null;capEl=null;cur&&cur.classList.remove('down');evt('pointerup',el,{buttons:0});evt('mouseup',el,{buttons:0});
  if(el===d||d.contains(el)||el.contains(d)){const tgt=el.closest('button,a,label,summary,input,select,[role=button],[onclick]')||el;if(tgt.click)tgt.click();else evt('click',tgt)}}
function moveTo(nx,ny){if(!isFinite(nx)||!isFinite(ny))return;cx=nx;cy=ny;place();const el=capEl||downEl||at();if(!el)return;evt('pointermove',el);evt('mousemove',el);if(!downEl&&el!==lastHover){if(lastHover)evt('mouseout',lastHover);evt('mouseover',el);lastHover=el}}
/* ---------- spatial navigation between buttons ---------- */
const FOC='button:not([disabled]),a[href],input:not([type=hidden]):not([disabled]),select,textarea,summary,[role=button],[tabindex]:not([tabindex="-1"]),.gi,canvas';
function vis(el){const r=el.getBoundingClientRect();if(r.width<6||r.height<6||r.bottom<0||r.right<0||r.top>innerHeight||r.left>innerWidth)return null;const s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return null;const top=document.elementFromPoint(Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));if(top&&!(el===top||el.contains(top)||top.contains(el)))return null;return r}
function scope(){const m=document.getElementById('padModal');if(m)return m;const ov=[...document.querySelectorAll('.overlay:not([hidden]),.howto,[role=dialog]:not([hidden]),dialog[open]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>40&&r.height>40&&getComputedStyle(e).display!=='none'&&e.querySelector('button')});return ov.length?ov[ov.length-1]:document}
let focusEl=null;
function hop(dx,dy){showCur();const root=scope(),els=[...root.querySelectorAll(FOC)].filter(e=>e!==focusEl||true);let best=null,bs=1e9;
  for(const e of els){const r=vis(e);if(!r)continue;const ex=r.left+r.width/2,ey=r.top+r.height/2,vx=ex-cx,vy=ey-cy,along=vx*dx+vy*dy;if(along<8)continue;const side=Math.abs(vx*dy-vy*dx),sc=along+side*2.2;if(sc<bs){bs=sc;best=[e,ex,ey]}}
  if(best){setFocus(best[0]);moveTo(best[1],best[2]);if(best[2]<40||best[2]>innerHeight-40)best[0].scrollIntoView({block:'center',behavior:'smooth'});TO(()=>{const r=best[0].getBoundingClientRect();moveTo(r.left+r.width/2,r.top+r.height/2)},260)}
  else{if(dy&&root===document){scrollBy({top:dy*innerHeight*.4,behavior:'smooth'})}else moveTo(cx+dx*60,cy+dy*60)}}
function setFocus(e){if(focusEl)focusEl.classList.remove('padFocus');focusEl=e;if(e&&e.tagName!=='CANVAS'){e.classList.add('padFocus');try{e.focus({preventScroll:true})}catch(x){}}}
function hideToast(){const t=document.getElementById('padToast');if(t)t.hidden=true}
function snapStart(){hideToast();const root=scope();const sel=['#go','.btn.pri','button.pri','button'];for(const q of sel){const e=[...root.querySelectorAll(q)].find(vis);if(e){const r=e.getBoundingClientRect();setFocus(e);showCur();moveTo(r.left+r.width/2,r.top+r.height/2);return e}}return null}
/* ---------- key emulation ---------- */
const CODE={' ':'Space',Enter:'Enter',Escape:'Escape',Backspace:'Backspace',Shift:'ShiftLeft',ArrowUp:'ArrowUp',ArrowDown:'ArrowDown',ArrowLeft:'ArrowLeft',ArrowRight:'ArrowRight'};
function key(type,k,rep){const code=CODE[k]||(/^[a-z]$/i.test(k)?'Key'+k.toUpperCase():/^\d$/.test(k)?'Digit'+k:k);const kc={' ':32,Enter:13,Escape:27,Backspace:8,Shift:16,ArrowLeft:37,ArrowUp:38,ArrowRight:39,ArrowDown:40}[k]||k.toUpperCase().charCodeAt(0);
  const t=document.activeElement&&document.activeElement!==document.body&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)?document.activeElement:document.body;
  const e=new KeyboardEvent(type,{key:k,code,keyCode:kc,which:kc,repeat:!!rep,bubbles:true,cancelable:true,composed:true});t.dispatchEvent(e)}
/* ---------- main loop ---------- */
const prev={},held={},rep={};let raf=0,listening=null,lastActive=0;
function prof(){return window.PAD_PROFILE||{}}
function menuMode(){const m=document.getElementById('padModal');if(m)return true;return scope()!==document}
function loop(now){raf=RAF(loop);const pads=[...(navigator.getGamepads?navigator.getGamepads():[])].filter(Boolean);if(!pads.length)return;
  if(listening){listenTick(pads);return}
  const P=prof(),keys=P.keys||{},menu=menuMode(),dt=1/60;let any=false;
  const S={};BTN.forEach(k=>S[k]=0);let rx=0,ry=0,lx=0,ly=0,stick=false;
  for(const gp of pads){if(!rests[gp.index]&&gp.axes.length){rests[gp.index]=[...gp.axes]}const s=state(gp);BTN.forEach(k=>S[k]=Math.max(S[k],s[k]));
    if(gp.mapping==='standard'||gp.axes.length>=4){const a2=gp.axes[2]||0,a3=gp.axes[3]||0;if(Math.abs(a2)>DZ)rx=a2;if(Math.abs(a3)>DZ)ry=a3}
    const a0=gp.axes[0]||0,a1=gp.axes[1]||0,analog=gp.mapping==='standard'||(a0%1!==0||a1%1!==0);if(analog){if(Math.abs(a0)>DZ)lx=a0;if(Math.abs(a1)>DZ)ly=a1;if(gp.mapping==='standard'&&(Math.abs(a0)>DZ||Math.abs(a1)>DZ))stick=true}}
  const edge=k=>S[k]>.5&&!(prev[k]>.5),up=k=>!(S[k]>.5)&&prev[k]>.5;
  BTN.forEach(k=>{if(S[k]>.5)any=true});if(any||Math.abs(rx)>DZ||Math.abs(ry)>DZ)lastActive=now;
  const arrowsToKeys=P.arrows&&!menu;
  // directions
  [['up',0,-1,'ArrowUp'],['down',0,1,'ArrowDown'],['left',-1,0,'ArrowLeft'],['right',1,0,'ArrowRight']].forEach(([k,dx,dy,ak])=>{
    const mapped=keys[k]||(arrowsToKeys?ak:null);
    if(mapped&&!menu){if(edge(k)){key('keydown',mapped);held[k]=mapped;rep[k]=now+260}else if(S[k]>.5&&now>rep[k]){key('keydown',mapped,1);rep[k]=now+85}else if(up(k)&&held[k]){key('keyup',held[k]);held[k]=null}}
    else{if(held[k]){key('keyup',held[k]);held[k]=null}
      // analog stick drives the cursor smoothly; digital D-pad hops between buttons
      if(edge(k)){if(menu||!stick)hop(dx,dy);rep[k]=now+380}
      else if(S[k]>.5&&now>rep[k]&&menu){hop(dx,dy);rep[k]=now+170}}});
  // cursor movement: right stick always, left stick when directions aren't sent as keys and not in a menu
  let mx=rx,my=ry;if(!arrowsToKeys&&!menu&&!keys.left&&!keys.up){if(Math.abs(lx)>DZ)mx=lx;if(Math.abs(ly)>DZ)my=ly}
  if(Math.abs(mx)>DZ||Math.abs(my)>DZ){showCur();const sp=1100*dt,f=v=>Math.abs(v)<=DZ?0:Math.sign(v)*Math.pow((Math.abs(v)-DZ)/(1-DZ),1.6);moveTo(cx+f(mx)*sp,cy+f(my)*sp);if((cy<=4&&my<0)||(cy>=innerHeight-4&&my>0))scrollBy(0,f(my)*sp);if(focusEl&&!downEl)setFocus(null)}
  // buttons
  const clickBtn=(!keys.a||menu)?'a':(!keys.rt?'rt':null);
  ['a','b','x','y','l','r','lt','rt','start','select'].forEach(k=>{
    if(k===clickBtn){if(edge(k)){const hidden=!cur||cur.style.display==='none';if(hidden&&!menu){showCur();return}if(hidden&&menu&&!snapStart())showCur();press()}else if(up(k))release();return}
    if(menu&&k==='b'&&edge(k)){const m=document.getElementById('padModal');if(m&&!listening)closeSetup();else{const x=scope().querySelector('[data-close],.close,button[aria-label*=lose i]');if(x)x.click();else key('keydown','Escape')}return}
    if(k==='start'&&(!keys.start||menu)){if(edge(k)){if(menu){if(snapStart()){press();release()}}else{const pz=[...document.querySelectorAll('#pz,#pause,[data-pause],button[aria-label*="ause"]')].find(vis);if(pz)pz.click();else key('keydown','Escape')}}return}
    if(k==='select'&&!keys.select){if(edge(k))document.getElementById('padModal')?closeSetup():openSetup(true);return}
    const mk=keys[k];if(menu&&held[k]){key('keyup',held[k]);held[k]=null}if(!mk||menu)return;
    if(edge(k)){key('keydown',mk);held[k]=mk}else if(up(k)&&held[k]){key('keyup',held[k]);held[k]=null}});
  BTN.forEach(k=>prev[k]=S[k]);
  if(cur&&cur.style.display!=='none'&&!downEl&&now-curShown>6000&&now-lastActive>6000){cur.style.display='none';setFocus(null)}
  updateLive(S)}
function start(){if(!raf)raf=RAF(loop)}
addEventListener('gamepadconnected',e=>{start();rests[e.gamepad.index]=[...e.gamepad.axes];const known=loadMaps()[padKey(e.gamepad)];
  if(document.getElementById('padModal'))render();
  toast(`<span>🎮 Controller ready${e.gamepad.mapping==='standard'?'':' (basic mode)'}. Press Select for controls.</span><button type="button" data-padsetup>${known?'Change buttons':'Set up buttons'}</button>`,7000)});
addEventListener('gamepaddisconnected',e=>{delete rests[e.gamepad.index];toast('<span>🎮 Controller unplugged. Plug it back in and press a button to keep going.</span>',4000);releaseAll();if(document.getElementById('padModal'))render()});
// Focus loss safety: let go of every held key and the cursor press so nothing stays stuck down.
function releaseAll(){BTN.forEach(k=>{if(held[k]){key('keyup',held[k]);held[k]=null}prev[k]=1});if(downEl)release()}
addEventListener('blur',releaseAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
// Some browsers only report pads after a button press; poll lazily.
TO(()=>{try{if([...navigator.getGamepads()].some(Boolean))start()}catch(e){}},500);
/* ---------- setup / mapper ---------- */
let liveRows=null,cap=null;
function padList(){return[...(navigator.getGamepads?navigator.getGamepads():[])].filter(Boolean)}
function bindLabel(bs){return(bs||[]).map(b=>b[0]==='b'?'Button '+b[1]:b[0]==='a'?'Axis '+b[1]+(b[2]>0?'+':'−'):'Hat '+b[2].toUpperCase()).join(', ')||'Not set'}
function openSetup(withHelp){style();closeSetup();const t=document.getElementById('padToast');if(t)t.hidden=true;const m=document.createElement('div');m.id='padModal';m.setAttribute('role','dialog');m.setAttribute('aria-label','Controller setup');document.body.appendChild(m);render(withHelp)}
function closeSetup(){const m=document.getElementById('padModal');if(m)m.remove();listening=null;liveRows=null;setFocus(null)}
let pick=0;
function render(withHelp){const m=document.getElementById('padModal');if(!m)return;const pads=padList(),P=prof(),keys=P.keys||{},help=P.help||{};
  const gp=pads[Math.min(pick,pads.length-1)],bs=gp?bindings(gp):null;
  const does=k=>help[k]||(keys[k]?'Key '+(keys[k]===' '?'Space':keys[k]):({up:'Move / pick',down:'Move / pick',left:'Move / pick',right:'Move / pick',a:'Tap / select (hold to drag)',b:'Back / close',start:'Start / play',select:'This screen',rt:keys.a?'Tap at cursor':''}[k]||''));
  m.innerHTML=`<div class="pm"><h2>🎮 Controller setup</h2>
  <p>${gp?'Click <b>Set</b> next to a button, then press that button on your controller. Saved on this device and used in every game.':'Plug in a controller and press any button on it. It will show up here.'}</p>
  ${pads.length>1?`<p><select id="padPick">${pads.map((p,i)=>`<option value="${i}"${i===pick?' selected':''}>${esc(p.id)}</option>`).join('')}</select></p>`:gp?`<p style="font-size:13px">${esc(gp.id)}${gp.mapping==='standard'?'':' · basic mode, mapping recommended'}</p>`:''}
  ${gp?`<table><tbody>${BTN.map(k=>`<tr data-k="${k}"><td class="k">${LABEL[k]}</td><td class="v">${esc(bindLabel(bs[k]))}${does(k)?' · '+esc(does(k)):''}</td><td style="text-align:right"><button type="button" data-set="${k}">Set</button></td></tr>`).join('')}</tbody></table>`:''}
  <p style="font-size:13px;margin-top:10px">The right stick always moves the slice cursor. ${P.name?esc(P.name)+' uses the keys listed.':''}</p>
  <div class="row">${gp?'<button type="button" id="padReset">Reset to default</button>':''}${window.PAD_SETUP_URL&&!location.pathname.endsWith(window.PAD_SETUP_URL)?`<a href="${window.PAD_SETUP_URL}"><button type="button">Full setup page</button></a>`:''}<button type="button" class="pri" data-close id="padDone">Done</button></div></div>`;
  liveRows={};m.querySelectorAll('tr[data-k]').forEach(r=>liveRows[r.dataset.k]=r);
  m.onclick=e=>{if(e.target===m)closeSetup()};
  m.querySelector('#padDone').onclick=closeSetup;
  const pk=m.querySelector('#padPick');if(pk)pk.onchange=()=>{pick=+pk.value;render()};
  const rs=m.querySelector('#padReset');if(rs)rs.onclick=()=>{const all=loadMaps();delete all[padKey(gp)];saveMaps(all);render()};
  m.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{if(listening)return;const pads2=padList(),g=pads2[Math.min(pick,pads2.length-1)];if(!g)return;
    b.textContent='Press it now…';b.classList.add('wait');listening={k:b.dataset.set,idx:g.index,base:{b:g.buttons.map(x=>x.pressed||x.value>.5),a:[...g.axes]},t:NOW(),btn:b}});
  start()}
function listenTick(pads){const L=listening,g=pads.find(p=>p.index===L.idx);if(!g)return;const now=NOW();if(now-L.t>8000){listening=null;render();return}if(now-L.t<200)return;
  let got=null;g.buttons.forEach((x,i)=>{const on=x.pressed||x.value>.5;if(on&&!L.base.b[i]&&!got)got=['b',i]});
  if(!got)g.axes.forEach((v,i)=>{const d=v-L.base.a[i];if(got)return;if(i===9&&g.mapping!=='standard'&&Math.abs(v)<=1.05&&L.base.a[i]>1.05){const dirs=['u','r','d','l'].filter(dd=>hat(v,dd));if(dirs.length===1)got=['h',9,dirs[0]];return}if(Math.abs(d)>.6&&Math.abs(v)>.5)got=['a',i,v>0?1:-1]});
  if(got){const all=loadMaps(),pk=padKey(g),cur=all[pk]||{};// remove this input from other buttons, then set
    Object.keys(cur).forEach(k=>cur[k]=cur[k].filter(b=>JSON.stringify(b)!==JSON.stringify(got)));cur[L.k]=[got];all[pk]=cur;saveMaps(all);
    listening=null;BTN.forEach(k=>prev[k]=1);// ignore the press that was just captured
    const next=BTN[BTN.indexOf(L.k)+1];render();if(next&&L.chain!==false){}}}
function updateLive(S){if(!liveRows)return;BTN.forEach(k=>{const r=liveRows[k];if(r)r.classList.toggle('lit',S[k]>.5)})}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
window.Pad={debug:()=>({menu:menuMode(),running:!!raf,keys:Object.assign({},held)}),openSetup,closeSetup,connected:()=>padList().length>0,bindings:()=>{const g=padList()[0];return g?bindings(g):null}};
})();
