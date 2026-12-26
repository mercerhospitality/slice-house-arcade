/* Shared kit for the Slice House driving games: input, sound, loop, adaptive detail, low-poly builder.
   Plain script, needs three.min.js first. Everything hangs off window.K. */
(function(){
const K=window.K={};
const $=K.$=s=>document.querySelector(s);
const clamp=K.clamp=(v,a,b)=>v<a?a:v>b?b:v;
K.lerp=(a,b,t)=>a+(b-a)*t;
K.wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
K.rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
K.store={get(k,d){try{const v=localStorage.getItem('shDrive.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('shDrive.'+k,JSON.stringify(v))}catch(e){}}};
K.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const opt=K.opt=Object.assign({music:true,sound:true,swap:false,autogas:false,shake:true,tilt:false},K.store.get('opt',{}));opt.tilt=false;
K.saveOpt=()=>{K.store.set('opt',opt);document.body.dataset.swap=opt.swap?1:0;K.volume()};

/* ================= INPUT =================
   One set of numbers whatever the player holds: steer -1..1, gas 0..1, brake 0..1, act (drift / drop). */
const I=K.input={steer:0,gas:0,brake:0,act:false,hit:false,raw:0};
const keys=new Set(),T={steer:0,gas:0,brake:0,act:false};
let mode=matchMedia('(pointer:coarse)').matches?'touch':'keys';
K.mode=()=>mode;
function setMode(m){if(m===mode)return;mode=m;document.body.dataset.mode=m;K.onmode&&K.onmode(m)}
const NAME={arrowleft:'L',a:'L',arrowright:'R',d:'R',arrowup:'G',w:'G',arrowdown:'B',s:'B',' ':'A',shift:'A',rt:'G',lt:'B'};let stdPad=false; // triggers come in as keys only from pads the browser can't read in analog
K.playing=()=>false; // the game replaces this
K.typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||''); // a name typed into a score box is not driving
/* the page around the game can listen for this to keep a leaderboard */
K.score=(game,score)=>dispatchEvent(new CustomEvent('arcade-score',{detail:{game,score}}));
addEventListener('keydown',e=>{if(K.typing(e))return;const k=e.key.toLowerCase();setMode(e.isTrusted?'keys':'pad');
  if(!K.playing())return;
  if(stdPad&&(k==='rt'||k==='lt'))return;if(NAME[k]){e.preventDefault();if(NAME[k]==='A'&&!e.repeat&&!keys.has(k))I.hit=true;keys.add(k)}
  else if(!e.repeat&&K.onkey)K.onkey(k,e)});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
const has=n=>{for(const k of keys)if(NAME[k]===n)return true;return false};
K.release=()=>{keys.clear();T.steer=T.gas=T.brake=0;T.act=false;ptr.clear();I.steer=I.gas=I.brake=I.raw=0;I.act=I.hit=false;paintCtl()};
const ptr=new Map(); // pointerId -> {zone}
let S,P,PB={};
function buildControls(labels){const c=document.createElement('div');c.id='ctl';
  c.innerHTML='<div id="steer" aria-label="Steer left or right"><b><svg viewBox="0 0 20 20"><path d="M15 1v18L2 10z"/></svg></b><b><svg viewBox="0 0 20 20"><path d="M5 1v18l13-9z"/></svg></b><i></i></div><div id="ped"><button class="d" tabindex="-1">'+labels.act+'</button><button class="b" tabindex="-1">'+labels.brake+'</button><button class="g" tabindex="-1">'+labels.gas+'</button></div>';
  $('#app').appendChild(c);S=$('#steer');P=$('#ped');PB={gas:P.querySelector('.g'),brake:P.querySelector('.b'),act:P.querySelector('.d')};
  const down=(el,zone)=>el.addEventListener('pointerdown',e=>{e.preventDefault();ptr.set(e.pointerId,{zone,x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch(_){}setMode('touch');read()});
  down(S,'s');down(P,'p');
  for(const el of[S,P]){el.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(p){p.x=e.clientX;p.y=e.clientY;read()}});
    for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,e=>{if(ptr.delete(e.pointerId))read()})}}
/* The steering pad is analog: how far the thumb is from the middle. The pedals follow the thumb, so it can slide from gas to brake. */
function read(){let st=0,g=0,b=0,a=false;
  for(const p of ptr.values()){if(p.zone==='s'){const r=S.getBoundingClientRect(),d=(p.x-r.left-r.width/2)/(r.width*.36);st=Math.abs(d)<.12?0:clamp(d,-1,1)}
    else{let best=null,bd=1e9;for(const k in PB){const r=PB[k].getBoundingClientRect();if(!r.width)continue;const d=Math.hypot(p.x-r.left-r.width/2,p.y-r.top-r.height/2)-r.width/2;if(d<bd){bd=d;best=k}}
      if(bd<46){if(best==='gas')g=1;if(best==='brake')b=1;if(best==='act')a=true}}}
  if(a&&!T.act&&K.playing())I.hit=true;T.steer=st;T.gas=g;T.brake=b;T.act=a;paintCtl()}
function paintCtl(){if(!S)return;const s=S.children;s[0].classList.toggle('on',T.steer<0);s[1].classList.toggle('on',T.steer>0);s[2].style.transform='translateX('+T.steer*60+'px)';for(const k in PB)PB[k].classList.toggle('on',!!T[k])}
K.controls=buildControls;K.pedals=m=>{P.className=m==='act'?'solo':m==='drive'?'noact':''};
/* signs are painted on canvases, so wait for the lettering (a few seconds at most) */
K.boot=fn=>{const w=ms=>new Promise(r=>setTimeout(r,ms));Promise.race([Promise.all(['20px Bowlby','700 20px "Courier Prime"','20px Marker'].map(f=>document.fonts.load(f))),w(3500)]).catch(()=>{}).then(fn)};K.showControls=v=>$('#ctl').classList.toggle('on',v);K.label=(k,t)=>{if(PB[k]&&PB[k].textContent!==t)PB[k].textContent=t};
/* direct read of the stick and triggers so a controller steers in analog (buttons come through gamepad.js as keys, so remapping still works) */
function pad(){let o=null;stdPad=false;try{for(const g of navigator.getGamepads?navigator.getGamepads():[]){if(!g||g.mapping!=='standard')continue;stdPad=true;const x=g.axes[0]||0,dz=.16,v=Math.abs(x)<dz?0:Math.sign(x)*(Math.abs(x)-dz)/(1-dz);const val=i=>{const b=g.buttons[i];return b?b.value:0};
    if(v||val(6)>.06||val(7)>.06)setMode('pad');o={s:Math.sign(v)*Math.pow(Math.abs(v),1.35),rt:val(7),lt:val(6)};if(v)break}}catch(e){}return o}
/* optional tilt: off by default, level is wherever the player holds it when it is switched on */
let tiltV=0,tiltZero=null,tiltSeen=false;
const angOf=e=>{const a=(screen.orientation&&screen.orientation.angle)||window.orientation||0;return a===90?e.beta:a===-90||a===270?-e.beta:a===180?-e.gamma:e.gamma};
function onTilt(e){if(e.gamma==null)return;tiltSeen=true;const v=angOf(e);if(tiltZero==null)tiltZero=v;const d=v-tiltZero;tiltV=Math.abs(d)<2.5?0:clamp((d-Math.sign(d)*2.5)/22,-1,1)}
K.tilt=async on=>{if(!on){removeEventListener('deviceorientation',onTilt);opt.tilt=false;tiltV=0;return true}
  try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return false}catch(e){return false}
  tiltSeen=false;tiltZero=null;addEventListener('deviceorientation',onTilt);await new Promise(r=>setTimeout(r,600));if(!tiltSeen){removeEventListener('deviceorientation',onTilt);return false}opt.tilt=true;return true};
K.recenter=()=>{tiltZero=null};
let ramp=0;
K.readInput=dt=>{const g=pad(),k=(has('R')?1:0)-(has('L')?1:0);
  // keys and D-pad ease in so a tap is a nudge and a hold is full lock
  if(k)ramp=clamp(ramp+k*dt*(ramp*k<0?14:5.5),-1,1);else ramp=Math.abs(ramp)<dt*9?0:ramp-Math.sign(ramp)*dt*9;
  let s=T.steer||(g&&g.s)||0;if(!s)s=ramp;if(!s&&opt.tilt)s=tiltV;I.steer=clamp(s,-1,1);
  I.gas=Math.max(T.gas,has('G')?1:0,g?g.rt:0);I.brake=Math.max(T.brake,has('B')?1:0,g?g.lt:0);
  I.act=T.act||has('A');if(opt.autogas&&!I.brake)I.gas=1;return I};
/* never keep a pedal down after a call, app switch or turn of the device */
for(const t of['blur','pagehide','orientationchange'])addEventListener(t,()=>K.release());
document.addEventListener('visibilitychange',()=>{K.release();if(document.hidden)K.onhide&&K.onhide();K.volume()});
addEventListener('blur',()=>K.onhide&&K.onhide());
for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(!e.target.closest||!e.target.closest('.overlay,button,a'))e.cancelable&&e.preventDefault()},{passive:false});
for(const t of['gesturestart','gesturechange','dblclick','contextmenu','selectstart','dragstart'])document.addEventListener(t,e=>e.preventDefault());
const PR={touch:{gas:'GAS',brake:'BRAKE',steer:'the arrows'},keys:{gas:'<kbd>↑</kbd>',brake:'<kbd>↓</kbd>',steer:'<kbd>←</kbd> <kbd>→</kbd>',act:'<kbd>Space</kbd>',pause:'<kbd>P</kbd>',again:'<kbd>R</kbd>'},pad:{gas:'<kbd>A</kbd> or <kbd>RT</kbd>',brake:'<kbd>B</kbd> or <kbd>LT</kbd>',steer:'the stick or D-pad',act:'<kbd>X</kbd> or <kbd>RB</kbd>',pause:'<kbd>Start</kbd>',again:'<kbd>Y</kbd>'}};
K.prompt=n=>(PR[mode][n])||(PB[n]?PB[n].textContent:'');
window.PAD_PROFILE={name:document.title,keys:{left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',a:'w',rt:'rt',b:'s',lt:'lt',x:' ',r:' ',l:' ',y:'r',start:'p'},help:{a:'Gas',rt:'Gas (analog)',b:'Brake / reverse',lt:'Brake / reverse',x:'Drift / drop',r:'Drift / drop',l:'Drift / drop',y:'Retry',start:'Pause'}};

/* ================= SOUND ================= */
let ac=null,master,mus,sfx,el=null,eng=null,skid=null;const buf={};
K.audio=()=>{if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{ac=new A()}catch(e){return}
  master=ac.createGain();const lim=ac.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=6;lim.ratio.value=12;lim.attack.value=.004;lim.release.value=.18;master.connect(lim);lim.connect(ac.destination);mus=ac.createGain();sfx=ac.createGain();mus.connect(master);sfx.connect(master);K.volume();
  for(const n of K.sounds||[])fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>{});
  if(K.song){el=new Audio('snd/'+K.song+'.mp3');el.loop=true;try{ac.createMediaElementSource(el).connect(mus)}catch(e){}el.play().catch(()=>{})}
  carSound()};
/* Car sound. Three steady engine loops (idle, cruising, flat out) are mixed by revs, so the tone changes instead of one note sliding up and down.
   The loops are made here. To use recordings, put steady loops in snd/ and name them in K.car.files, for example {idle:'car-idle',low:'car-low',high:'car-high',skid:'car-skid',start:'car-start'}. Any slot left out keeps the built-in sound.
   skid can be a list, and the skids then take turns. K.car.others names one loop for each kind of vehicle nearby, for example {cart:'cart',pickup:'truck',van:'van',sedan:'car'}; a kind left out stays silent. */
const REVS=[0,.38,.9];
function firing(rpm,secs){const sr=ac.sampleRate,per=sr/(rpm/30),n=Math.max(4,Math.round(secs*rpm/120)*4),len=Math.round(n*per),b=ac.createBuffer(1,len,sr),d=b.getChannelData(0),C=K.car,p=C.pitch,L=Math.round(sr*.055),tpl=new Float32Array(L);
  // one cylinder firing: a soft thump that rings through the exhaust
  for(let i=0;i<L;i++){const t=i/sr,at=Math.min(1,t/.0012);tpl[i]=at*(Math.sin(6.283*88*p*t)*Math.exp(-t*62)+.62*Math.sin(6.283*196*p*t+.5)*Math.exp(-t*85)+.34*Math.sin(6.283*415*p*t+1)*Math.exp(-t*130)+.12*Math.sin(6.283*890*p*t)*Math.exp(-t*210))}
  const cyl=[1,.97,.99,.96];let z=0; // nearly even: uneven cylinders turn into a rattle on small speakers
  for(let e=0;e<n;e++){const o=Math.round(e*per+(Math.random()-.5)*per*.012),g=cyl[e%4]*(.98+Math.random()*.04);for(let i=0;i<L;i++)d[(o+i+len)%len]+=tpl[i]*g}
  for(let i=0;i<len;i++){z+=(Math.random()*2-1-z)*.12;d[i]+=z*.09*Math.sin(Math.PI*i/len)}
  let m=0,s=0;for(let i=0;i<len;i++)m+=d[i]/len;for(let i=0;i<len;i++){d[i]-=m;s+=d[i]*d[i]}s=.2/Math.sqrt(s/len);for(let i=0;i<len;i++)d[i]*=s;return b}
/* any recording becomes a loop without a click: quiet ends cut off, the last part faded into the first */
function seamless(src){const d=src.getChannelData(0),sr=src.sampleRate;let a=0,z=d.length-1;while(a<z&&Math.abs(d[a])<.01)a++;while(z>a&&Math.abs(d[z])<.01)z--;const f=Math.min(Math.round(sr*.25),(z-a)>>2),n=z-a-f;if(n<sr*.2)return null;
  const b=ac.createBuffer(1,n,sr),o=b.getChannelData(0);let s=0;for(let i=0;i<n;i++){o[i]=d[a+i];if(i<f){const w=i/f;o[i]=d[a+i]*Math.sqrt(w)+d[a+n+i]*Math.sqrt(1-w)}s+=o[i]*o[i]}s=.2/Math.sqrt(s/n||1);for(let i=0;i<n;i++)o[i]*=s;return b}
function carSound(){const C=K.car=Object.assign({pitch:1,idle:850,red:5200,gears:[8,15,23,33],vol:1,files:{}},K.car),F=C.files;
  const loop=(b,to)=>{const n=ac.createBufferSource();n.buffer=b;n.loop=true;n.connect(to);n.start();return n};
  const swap=(name,put)=>name&&fetch('snd/'+name+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>ac.decodeAudioData(b)).then(put).catch(()=>{});
  const f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.value=600;f.Q.value=.3;g.gain.value=0;f.connect(g);g.connect(sfx);
  const L=REVS.map((at,i)=>{const lg=ac.createGain(),rpm=C.idle+at*(C.red-C.idle),o={at,rpm,g:lg};lg.gain.value=i?0:1;lg.connect(f);o.n=loop(firing(rpm,1.6),lg);
    swap(F[['idle','low','high'][i]],b=>{const s=seamless(b);if(!s)return;o.n.stop();o.n=loop(s,lg)});return o});
  // road and wind: a soft hush that grows with speed. Tyres: two squeaky notes inside a little noise
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const rf=ac.createBiquadFilter(),rg=ac.createGain();rf.type='lowpass';rf.frequency.value=300;rg.gain.value=0;loop(nb,rf);rf.connect(rg);rg.connect(sfx);
  const sg=ac.createGain();sg.gain.value=0;sg.connect(sfx);let S=[[760,14,1.5],[1130,18,1.1],[1500,.8,.12]].map(([hz,q,v])=>{const bf=ac.createBiquadFilter(),bg=ac.createGain();bf.type='bandpass';bf.frequency.value=hz;bf.Q.value=q;bg.gain.value=v;const n=loop(nb,bf);bf.connect(bg);bg.connect(sg);return{n,bf,bg,hz}});
  const clips=[];for(const n of[].concat(F.skid||[]))swap(n,b=>{const s=seamless(b);if(!s)return;if(!clips.length){S.forEach(o=>{o.n.stop();o.bg.disconnect()});S=skid.S=[]}clips.push(s)});
  for(const q in C.others||{})swap(C.others[q],b=>{const s=seamless(b);if(!s)return;const n=ac.createGain();n.gain.value=0;n.connect(sfx);near[q]={g:n,n:loop(s,n),v:0}});
  if(F.start)swap(F.start,b=>buf.carstart=b);
  skid={g:sg,S,clips,i:-1,on:0,n:null};eng={L,f,g,rf,rg,rev:0,gear:0,sh:0,calm:0,t:ac.currentTime,C}}
for(const t of['pointerup','touchend','click','keydown'])addEventListener(t,()=>K.audio(),true);
K.volume=()=>{if(!ac)return;const off=document.hidden;mus.gain.value=opt.music&&!off?.34:0;sfx.gain.value=opt.sound&&!off?1:0;if(el){if(off||!opt.music)el.pause();else el.play().catch(()=>{})}};
K.duck=v=>{if(ac&&opt.music)mus.gain.setTargetAtTime(v?.14:.34,ac.currentTime,.15)};
/* the same sound never starts twice within a moment, so a scrape along a wall is one crash and not a pile of them */
const last={},GAP={crash:.28,screech:.5,splat:.22,clank:.2};
K.play=(n,v=.6,rate=1)=>{if(!ac||!buf[n]||ac.currentTime-(last[n]==null?-9:last[n])<(GAP[n]||.08))return;last[n]=ac.currentTime;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf[n];s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(sfx);s.start()};
K.tone=(f,d=.12,type='triangle',v=.16,when=0,to)=>{if(!ac)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+d+.02)};
/* speed in metres a second, gas 0 to 1. The car changes gear by itself: revs climb, dip and climb again, and always take a moment to get there */
K.engine=(v,gas,vol,air)=>{if(!eng||ac.state!=='running')return;const E=eng,C=E.C,t=ac.currentTime,dt=Math.min(.1,Math.max(0,t-E.t)),G=C.gears;E.t=t;v=Math.abs(v);
  if(!vol){E.g.gain.setTargetAtTime(0,t,.05);E.rg.gain.setTargetAtTime(0,t,.05);E.rev=E.gear=E.sh=E.calm=0;return}
  E.sh=Math.max(0,E.sh-dt);if(!E.sh&&!air){if(E.gear<G.length-1&&v>G[E.gear]*.93){E.gear++;E.sh=.22}else if(E.gear&&v<G[E.gear-1]*.72){E.gear--;E.sh=.12}}
  const pull=E.sh>0?0:gas;let to=.95*v/G[E.gear];if(E.gear===0)to=Math.max(to,pull*.34);if(air)to=Math.max(to,.35+pull*.6);to=Math.min(1,to+pull*.05);
  E.rev+=(to-E.rev)*(1-Math.exp(-dt/(to>E.rev?.13:.2)));const r=E.rev;
  // holding one speed for a while settles the engine down, so a long straight never drones
  E.calm=Math.abs(to-r)<.03&&v>3?Math.min(1,E.calm+dt/2.5):Math.max(0,E.calm-dt*2);
  const rpm=C.idle+r*(C.red-C.idle);let w=[0,0,0];if(r<REVS[1])w=[1-r/REVS[1],r/REVS[1],0];else{const q=Math.min(1,(r-REVS[1])/(REVS[2]-REVS[1]));w=[0,1-q,q]}
  E.L.forEach((o,i)=>{o.n.playbackRate.setTargetAtTime(Math.min(2.2,Math.max(.45,rpm/o.rpm)),t,.03);o.g.gain.setTargetAtTime(Math.sqrt(w[i]),t,.04)});
  E.f.frequency.setTargetAtTime(420+r*900+pull*900,t,.08);E.g.gain.setTargetAtTime(vol*C.vol*(.2+pull*.2+r*.06)*(.45+.55*Math.min(1,r/.18))*(1-.45*E.calm),t,.07);
  const s=Math.min(1,v/28);E.rf.frequency.setTargetAtTime(260+s*700,t,.1);E.rg.gain.setTargetAtTime(air?.01:vol*s*s*.06,t,.1)};
/* engines of the other vehicles: pass the distance in metres to the nearest one of each kind. Only recordings play here */
const near={};K.near=d=>{if(!ac||ac.state!=='running')return;for(const q in near){const o=near[q],m=d&&d[q],v=m!=null&&m<34?(1-m/34)**2*.5:0;if(Math.abs(v-o.v)>.004||!v&&o.v){o.v=v;o.g.gain.setTargetAtTime(v,ac.currentTime,.12)}}};
K.skids=()=>skid?skid.clips.length:0;K.sndInfo=()=>({skid:skid&&skid.i,on:skid&&skid.on,near:Object.fromEntries(Object.entries(near).map(([a,b])=>[a,+b.v.toFixed(2)]))});
K.skid=v=>{if(!skid||ac.state!=='running')return;const t=ac.currentTime;
  if(skid.clips.length){if(v&&!skid.on){skid.i=(skid.i+1)%skid.clips.length;if(skid.n)skid.n.stop();const n=skid.n=ac.createBufferSource();n.buffer=skid.clips[skid.i];n.loop=true;n.connect(skid.g);n.start();skid.off=0}if(v)skid.off=0;else if(skid.on&&!skid.off)skid.off=t;/* a short gap in one slide is still the same skid */skid.on=v||skid.on&&t-skid.off<.25?1:0;skid.g.gain.setTargetAtTime(v*.5,t,v?.04:.09);return}
  const wob=1+Math.sin(t*23)*.025+Math.sin(t*7.3)*.03;skid.g.gain.setTargetAtTime(v*.14,t,v?.05:.09);for(const o of skid.S)o.bf.frequency.setTargetAtTime(o.hz*wob*(.92+v*.1),t,.03)};
K.buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}try{for(const g of navigator.getGamepads())g&&g.vibrationActuator&&mode==='pad'&&g.vibrationActuator.playEffect('dual-rumble',{duration:ms*3,strongMagnitude:Math.min(1,ms/60),weakMagnitude:.4})}catch(e){}};

/* ================= VIEW + LOOP + ADAPTIVE DETAIL ================= */
K.view=()=>{const cv=$('#gl');let r;try{r=new THREE.WebGLRenderer({canvas:cv,antialias:(window.devicePixelRatio||1)<2,powerPreference:'high-performance'})}catch(e){return null}
  r.outputColorSpace=THREE.SRGBColorSpace;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;K.r=r;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();K.onhide&&K.onhide()});return r};
const PRS=[2,1.6,1.25,1,.75];
K.q={level:0,low:false};let qi=0,qLock=false,ema=16,slow=0,fast=0;
K.fit=()=>{const a=$('#app'),w=a.clientWidth,h=a.clientHeight;if(!w||!h)return;K.W=w;K.H=h;const tab=Math.min(w,h)>=600;document.body.dataset.tab=tab?1:0;
  // tablets get bigger controls, set further in and up where the hands hold the device
  const u=tab?1.32:h<400?.86:w<345?.74:w<440?.86:1;document.documentElement.style.setProperty('--u',u);
  K.r.setPixelRatio(Math.min(window.devicePixelRatio||1,PRS[qi]));K.r.setSize(w,h,false);K.onfit&&K.onfit(w,h)};
K.setQ=i=>{qi=clamp(i,0,PRS.length-1);K.q.level=qi;K.q.low=qi>=3;
  // smooth shadow edges read the shadow picture 17 times a pixel; slower devices get one clean read
  const st=qi>=2?THREE.BasicShadowMap:THREE.PCFShadowMap;if(K.r.shadowMap.type!==st){K.r.shadowMap.type=st;for(const m of[K.lam,K.grit,K.signMat])m.needsUpdate=true}
  K.fit();K.onq&&K.onq(qi)};
let lagRun=0,lagMs=0;function adapt(ms){
  // One long gap is a tab switch; three in a row is a struggling device.
  if(ms>200){if(++lagRun<3)return;ms=200}else lagRun=0;ema+=(ms-ema)*.06;if(ema>21)lagMs+=ms;else lagMs=0;
  if(lagMs>1500&&ms>45&&qi<PRS.length-1){lagMs=slow=0;ema=16;qLock=true;K.setQ(qi+1);return}
  if(ema>21){fast=0;if(++slow>40&&qi<PRS.length-1){slow=0;ema=16;K.setQ(qi+1);if(K._up)qLock=true}}else{slow=0;if(ema<17.6&&!qLock&&qi>0&&++fast>900){fast=0;K._up=1;K.setQ(qi-1)}}}
K.STEP=1/120;
K.run=(step,draw)=>{let last=0,acc=0;
  K.frame=now=>{let dt=(now-last)/1000;last=now;if(!(dt>0))dt=.016;if(!K.noAdapt)adapt(dt*1000);dt=Math.min(dt,.1);acc+=dt;let n=0;
    while(acc>=K.STEP&&n++<12){step(K.STEP);acc-=K.STEP}if(n>=12)acc=0;draw(acc/K.STEP,dt)};
  const loop=t=>{if(!K.stopLoop)K.frame(t);requestAnimationFrame(loop)};
  new ResizeObserver(()=>K.fit()).observe($('#app'));if(window.visualViewport)visualViewport.addEventListener('resize',()=>K.fit());K.setQ((navigator.hardwareConcurrency||8)<=3?2:(navigator.deviceMemory||8)<=3?2:1);requestAnimationFrame(loop)};

/* ================= LOW-POLY BUILDER: everything static is baked into a few meshes ================= */
const V=THREE.Vector3,col=new THREE.Color();
const C=K.C=c=>{if(Array.isArray(c))return c;col.set(c);return[col.r,col.g,col.b]}; // linear
K.mul=(c,f)=>C(c).map(v=>v*f);
K.mix=(a,b,t)=>{a=C(a);b=C(b);return a.map((v,i)=>v+(b[i]-v)*t)};
class Bld{constructor(){this.p=[];this.n=[];this.c=[];this.m=[1,0,0,0];this.st=[];this.y=0} // m: cos sin x z
  push(x,z,r=0,y=0){this.st.push([this.m,this.y]);const[c,s,X,Z]=this.m,c2=Math.cos(r),s2=Math.sin(r);this.m=[c*c2-s*s2,s*c2+c*s2,X+x*c+z*s,Z-x*s+z*c];this.y+=y;return this}
  pop(){[this.m,this.y]=this.st.pop();return this}
  at(x,z){const[c,s,X,Z]=this.m;return[X+x*c+z*s,Z-x*s+z*c]}
  tri(a,b,d,ca,cb=ca,cd=ca){const w=[a,b,d].map(q=>{const[x,z]=this.at(q[0],q[2]);return[x,q[1]+this.y,z]});const ux=w[1][0]-w[0][0],uy=w[1][1]-w[0][1],uz=w[1][2]-w[0][2],vx=w[2][0]-w[0][0],vy=w[2][1]-w[0][1],vz=w[2][2]-w[0][2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;w.forEach((q,i)=>{this.p.push(...q);this.n.push(nx,ny,nz);this.c.push(...[ca,cb,cd][i])})}
  quad(a,b,c,d,k,k2=k){this.tri(a,b,c,k,k,k2);this.tri(a,c,d,k,k2,k2)} // a,b = low edge, c,d = high edge
  /* box standing on y, centred on x,z. top: scale of the top face (taper). ao darkens the foot. */
  box(x,y,z,w,h,d,c,o={}){c=C(c);const f=o.ao==null?.8:o.ao,lo=c.map(v=>v*f),tx=(o.tx==null?1:o.tx)*w/2,tz=(o.tz==null?1:o.tz)*d/2,sx=o.sx||0,sz=o.sz||0;w/=2;d/=2;
    const A=[x-w,y,z-d],B=[x+w,y,z-d],E=[x+w,y,z+d],F=[x-w,y,z+d],a=[x-tx+sx,y+h,z-tz+sz],b=[x+tx+sx,y+h,z-tz+sz],e=[x+tx+sx,y+h,z+tz+sz],g=[x-tx+sx,y+h,z+tz+sz];
    this.quad(F,E,e,g,lo,c);this.quad(E,B,b,e,lo,c);this.quad(B,A,a,b,lo,c);this.quad(A,F,g,a,lo,c);const t=o.top?C(o.top):c;this.quad(g,e,b,a,t);if(o.bot)this.quad(A,B,E,F,lo);return this}
  gable(x,y,z,w,h,d,c,wall){c=C(c);wall=C(wall||c);w/=2;d/=2;const l=[x-w,y,z+d],r=[x+w,y,z+d],L=[x-w,y,z-d],R=[x+w,y,z-d],p=[x-w,y+h,z],q=[x+w,y+h,z],dk=K.mul(c,.88);this.quad(l,r,q,p,dk,c);this.quad(R,L,p,q,dk,c);this.tri(r,R,q,wall);this.tri(L,l,p,wall);return this}
  hip(x,y,z,w,h,d,c,k=.35){c=C(c);w/=2;d/=2;const l=[x-w,y,z+d],r=[x+w,y,z+d],L=[x-w,y,z-d],R=[x+w,y,z-d],e=Math.max(0,w-d*(1-k)-.1),p=[x-e,y+h,z],q=[x+e,y+h,z],dk=K.mul(c,.84);this.quad(l,r,q,p,dk,c);this.quad(R,L,p,q,dk,c);this.tri(r,R,q,dk,dk,c);this.tri(L,l,p,dk,dk,c);return this}
  cyl(x,y,z,r,h,c,o={}){c=C(c);const n=o.n||7,r2=o.r2==null?r:o.r2,lo=K.mul(c,o.ao||.8),sx=o.sx||0,sz=o.sz||0,t=o.top?C(o.top):c;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(R,q,Y,s)=>[x+Math.cos(q)*R+s*sx,Y,z-Math.sin(q)*R+s*sz];
      if(r2>0){this.quad(p(r,a,y,0),p(r,b,y,0),p(r2,b,y+h,1),p(r2,a,y+h,1),lo,c);this.tri([x+sx,y+h,z+sz],p(r2,a,y+h,1),p(r2,b,y+h,1),t)}else this.tri(p(r,a,y,0),p(r,b,y,0),[x+sx,y+h,z+sz],lo,lo,c)}return this}
  /* wheel / log lying along x */
  log(x,y,z,r,w,c,hub,n=10){c=C(c);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(X,q,R=r)=>[X,y+Math.sin(q)*R,z+Math.cos(q)*R];this.quad(p(x+w/2,a),p(x+w/2,b),p(x-w/2,b),p(x-w/2,a),c);
      for(const s of[1,-1]){const X=x+s*w/2,o=[X,y,z],h=C(hub||c);const A=p(X,a),B=p(X,b);s>0?this.tri(o,B,A,h,c,c):this.tri(o,A,B,h,c,c)}}return this}
  blob(x,y,z,r,c,o={}){c=C(c);const sy=o.sy||1,rows=o.rows||4,n=o.n||7,dk=K.mul(c,.66);const p=(i,j)=>{const v=i/rows*Math.PI,u=(j+(i%2)*.5)/n*6.2832,k=r*(1+(o.j||0)*Math.sin(j%n*5.3+i*3.1+x));return[x+Math.sin(v)*Math.cos(u)*k,y-Math.cos(v)*r*sy,z-Math.sin(v)*Math.sin(u)*k]},s=i=>K.mix(dk,c,Math.min(1,i/rows*1.25));
    for(let i=0;i<rows;i++)for(let j=0;j<n;j++){const a=p(i,j),b=p(i,j+1),d=p(i+1,j+1),e=p(i+1,j);if(i===0)this.tri(a,d,e,s(0),s(1),s(1));else if(i===rows-1)this.tri(a,b,e,s(i),s(i),s(i+1));else this.quad(a,b,d,e,s(i),s(i+1))}return this}
  flat(x,z,w,d,y,c,r=0){c=C(c);this.push(x,z,r);w/=2;d/=2;this.quad([-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d],c);return this.pop()}
  disc(x,z,r,y,c,n=16,r0=0){c=C(c);for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(R,q)=>[x+Math.cos(q)*R,y,z-Math.sin(q)*R];r0?this.quad(p(r,a),p(r,b),p(r0,b),p(r0,a),c):this.tri([x,y,z],p(r,a),p(r,b),c)}return this}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(this.c),3));g.computeBoundingSphere();return g}
  mesh(o={}){const m=new THREE.Mesh(this.geo(),o.basic?K.basic:o.live?K.lam:K.grit);m.castShadow=o.cast!==false&&!o.basic;m.receiveShadow=!o.basic;if(!o.live){m.matrixAutoUpdate=false}return m}}
K.Bld=Bld;K.lam=new THREE.MeshLambertMaterial({vertexColors:true,shadowSide:THREE.DoubleSide});K.basic=new THREE.MeshBasicMaterial({vertexColors:true});
/* a small tiling grain picture over everything that never moves: tarmac, grass and stucco instead of flat colour */
{const N=64,d=new Uint8Array(N*N*4),r=K.rng(64),at=(g,n,x,y)=>g[((y+n)%n)*n+(x+n)%n],lerp=K.lerp,lay=n=>{const g=Array.from({length:n*n},r);return(x,y)=>{const u=x/N*n,v=y/N*n,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return lerp(lerp(at(g,n,i,j),at(g,n,i+1,j),a),lerp(at(g,n,i,j+1),at(g,n,i+1,j+1),a),b)}},big=lay(5),mid=lay(16),fine=lay(64);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=clamp((big(x,y)*.4+mid(x,y)*.32+fine(x,y)*.28-.5)*1.7+.5,0,1)*255;d.set([v,v,v,255],(y*N+x)*4)}
  const t=new THREE.DataTexture(d,N,N);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  K.grit=K.lam.clone();K.grit.onBeforeCompile=s=>{s.uniforms.grit={value:t};s.vertexShader='varying vec3 vG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=abs(normal.y)>.7?vec3(position.xz*.105,.34):vec3((position.x+position.z)*.13,position.y*.13,.15);');s.fragmentShader='uniform sampler2D grit;varying vec3 vG;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.+(texture2D(grit,vG.xy).r-.5)*vG.z;')}}
/* one shared picture sheet for every sign, drawn once */
const AT=1024;K.sheet=document.createElement('canvas');K.sheet.width=K.sheet.height=AT;const X=K.sheet.getContext('2d');let ax=0,ay=0,ah=0;const gaps=[];
K.tex=new THREE.CanvasTexture(K.sheet);K.tex.colorSpace=THREE.SRGBColorSpace;K.tex.anisotropy=4;
K.signMat=new THREE.MeshLambertMaterial({map:K.tex,alphaTest:.45,emissive:'#ffffff',emissiveMap:K.tex,emissiveIntensity:.28});K.signLit=new THREE.MeshBasicMaterial({map:K.tex,alphaTest:.45});
K.art=(w,h,fn)=>{let r;const g=gaps.find(g=>g.w>=w&&g.h>=h);if(g){r={x:g.x,y:g.y,w,h};g.y+=h+4;g.h-=h+4}else{if(ax+w>AT){gaps.push({x:ax,y:ay,w:AT-ax,h:ah});ax=0;ay+=ah+4;ah=0}r={x:ax,y:ay,w,h};ax+=w+4;ah=Math.max(ah,h)}if(r.y+h>AT)console.warn('sign sheet is full');X.save();X.translate(r.x,r.y);X.beginPath();X.rect(0,0,w,h);X.clip();fn(X,w,h);X.restore();K.tex.needsUpdate=true;return r};
K.words=(txt,bg,fg,o={})=>Object.assign(K.art(o.w||256,o.h||64,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);if(o.edge){x.strokeStyle=o.edge;x.lineWidth=6;x.strokeRect(3,3,w-6,h-6)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let s=o.size||h*.6;do{x.font=o.font?o.font.replace('$',s):s+'px Bowlby,Impact,sans-serif';s-=2}while(x.measureText(txt).width>w-18&&s>8);x.fillText(txt,w/2,h/2+h*.04)}),{txt});
class Signs{constructor(){this.p=[];this.n=[];this.u=[]}
  /* picture r on a wall: centre x,y,z in builder b's current frame, size w,h, facing angle f (0 = +z); up=true lays it flat */
  add(b,r,x,y,z,w,h,f=0,up){const u0=r.x/AT,u1=(r.x+r.w)/AT,v1=1-r.y/AT,v0=1-(r.y+r.h)/AT,c=Math.cos(f),s=Math.sin(f);
    const q=[[-w/2,-h/2,u0,v0],[w/2,-h/2,u1,v0],[w/2,h/2,u1,v1],[-w/2,h/2,u0,v1]].map(([a,e,u,v])=>{const lx=up?x+a*c-e*s*1:x+a*c,lz=up?z-a*s-e*c:z-a*s,ly=up?y:y+e;const[X,Z]=b.at(lx,lz);return[X,ly+b.y,Z,u,v]});
    const[mc,ms]=b.m,nx=up?0:s,nz=up?0:c,N=[nx*mc+nz*ms,up?1:0,-nx*ms+nz*mc];for(const i of[0,1,2,0,2,3]){this.p.push(q[i][0],q[i][1],q[i][2]);this.n.push(...N);this.u.push(q[i][3],q[i][4])}}
  mesh(lit){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(this.n),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(this.u),2));const m=new THREE.Mesh(g,lit?K.signLit:K.signMat);m.receiveShadow=!lit;return m}}
K.Signs=Signs;
/* cut one big still mesh into map squares, so the parts behind the camera are skipped */
K.tiles=(m,size=110)=>{const g=m.geometry,at=Object.entries(g.attributes),p=g.attributes.position.array,cells={};for(let i=0;i<p.length;i+=9){const k=Math.floor((p[i]+p[i+3]+p[i+6])/3/size)+','+Math.floor((p[i+2]+p[i+5]+p[i+8])/3/size);(cells[k]||(cells[k]=[])).push(i/9)}
  return Object.values(cells).map(L=>{const h=new THREE.BufferGeometry();for(const[n,a]of at){const w=a.itemSize*3,o=new Float32Array(L.length*w);L.forEach((t,j)=>o.set(a.array.subarray(t*w,t*w+w),j*w));h.setAttribute(n,new THREE.BufferAttribute(o,a.itemSize))}h.computeBoundingSphere();const q=m.clone();q.geometry=h;return q})};
/* particles: one pooled instanced mesh, thinned out when the device struggles */
K.puffs=(scene,max=140)=>{const b=new Bld();b.blob(0,0,0,.5,'#ffffff',{rows:3,n:5});const g=b.geo();g.deleteAttribute('color');const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({emissive:0x333333}),max);m.frustumCulled=false;m.count=0;m.setColorAt(0,new THREE.Color(1,1,1));scene.add(m);const L=[];const M=new THREE.Matrix4();
  return{add(x,y,z,o){if(L.length>=(K.q.low?max*.35:max))return;L.push(Object.assign({x,y,z,vx:0,vy:0,vz:0,g:0,t:0,life:.6,s:.5,grow:1,c:new THREE.Color('#ffffff')},o))},
    burst(x,y,z,cols,n=18,sp=5){for(let i=0;i<(K.q.low?n/2:n);i++){const a=Math.random()*6.28,v=sp*(.4+Math.random());this.add(x,y,z,{vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:3+Math.random()*sp,g:14,life:.8+Math.random()*.5,s:.28+Math.random()*.2,grow:0,c:new THREE.Color(cols[i%cols.length])})}},
    step(dt){for(let i=L.length;i--;){const p=L[i];p.t+=dt;if(p.t>p.life){L[i]=L[L.length-1];L.pop();continue}p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.g&&p.y<.1){p.y=.1;p.vy*=-.35;p.vx*=.7;p.vz*=.7}}
      m.count=L.length;for(let i=0;i<L.length;i++){const p=L[i],k=p.t/p.life,s=p.s*(1+p.grow*k*1.6)*(k>.6?(1-k)/.4:1);M.makeScale(s,s,s);M.setPosition(p.x,p.y,p.z);m.setMatrixAt(i,M);m.setColorAt(i,p.c)}m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true},clear(){L.length=0;m.count=0}}};
/* settings rows, used on the pause card */
K.settings=box=>{const rows=[['music','Music'],['sound','Sound effects'],['autogas','Auto gas'],['swap','Swap sides (steer on the right)'],['shake','Camera shake'],['tilt','Tilt steering'],...(K.rows||[])];
  const draw=msg=>{box.innerHTML=rows.map(([k,n])=>'<button type="button" data-k="'+k+'" aria-pressed="'+!!opt[k]+'"><span>'+n+(k==='tilt'?'<br><small style="font-weight:400">'+(msg||(opt.tilt?'Level is how you held it just now':'Off unless you want it'))+'</small>':'')+'</span><b>'+(opt[k]?'On':'Off')+'</b></button>').join('')+(opt.tilt?'<button type="button" data-k="cal"><span>Set level again</span><b>Set</b></button>':'')};
  box.className='set';draw();box.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;let msg='';if(k==='cal'){K.recenter();msg='Level set'}else if(k==='tilt'){const on=!opt.tilt;if(!await K.tilt(on)&&on)msg='Not available on this device or page'}else{opt[k]=!opt[k];K.saveOpt()}draw(msg);const f=box.querySelector('[data-k='+k+']');f&&f.focus()}};
document.body.dataset.mode=mode;document.body.dataset.swap=opt.swap?1:0;
})();
