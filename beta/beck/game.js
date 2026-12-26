/* Slice Quest: Beck Avenue. The rules: moving, fighting, finding, saving, drawing. The people and errands are in story.js. */
'use strict';
const $=id=>document.getElementById(id),rnd=(a,b)=>a+Math.random()*(b-a),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,SAVE='sliceQuest.beck.1';
const LOOKS=[{sk:'#f0bc94',hr:'#6a3c20',hat:'cap',hc:'#d8301c',top:'#d8402c',pt:'#38488c'},{sk:'#8c5434',hr:'#2a1a18',hat:'cap',hc:'#d8301c',top:'#f0a828',pt:'#2c5c50',long:1},{sk:'#c88858',hr:'#2c2024',hat:'bow',hc:'#f8d040',top:'#2c98a0',pt:'#5c3c78',long:1},{sk:'#f8d0b0',hr:'#d88830',hat:'cap',hc:'#2c70b8',top:'#58a848',pt:'#6c4c30'}];
const TOPS={pepperoni:'Pepperoni',sausage:'Sausage',ham:'Ham',bacon:'Bacon',chicken:'Chicken',cheddar:'Cheddar',freshmozz:'Fresh mozzarella',gpepper:'Green pepper',onion:'Yellow onion',olive:'Black olive',mushroom:'White mushroom',jalapeno:'Jalapeño',tomato:'Tomato',pineapple:'Pineapple',basil:'Fresh basil'};
let P;                                                          /* the save: everything worth keeping */
const fresh=look=>({v:1,look,x:101*T+8,y:225*T,d:'d',hp:8,max:8,tips:0,items:[],cur:'',slices:[0,0,0,0,0,0],tops:{},f:{},room:'slice',rx:7*T,ry:8*T,time:0,track:'',deaths:0,togo:0,seen:{}});

/* ================= sound ================= */
const Snd={ac:null,muted:store.get('shBeta.mute')==='1',
 on(){if(!this.ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.ac=new A();this.out=a.createGain();this.out.gain.value=this.muted?0:.9;const c=a.createDynamicsCompressor();this.out.connect(c);c.connect(a.destination);const n=this.nb=a.createBuffer(1,a.sampleRate/2,a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})},
 t(f,d,to,type,vol,at){const a=this.ac;if(!a||a.state!=='running')return;const s=a.createOscillator(),g=a.createGain(),t=a.currentTime+(at||0);s.type=type||'square';s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol||.05,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(this.out);s.start(t);s.stop(t+d+.02)},
 n(d,f,to,vol,at){const a=this.ac;if(!a||a.state!=='running')return;const s=a.createBufferSource(),b=a.createBiquadFilter(),g=a.createGain(),t=a.currentTime+(at||0);s.buffer=this.nb;s.loop=true;b.type='bandpass';b.Q.value=.9;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(this.out);s.start(t);s.stop(t+d+.02)}};
const SF={swing(){Snd.n(.12,1400,3200,.12)},hit(){Snd.t(220,.09,90,'square',.07);Snd.n(.06,1800,600,.12)},clink(){Snd.t(1300,.08,900,'triangle',.08)},pop(){Snd.n(.16,900,200,.2);Snd.t(300,.14,80,'square',.05)},hurt(){Snd.t(330,.2,110,'sawtooth',.07)},coin(){Snd.t(988,.06,0,'square',.04);Snd.t(1319,.14,0,'square',.04,.06)},heart(){Snd.t(660,.08,0,'triangle',.09);Snd.t(880,.14,0,'triangle',.09,.08)},cut(){Snd.n(.09,3000,1200,.12)},boom(){Snd.n(.5,500,70,.5);Snd.t(110,.4,35,'sine',.3)},throw(){Snd.t(500,.18,900,'triangle',.05)},
 item(){[523,659,784,1047,1319].forEach((f,i)=>Snd.t(f,i===4?.5:.14,0,'square',.05,i*.1))},big(){[392,523,659,784,659,784,1047].forEach((f,i)=>{Snd.t(f,i===6?.9:.16,0,'square',.05,i*.13);Snd.t(f/2,i===6?.9:.16,0,'triangle',.08,i*.13)})},secret(){[784,740,622,440,415,659,831,1047].forEach((f,i)=>Snd.t(f,.12,0,'triangle',.07,i*.075))},door(){Snd.n(.12,400,150,.2)},talk(){Snd.t(420+Math.random()*120,.03,0,'square',.014)},menu(){Snd.t(660,.05,880,'square',.035)},splash(){Snd.n(.3,1400,400,.18)},bell(){Snd.t(1760,.25,0,'sine',.07);Snd.t(1760,.25,0,'sine',.06,.12)},push(){Snd.n(.22,180,120,.3)},die(){[440,415,392,370,349].forEach((f,i)=>Snd.t(f,.22,0,'triangle',.08,i*.17))}};
/* songs from the arcade's own shelf */
const SONGS=window.SONGS||{};
const Mus={a:null,cur:'',play(k){if(this.cur===k)return;this.cur=k;const u=SONGS[k];if(!u){if(this.a)this.a.pause();return}if(!this.a){this.a=new Audio();this.a.loop=true}const a=this.a;this.fix();a.src=u;a.volume=.34;a.muted=Snd.muted;a.play().catch(()=>{})},
 fix(){/* iPhones ignore volume on a song, so turn it down through the mixer */if(this.done||!Snd.ac)return;this.done=1;const t=new Audio();t.volume=.5;if(t.volume===.5)return;try{const n=Snd.ac.createMediaElementSource(this.a),g=this.g=Snd.ac.createGain();g.gain.value=.34;n.connect(g);g.connect(Snd.ac.destination)}catch(e){}},
 pause(){if(this.a)this.a.pause()},resume(){if(this.a&&this.cur&&SONGS[this.cur])this.a.play().catch(()=>{})}};
function setMute(m){Snd.muted=m;store.set('shBeta.mute',m?'1':'0');if(Snd.out)Snd.out.gain.value=m?0:.9;if(Mus.a)Mus.a.muted=m;for(const b of document.querySelectorAll('.snd'))b.textContent=m?'Sound: off':'Sound: on'}

/* ================= screen ================= */
const C=$('c'),X=C.getContext('2d');let VW=320,VH=224,SC=3;const lite=cv(8,8),LX=lite.getContext('2d');
function fit(){const r=C.parentNode.getBoundingClientRect(),d=window.devicePixelRatio||1,w=Math.max(200,r.width)*d,h=Math.max(200,r.height)*d,m=Math.min(w,h);const css=m/d,want=css>700?264:css>560?248:216;SC=Math.max(1,Math.round(m/want));VW=Math.ceil(w/SC);VH=Math.ceil(h/SC);C.width=VW;C.height=VH;C.style.width=VW*SC/d+'px';C.style.height=VH*SC/d+'px';lite.width=VW;lite.height=VH;X.imageSmoothingEnabled=false}
addEventListener('resize',fit);if(window.visualViewport)visualViewport.addEventListener('resize',fit);

/* ================= input ================= */
const K={},HELD=[];const KEYS={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',w:'u',s:'d',a:'l',d:'r',W:'u',S:'d',A:'l',D:'r',' ':'A',z:'A',Z:'A',j:'A',J:'A',Enter:'A',x:'B',X:'B',k:'B',K:'B',c:'C',C:'C',Tab:'C',q:'C',Q:'C',m:'M',M:'M',i:'M',I:'M',Escape:'P',p:'P',P:'P'};
const press={};                                                /* buttons pressed since the last frame */
addEventListener('keydown',e=>{const k=KEYS[e.key];if(!k||e.ctrlKey||e.metaKey||e.altKey)return;Snd.on();if(uiKey(k,e)){e.preventDefault();return}if(!playing())return;e.preventDefault();if(!K[k]&&!e.repeat)press[k]=1;K[k]=1});
addEventListener('keyup',e=>{const k=KEYS[e.key];if(k)K[k]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0});
const ST={id:null,x:0,y:0,dx:0,dy:0};
{const z=$('stick'),n=$('nub'),mv=e=>{let a=e.clientX-ST.x,b=e.clientY-ST.y;const l=Math.hypot(a,b),m=46;if(l>m){ST.x+=a*(1-m/l);ST.y+=b*(1-m/l);a*=m/l;b*=m/l}ST.dx=Math.abs(a)+Math.abs(b)<9?0:a/m;ST.dy=Math.abs(a)+Math.abs(b)<9?0:b/m;n.style.transform=`translate(${ST.x-n.parentNode.getBoundingClientRect().left}px,${ST.y-n.parentNode.getBoundingClientRect().top}px)`;n.firstElementChild.style.transform=`translate(${a}px,${b}px)`};
 z.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;e.preventDefault();ST.id=e.pointerId;ST.x=e.clientX;ST.y=e.clientY;n.classList.add('on');try{z.setPointerCapture(e.pointerId)}catch(x){}mv(e)});z.addEventListener('pointermove',e=>{if(e.pointerId===ST.id)mv(e)});
 const up=e=>{if(e.pointerId!==ST.id)return;ST.id=null;ST.dx=ST.dy=0;n.classList.remove('on')};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
 for(const[id,k]of[['ba','A'],['bb','B'],['bc','C']]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();Snd.on();b.classList.add('dn');try{b.setPointerCapture(e.pointerId)}catch(x){}if(playing()){press[k]=1;K[k]=1}});const u=()=>{b.classList.remove('dn');K[k]=0};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)}
 for(const t of['touchstart','touchmove'])$('play').addEventListener(t,e=>{if(e.cancelable&&!e.target.closest('.scroll,button,a,#dlg'))e.preventDefault()},{passive:false});
 for(const t of['contextmenu','gesturestart','dblclick','selectstart'])document.addEventListener(t,e=>{if(!e.target.closest||!e.target.closest('input,textarea'))e.preventDefault()});
 for(const t of['pointerdown','pointerup','touchend','click'])addEventListener(t,()=>Snd.on(),true)}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.pointerType==='pen')document.body.classList.add('touch')},true);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');

/* ================= the running game ================= */
let mode='title',room=null,E=[],FX=[],PK=[],SH=[],BM=[],clock=0,cam={x:0,y:0},pl={x:-999,y:-999,d:'d',hide:1},shakeT=0,fade=0,fadeTo=null,toast={s:'',t:0},street='',boss=null,freeze=0,busy=0,goalT=0,GOAL=null,getT=null;
const DV={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
const playing=()=>mode==='play'&&!busy&&!fadeTo;
const has=i=>P.items.includes(i),flag=k=>P.f[k];
const gridW=()=>room?room.w:WW,gridH=()=>room?room.h:WH;
const solid=(tx,ty)=>{if(tx<0||ty<0||tx>=gridW()||ty>=gridH())return 1;return room?room.s[ty*room.w+tx]:SOL[ty*WW+tx]};
/* can a w x h box stand with its feet centred at x,y? water: 0 never, 1 also, 2 only */
function open(x,y,w,h,water){for(const a of[x-w/2,x+w/2-1])for(const b of[y-h,y-1]){const s=solid(Math.floor(a/T),Math.floor(b/T));if(s===1||(s===2&&!water)||(s===0&&water===2))return false}return true}
function save(){P.x=pl.x;P.y=pl.y;P.d=pl.d;P.room=room?room.id:'';if(room){P.rx=pl.x;P.ry=pl.y;P.x=pl.ox;P.y=pl.oy}store.set(SAVE,JSON.stringify(P))}
const say1=(s,t=2.4)=>{toast={s:s.toUpperCase(),t}};
const puff=(x,y,cols,n=8,v=60)=>{for(let i=0;i<(RM?Math.min(n,4):n);i++){const a=Math.random()*TAU,q=v*(.4+Math.random());FX.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-20,t:.45+Math.random()*.25,c:cols[i%cols.length],s:1+(Math.random()*3|0)})}};
const float=(x,y,s,c)=>FX.push({x,y,vx:0,vy:-24,t:.9,txt:String(s).toUpperCase(),c:c||'#fff'});

/* ---- things lying about ---- */
function drop(x,y,k){PK.push({x,y,k,t:12,vy:-60,z:0,b:0})}
function loot(x,y,rich){const r=Math.random();if(P.hp<P.max&&r<.24)drop(x,y,'pep');else if(r<(rich?.95:.62))drop(x,y,rich&&Math.random()<.4||Math.random()<.06?'bill':'coin')}
function cutAt(tx,ty){if(room){const o=room.obs.find(o=>o.x===tx&&o.y===ty&&o.k==='J');if(o){room.obs.splice(room.obs.indexOf(o),1);room.s[ty*room.w+tx]=0;SF.pop();puff(tx*T+8,ty*T+8,['#c89858','#e0b878','#7a5028']);loot(tx*T+8,ty*T+12)}return}
 const o=OB.get(ty*WW+tx);if(!o)return;if(o.k==='bush'||o.k==='pot'||o.k==='flower'||o.k==='crate'){o.k==='pot'||o.k==='crate'?SF.pop():SF.cut();unob(tx,ty);cutList.push([tx,ty,o,clock+90]);puff(tx*T+8,ty*T+8,o.k==='bush'?['#48984a','#6cb858','#2f7038']:o.k==='flower'?['#f05848','#f8d048']:['#c89858','#e0b878','#7a5028'],7);if(o.k!=='flower')loot(tx*T+8,ty*T+12,o.k==='crate')}
 else if(['rock','crack','barr','lamp','post','car','lion','kettle','table'].includes(o.k)&&clinkT<=0){clinkT=.3;SF.clink()}}
const cutList=[];let clinkT=0;
function blast(x,y){SF.boom();shakeT=.35;FX.push({boom:1,x,y,t:.45,vx:0,vy:0});puff(x,y,['#fff','#f0e8d8','#d8c8a8','#fff8e8'],22,110);if('vibrate'in navigator)try{navigator.vibrate(40)}catch(e){}
 const tx=Math.floor(x/T),ty=Math.floor(y/T);if(!room)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const a=tx+i,b=ty+j,o=OB.get(b*WW+a);if(!o||Math.hypot(a*T+8-x,b*T+8-y)>34)continue;if(o.k==='crack'){if(o.big){for(let q=12;q<25;q++){const z=OB.get(240*WW+q);if(z&&z.k==='crack'){unob(q,240);puff(q*T+8,240*T+8,['#b8a89c','#8c7c74'],5)}}P.f.pier=1}else{unob(a,b);P.f['c'+a+'_'+b]=1}puff(a*T+8,b*T+8,['#b8a89c','#8c7c74','#585868'],10,90);SF.secret();save()}else cutAt(a,b)}else for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)cutAt(tx+i,ty+j);
 for(const e of E.slice())if(!e.npc&&Math.hypot(e.x-x,e.y-6-y)<38)hurtE(e,3,x,y,'bomb');if(Math.hypot(pl.x-x,pl.y-6-y)<20)hurtP(1,x,y)}

/* ---- creatures ---- */
const EK={bug:{hp:1,w:10,sp:30,dmg:1},crab:{hp:2,w:14,sp:42,dmg:1},gull:{hp:2,w:12,sp:70,dmg:1,fly:1},coon:{hp:3,w:14,sp:46,dmg:1},gator:{hp:3,w:26,sp:26,dmg:1,water:2}};
function mk(k,tx,ty,o){const d=EK[k]||{},e=Object.assign({k,x:tx*T+8,y:ty*T+14,hx:tx*T+8,hy:ty*T+14,hp:d.hp,w:d.w||16,sp:d.sp,dmg:d.dmg,fly:d.fly,water:d.water,vx:0,vy:0,t:Math.random()*2,st:'',inv:0,kx:0,ky:0,z:d.fly?14:0,d:1,an:Math.random()*4},o);E.push(e);return e}
function step(e,dt,vx,vy){const h=Math.min(10,e.w),nx=e.x+vx*dt,ny=e.y+vy*dt,ok=(a,b)=>(e.fly&&!e.walls)||open(a,b,Math.min(e.w,20),h,e.water||0);let m=0;if(ok(nx,e.y)){e.x=nx;m|=1}if(ok(e.x,ny)){e.y=ny;m|=2}return m}
function hurtE(e,n,x,y,how){if(e.inv>0||e.dead||e.npc)return false;
 if(e.guard&&e.guard(e,how)){SF.clink();e.inv=.25;float(e.x,e.y-34,'clink');return true}
 e.hp-=n;e.inv=e.boss?.35:.22;e.flash=.12;SF.hit();const a=Math.atan2(e.y-y,e.x-x),q=e.boss?40:170;e.kx=Math.cos(a)*q;e.ky=Math.sin(a)*q;puff(e.x,e.y-8,['#fff','#f8d048'],4,70);if(e.onhit)e.onhit(e,how);
 if(e.hp<=0){e.dead=1;if(e.boss){e.dead=0;bossDown(e);return true}SF.pop();puff(e.x,e.y-8,e.k==='gull'?['#fff','#d8dce8','#f0a020']:['#c0a080','#fff','#806040'],10);loot(e.x,e.y,e.k==='coon');E.splice(E.indexOf(e),1);if(e.gone)e.gone(e);if(e.spawn)e.spawn.at=clock+55}
 return true}
function hurtP(n,x,y){if(pl.inv>0||busy||mode!=='play')return;P.hp-=n;pl.inv=1.1;SF.hurt();shakeT=Math.max(shakeT,.15);if('vibrate'in navigator)try{navigator.vibrate(30)}catch(e){}const a=Math.atan2(pl.y-y,pl.x-x);pl.kx=Math.cos(a)*190;pl.ky=Math.sin(a)*190;pl.ride=0;pl.charge=0;
 if(P.hp<=0){if(P.togo){P.togo=0;P.hp=Math.min(P.max,8);SF.item();float(pl.x,pl.y-28,'to-go box!','#f8d048');pl.inv=2.5;return}P.hp=0;fallDown()}}

const AI={
 bug(e,dt){if(e.t<=0){e.t=rnd(.4,1.3);const a=Math.random()*TAU,n=dist(e,pl)<70&&Math.random()<.6?Math.atan2(pl.y-e.y,pl.x-e.x):a,s=Math.random()<.25?0:e.sp*(1+Math.random());e.vx=Math.cos(n)*s;e.vy=Math.sin(n)*s}if(step(e,dt,e.vx,e.vy)!==3)e.t=Math.min(e.t,.1);e.an+=dt*(e.vx?10:0)},
 crab(e,dt){const q=dist(e,pl);if(e.t<=0){e.t=rnd(.6,1.6);const near=q<90;e.vx=(near?Math.sign(pl.x-e.x):Math.random()<.5?-1:1)*e.sp*(near?1.6:1);e.vy=near?clamp(pl.y-e.y,-14,14):rnd(-8,8)}if(!(step(e,dt,e.vx,e.vy)&1))e.vx*=-1;e.an+=dt*9},
 gull(e,dt){const q=dist(e,pl);e.an+=dt*(e.st==='dive'?14:7);
  if(e.st==='dive'){step(e,dt,e.vx,e.vy);e.z=Math.max(2,e.z-dt*40);if(e.t<=0){e.st='up';e.t=1.2}}
  else if(e.st==='up'){e.z=Math.min(20,e.z+dt*26);step(e,dt,e.vx*.4,-30);if(e.t<=0)e.st=''}
  else if(e.st==='aim'){e.x+=Math.sin(clock*50)*.4;if(e.t<=0){const a=Math.atan2(pl.y-e.y,pl.x-e.x);e.vx=Math.cos(a)*130;e.vy=Math.sin(a)*130;e.st='dive';e.t=.85;Snd.t(900,.2,500,'sawtooth',.03)}}
  else{e.z=lerp(e.z,16,dt*3);const a=clock*.9+e.hx;if(q<100&&e.t<=0){e.st='aim';e.t=.45}else step(e,dt,(e.hx+Math.cos(a)*38-e.x)*1.5,(e.hy+Math.sin(a*1.3)*24-e.y)*1.5)}e.d=pl.x>e.x?1:-1},
 coon(e,dt){const q=dist(e,pl);if(e.t<=0){if(q<110){e.t=rnd(.7,1.2);const a=Math.atan2(pl.y-e.y,pl.x-e.x)+rnd(-.4,.4);e.vx=Math.cos(a)*e.sp*1.25;e.vy=Math.sin(a)*e.sp*1.25;if(q>44&&Math.random()<.35){SH.push({k:'trash',x:e.x,y:e.y-6,vx:Math.cos(a)*90,vy:Math.sin(a)*90,t:1.4,dmg:1});SF.throw()}}else{e.t=rnd(.6,1.6);const a=Math.random()*TAU,s=Math.random()<.4?0:e.sp*.6;e.vx=Math.cos(a)*s;e.vy=Math.sin(a)*s}}step(e,dt,e.vx,e.vy);e.an+=dt*(e.vx||e.vy?8:0)},
 gator(e,dt){const q=dist(e,pl);if(e.st==='snap'){step(e,dt,e.vx,e.vy);if(e.t<=0){e.st='';e.t=1.4;e.vx=e.vy=0}}else if(q<74&&e.t<=0&&pl.boat){e.st='snap';e.t=.6;const a=Math.atan2(pl.y-e.y,pl.x-e.x);e.vx=Math.cos(a)*95;e.vy=Math.sin(a)*95;SF.splash()}else{if(e.t<=0){e.t=rnd(1,2.5);const a=Math.random()*TAU;e.vx=Math.cos(a)*e.sp;e.vy=Math.sin(a)*e.sp*.6}step(e,dt,e.vx,e.vy)}if(e.vx)e.d=e.vx>0?1:-1;e.an+=dt*4}
};
/* ---- bosses: each one shows you what it will do first ---- */
const BOSS={
 coonK:{name:'Rocky, the trash bandit',hp:14,w:20,dmg:1,slice:0,
  ai(e,dt){const hard=e.hp<=7;e.an+=dt*8;if(e.st==='wait'){if(e.t<=0){e.st=Math.random()<.35&&hard?'toss':'wind';e.t=.6}}
   else if(e.st==='wind'){e.x+=Math.sin(clock*60)*.6;if(e.t<=0){const a=Math.atan2(pl.y-e.y,pl.x-e.x);e.vx=Math.cos(a)*(hard?175:145);e.vy=Math.sin(a)*(hard?175:145);e.st='dash';e.t=.75;SF.swing()}}
   else if(e.st==='dash'){if(step(e,dt,e.vx,e.vy)!==3||e.t<=0){e.st='tired';e.t=hard?.9:1.3;if(e.t>0)shakeT=.12}}
   else if(e.st==='toss'){if(e.t<=0){for(const d of[-.35,0,.35]){const a=Math.atan2(pl.y-e.y,pl.x-e.x)+d;SH.push({k:'trash',x:e.x,y:e.y-8,vx:Math.cos(a)*105,vy:Math.sin(a)*105,t:1.8,dmg:1})}SF.throw();e.st='tired';e.t=1}}
   else if(e.t<=0){e.st='wait';e.t=.35}},
  img:e=>crit('coon',e.st==='tired'?0:e.an|0,1),big:1.5},
 ghost:{name:'Old Vinegar',hp:16,w:18,dmg:1,slice:2,fly:1,walls:1,
  ai(e,dt){e.an+=dt*5;e.z=6+Math.sin(clock*3)*3;if(e.st==='wait'){const a=Math.atan2(pl.y-e.y,pl.x-e.x);step(e,dt,Math.cos(a)*30,Math.sin(a)*30);if(e.t<=0){e.st='wind';e.t=.55}}
   else if(e.st==='wind'){if(e.t<=0){const n=e.hp<=8?5:3;for(let i=0;i<n;i++){const a=Math.atan2(pl.y-10-e.y,pl.x-e.x)+(i-(n-1)/2)*.35;SH.push({k:'drop',x:e.x,y:e.y-10,vx:Math.cos(a)*85,vy:Math.sin(a)*85,t:2.4,dmg:1})}Snd.t(260,.25,120,'sine',.1);e.st='rest';e.t=1.1}}
   else if(e.st==='rest'){if(e.t<=0){e.st='gone';e.t=.7}}
   else if(e.st==='gone'){if(e.t<=0){for(let i=0;i<30;i++){const a=(23.8+Math.random()*4.4)*T,b=(3.6+Math.random()*4.6)*T;if(open(a,b,18,10,0)&&Math.hypot(a-pl.x,b-pl.y)>34){e.x=a;e.y=b;break}}e.st='wait';e.t=.9}}},
  guard:e=>e.st==='gone',img:e=>crit('ghost',e.an|0),alpha:e=>e.st==='gone'?.12+.2*Math.abs(Math.sin(clock*20)):.92},
 gatorK:{name:'Big Earl',hp:18,w:26,dmg:2,slice:1,
  ai(e,dt){e.an+=dt*5;if(e.vx)e.d=e.vx>0?1:-1;if(e.st==='wait'){const a=Math.atan2(pl.y-e.y,pl.x-e.x);e.vx=Math.cos(a)*34;e.vy=Math.sin(a)*34;step(e,dt,e.vx,e.vy);if(e.t<=0&&dist(e,pl)<120){e.st='wind';e.t=.7;Snd.t(90,.6,60,'sawtooth',.12)}}
   else if(e.st==='wind'){e.d=pl.x>e.x?1:-1;if(e.t<=0){const a=Math.atan2(pl.y-e.y,pl.x-e.x),s=e.hp<=9?200:158;e.vx=Math.cos(a)*s;e.vy=Math.sin(a)*s;e.st='dash';e.t=.55;SF.splash()}}
   else if(e.st==='dash'){step(e,dt,e.vx,e.vy);if(e.t<=0){e.again=e.hp<=9&&!e.again;e.st=e.again?'wind':'tired';e.t=e.again?.4:1.3}}
   else if(e.t<=0){e.st='wait';e.t=1}},
  img:e=>crit('gator',e.an|0,e.st==='wind'||e.st==='dash'),big:1.3,face:-1},
 crabK:{name:'Bucket Bill',hp:15,w:38,dmg:2,slice:3,
  ai(e,dt){e.an+=dt*(e.st==='run'?14:5);if(e.st==='wait'){const a=Math.atan2(pl.y-e.y,pl.x-e.x);step(e,dt,Math.cos(a)*24,Math.sin(a)*24);if(e.t<=0){e.st='wind';e.t=.65}}
   else if(e.st==='wind'){e.x+=Math.sin(clock*60)*.7;if(e.t<=0){const a=Math.atan2(pl.y-e.y,pl.x-e.x);e.vx=Math.cos(a)*150;e.vy=Math.sin(a)*150;e.st='run';e.t=1.4}}
   else if(e.st==='run'){if(step(e,dt,e.vx,e.vy)!==3){e.st='dizzy';e.t=2;shakeT=.3;SF.boom();puff(e.x,e.y-10,['#c8c4b8','#fff'],12,90)}else if(e.t<=0){e.st='wait';e.t=.8}}
   else if(e.t<=0){e.st='wait';e.t=1}},
  guard(e,how){if(how==='bomb'&&e.st!=='dizzy'){e.st='dizzy';e.t=3;e.inv=.3;float(e.x,e.y-44,'flour in the eyes!','#fff');return false}return e.st!=='dizzy'},
  img:e=>crit('bigcrab',e.an|0,e.st!=='dizzy')},
 king:{name:'King Gulliver',hp:24,w:28,dmg:2,slice:5,fly:1,
  ai(e,dt){const hard=e.hp<=12;e.an+=dt*(e.st==='land'?0:8);const cx=OAK.x*T,cy=(OAK.y+2)*T;
   if(e.st==='wait'){e.z=lerp(e.z,30,dt*3);const a=clock*1.1;step(e,dt,(cx+Math.cos(a)*78-e.x)*2,(cy+Math.sin(a)*46-e.y)*2);if(e.t<=0){e.n=(e.n||0)+1;if(hard&&e.n%3===0&&E.filter(q=>q.k==='gull'&&q.min).length<2){for(const s of[-1,1])mk('gull',OAK.x+s*5,OAK.y-2,{min:1,hp:1});say1('he called for backup');e.t=1.5}else{e.st='aim';e.t=.75;Snd.t(700,.5,1100,'sawtooth',.05)}}}
   else if(e.st==='aim'){e.x+=Math.sin(clock*50)*.7;e.tx=pl.x;e.ty=pl.y;if(e.t<=0){const a=Math.atan2(e.ty-e.y,e.tx-e.x),q=Math.max(60,Math.hypot(e.tx-e.x,e.ty-e.y)),s=hard?215:180;e.vx=Math.cos(a)*s;e.vy=Math.sin(a)*s;e.st='dive';e.t=q/s+.12;SF.swing()}}
   else if(e.st==='dive'){e.z=Math.max(0,e.z-dt*70);step(e,dt,e.vx,e.vy);e.x=clamp(e.x,cx-108,cx+108);e.y=clamp(e.y,cy-92,cy+84);if(e.t<=0){e.st='land';e.t=hard?1.5:1.9;e.z=0;shakeT=.2;puff(e.x,e.y,['#6cbf58','#fff'],10)}}
   else if(e.st==='land'){if(e.t<=0){e.st='wait';e.t=hard?1.1:1.8}}},
  guard(e,how){if(how==='cutter'&&e.st!=='land'){e.st='land';e.t=2.2;e.z=0;shakeT=.2;float(e.x,e.y-50,'knocked down!','#f8d048');return false}return e.z>12},
  img:e=>crit('king',e.an|0,e.st==='land')}
};
function startBoss(k,tx,ty){if(boss)return;const B=BOSS[k];boss=mk(k,tx,ty,Object.assign({boss:1,st:'wait',t:1.2},B,{max:B.hp}));boss.z=B.fly?20:0;Mus.play('boss');say1(B.name,3);shakeT=.4;SF.big&&Snd.t(110,.7,70,'sawtooth',.14)}
function bossDown(e){boss=null;busy=1;SH.length=0;const i=E.indexOf(e);let n=0;const pops=()=>{if(n++<7){puff(e.x+rnd(-16,16),e.y-12+rnd(-14,14),['#fff','#f8d048','#f08030'],12,100);SF.pop();shakeT=.15;later(.17,pops)}else{E.splice(E.indexOf(e),1);for(const q of E.slice())if(q.min)E.splice(E.indexOf(q),1);busy=0;for(let j=0;j<8;j++)drop(e.x+rnd(-20,20),e.y+rnd(-10,10),j<2?'pep':j<5?'bill':'coin');const x=clamp(e.x,0,gridW()*T),y=e.y;P.f['b'+e.slice]=1;PK.push({x,y,k:'slice',n:e.slice,t:1e9,vy:-110,z:4});Mus.play(room?room.def.song:'main');save()}};pops()}
const LATER=[];const later=(t,f)=>LATER.push({t,f});

/* ---- weapons ---- */
function swing(spin){pl.ride=0;pl.rt=0;pl.sw={t:0,d:spin?.38:.24,spin,hit:new Set()};SF.swing();if(spin)SF.cut()}
function swingHits(){const s=pl.sw,[dx,dy]=DV[pl.d],cx=pl.x+(s.spin?0:dx*17),cy=pl.y-7+(s.spin?0:dy*16),r=s.spin?31:18;
 for(const e of E.slice()){if(e.npc||s.hit.has(e))continue;const er=e.w/2;if(Math.hypot(e.x-cx,(e.y-6-(e.fly&&!e.boss?0:0))-cy)<r+er){s.hit.add(e);hurtE(e,s.spin?2:1,pl.x,pl.y-6,'peel')}}
 for(let i=SH.length-1;i>=0;i--)if(Math.hypot(SH[i].x-cx,SH[i].y-cy)<r+3){puff(SH[i].x,SH[i].y,['#fff'],4);SH.splice(i,1);SF.clink()}
 const t=s.spin?2:1;for(let j=-t;j<=t;j++)for(let i=-t;i<=t;i++){const a=Math.floor(cx/T)+i,b=Math.floor(cy/T)+j,key=a+','+b;if(s.hit.has(key))continue;if(Math.hypot(a*T+8-cx,b*T+8-cy)<r-2){s.hit.add(key);cutAt(a,b)}}}
function useB(){const k=P.cur;if(!k)return;const[dx,dy]=DV[pl.d];
 if(k==='cutter'){if(SH.some(s=>s.k==='cutter'))return;SH.push({k:'cutter',x:pl.x+dx*8,y:pl.y-8+dy*8,vx:dx*210,vy:dy*210,t:.5,mine:1,hit:new Set()});SF.throw();pl.ride=0;pl.act=.18}
 else if(k==='bomb'){if(BM.length>=2)return;if(pl.boat){say1('Not from the kayak');return}BM.push({x:pl.x+dx*14,y:pl.y+dy*12,t:1.35});SF.throw();pl.act=.18}}
function nextItem(){const L=P.items.filter(i=>i==='cutter'||i==='bomb');if(!L.length)return;P.cur=L[(L.indexOf(P.cur)+1)%L.length];SF.menu();float(pl.x,pl.y-26,P.cur==='bomb'?'flour bomb':'pizza cutter');btns()}
function btns(){$('bb').hidden=!P.cur;$('bb').firstElementChild.style.backgroundImage=P.cur?`url(${iconURL(P.cur)})`:'';$('bc').hidden=P.items.filter(i=>i==='cutter'||i==='bomb').length<2}

/* ================= places ================= */
const RC={};
function enter(id,tx,ty,d,snd){busy=1;fadeTo=()=>{if(!room){pl.ox=pl.x;pl.oy=pl.y+2}boss=null;const R=buildRoom(id);room=R;E=[];PK=[];SH=[];BM=[];FX=[];pl.x=tx*T;pl.y=ty*T;pl.d=d||'u';pl.boat=0;pl.ride=0;setupRoom(id);busy=0;say1(R.def.name,1.8);Mus.play(R.def.song);cam.x=cam.y=-1e4;save()};if(!snd)SF.door()}
function leave(){busy=1;fadeTo=()=>{boss=null;room=null;E=[];PK=[];SH=[];BM=[];FX=[];pl.x=pl.ox;pl.y=pl.oy+6;pl.d='d';setupTown();busy=0;Mus.play('main');cam.x=cam.y=-1e4;save()};SF.door()}
function fallDown(){busy=1;Mus.play('');SF.die();P.deaths++;pl.down=1;later(1.6,()=>{fadeTo=()=>{pl.down=0;const lost=Math.floor(P.tips*.1);P.tips-=lost;P.hp=Math.max(6,Math.round(P.max*.75));room=null;boss=null;const R=buildRoom('slice');pl.ox=(NB.slice.x+NB.slice.door)*T+8;pl.oy=(NB.slice.y+NB.slice.h)*T+12;room=R;E=[];PK=[];SH=[];BM=[];pl.x=7*T;pl.y=6*T;pl.d='u';pl.inv=1;setupRoom('slice');busy=0;Mus.play('main');cam.x=-1e4;save();later(.4,()=>talkTo('wake'))}})}
const SPAWN=[];                                                 /* wild creatures come back after you leave */
function wild(k,tx,ty,n,r){for(let i=0;i<n;i++){let a=tx,b=ty;for(let q=0;q<30;q++){const x=tx+Math.round((h2(tx+q,ty,i*3+1)*2-1)*r),y=ty+Math.round((h2(tx,ty+q,i*3+2)*2-1)*r);const s=x>1&&y>5&&x<WW-2&&y<WH-2?SOL[y*WW+x]:1;if(k==='gator'?s===2:k==='gull'?s!==1:s===0&&!ROAD.includes(at(x,y))){a=x;b=y;break}}SPAWN.push({k,x:a,y:b,at:0,e:null})}}

/* ================= each frame ================= */
function update(dt){clock+=dt;
 for(let i=LATER.length-1;i>=0;i--)if((LATER[i].t-=dt)<=0)LATER.splice(i,1)[0].f();
 if(fadeTo){fade=Math.min(1,fade+dt*5);if(fade>=1){const f=fadeTo;fadeTo=null;f()}}else fade=Math.max(0,fade-dt*4);
 if(toast.t>0)toast.t-=dt;if(shakeT>0)shakeT-=dt;if(clinkT>0)clinkT-=dt;
 for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t-=dt;if(f.t<=0){FX.splice(i,1);continue}f.x+=f.vx*dt;f.y+=f.vy*dt;if(!f.txt&&!f.boom)f.vy+=110*dt}
 if(getT){getT.t-=dt;if(getT.t<=0)getT=null}
 if(mode!=='play')return;
 hero(dt);
 if(!busy){creatures(dt);shots(dt)}
 pickups(dt);townTick(dt);story(dt);follow(dt)}

function hero(dt){const p=pl;if(p.inv>0)p.inv-=dt;if(p.act>0)p.act-=dt;if(p.down)return;
 let dx=0,dy=0;if(playing()){dx=(K.r?1:0)-(K.l?1:0)+ST.dx;dy=(K.d?1:0)-(K.u?1:0)+ST.dy;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}else if(m>0&&m<.35){dx*=.35/m;dy*=.35/m}
  if(press.A){const t=near();if(t&&!p.sw){for(const k in press)press[k]=0;t.f();return}if(!p.sw&&has('peel')){swing(0);p.charge=0}}
  if(press.B&&!p.sw)useB();if(press.C)nextItem();if(press.M)openMenu('map');if(press.P)openMenu('bag')}
 for(const k in press)press[k]=0;
 if(K.A&&playing()&&has('peel')&&!p.sw){p.charge=(p.charge||0)+dt;if(p.charge>.75&&!p.rdy){p.rdy=1;Snd.t(880,.12,1320,'triangle',.07)}}else if(!K.A){if(p.rdy&&playing()&&!p.sw)swing(1);p.rdy=0;p.charge=0}
 if(p.sw){p.sw.t+=dt;swingHits();if(p.sw.t>p.sw.d)p.sw=null}
 const mov=dx||dy;
 if(mov&&!(p.sw&&!p.sw.spin)&&!p.rdy){if(Math.abs(dx)>Math.abs(dy)*1.15)p.d=dx<0?'l':'r';else if(Math.abs(dy)>Math.abs(dx)*1.15)p.d=dy<0?'u':'d';else if(!((p.d==='l'&&dx<0)||(p.d==='r'&&dx>0)||(p.d==='u'&&dy<0)||(p.d==='d'&&dy>0)))p.d=Math.abs(dx)>=Math.abs(dy)?dx<0?'l':'r':dy<0?'u':'d'}
 /* the beach cruiser: keep moving outdoors and you hop on */
 if(has('bike')&&!room&&mov&&!p.boat&&!p.sw&&!p.rdy&&!boss&&playing()){p.rt=(p.rt||0)+dt;if(p.rt>.55&&!p.ride){p.ride=1;if(!P.f.rang){P.f.rang=1;SF.bell()}}}else{p.rt=0;if(!mov||p.sw||p.boat||room||boss)p.ride=0}
 let sp=p.boat?84:p.ride?152:p.sw?34:p.rdy?56:86;if(!room&&at(Math.floor(p.x/T),Math.floor((p.y-2)/T))==='s'&&!p.boat)sp*=.86;
 const wat=has('kayak')&&!room?1:0,go=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a,b)/4));let ok=0;for(let i=0;i<n;i++){if(a&&open(p.x+a/n,p.y,10,8,wat)){p.x+=a/n;ok|=1}if(b&&open(p.x,p.y+b/n,10,8,wat)){p.y+=b/n;ok|=2}}return ok};
 const ax=dx*sp*dt,ay=dy*sp*dt,ok=go(ax,ay);
 /* slide round corners instead of catching on them */
 if(mov&&playing()){if(ax&&!(ok&1)&&Math.abs(dy)<.3){for(const s of[-1,1])if(open(p.x+ax,p.y+s*7,10,8,wat)){go(0,s*sp*.7*dt);break}pushing(Math.sign(dx),0,dt)}else if(ay&&!(ok&2)&&Math.abs(dx)<.3){for(const s of[-1,1])if(open(p.x+s*7,p.y+ay,10,8,wat)){go(s*sp*.7*dt,0);break}pushing(0,Math.sign(dy),dt)}else p.push=0}else p.push=0;
 if(p.kx||p.ky){go(p.kx*dt,p.ky*dt);const f=Math.exp(-9*dt);p.kx*=f;p.ky*=f;if(Math.abs(p.kx)+Math.abs(p.ky)<8)p.kx=p.ky=0}
 p.mv=mov?1:0;p.an=mov?(p.an||0)+dt*(p.ride?13:9)*(p.boat?.5:1):0;
 if(!room){const w=SOL[Math.floor((p.y-4)/T)*WW+Math.floor(p.x/T)]===2;if(w!==!!p.boat){p.boat=w?1:0;p.ride=0;SF.splash();puff(p.x,p.y,['#d8f0f8','#7cc0e0','#fff'],10,70)}
  if(p.boat&&mov&&Math.random()<dt*9)FX.push({x:p.x+rnd(-5,5),y:p.y,vx:-dx*14,vy:-dy*14,t:.5,c:'#d8f0f8',s:2});
  if(p.ride&&Math.random()<dt*8)FX.push({x:p.x,y:p.y-1,vx:-dx*20,vy:-8,t:.3,c:'#e8dcc0',s:1})}
 /* doors */
 if(playing()&&dy<-.3&&!room){const tx=Math.floor(p.x/T),ty=Math.floor((p.y-12)/T);for(const k in ENTER){const b=NB[k];if(ty===b.y+b.h-1&&Math.abs(tx-(b.x+b.door))<1&&p.y<(b.y+b.h)*T+11)return doorway(k)}
   for(const b of BLD)if(ty===b.y+b.h-1&&tx===b.x+b.door&&p.y<(b.y+b.h)*T+10){knock(b);break}}
 if(playing()&&room){const tx=Math.floor(p.x/T),ty=Math.floor((p.y-3)/T),k=room.def.m[ty]&&room.def.m[ty][tx];if(k==='D'&&dy>.3)return leave();if(k==='>'&&room.id==='burg')return cellarDoor();if(k==='<'&&dx<-.3)return enter('burg',14,3,'l')}}
let knockT=0;function knock(b){if(clock<knockT)return;knockT=clock+2.5;SF.door();if(b.key&&KNOCK[b.key])say1(KNOCK[b.key]);else say1(KNOCKS[Math.floor(h2(b.x,b.y,clock|0)*KNOCKS.length)])}
/* barrels: lean on one and it rolls a tile */
function pushing(sx,sy,dt){if(!room)return;const tx=Math.floor((pl.x+sx*9)/T),ty=Math.floor((pl.y-4+sy*8)/T),o=room.obs.find(o=>o.k==='B'&&!o.lock&&o.x===tx&&o.y===ty);if(!o){pl.push=0;return}pl.push=(pl.push||0)+dt;if(pl.push<.32)return;pl.push=0;const nx=tx+sx,ny=ty+sy;if(solid(nx,ny)||room.def.m[ny][nx]==='<')return SF.clink();room.s[ty*room.w+tx]=0;o.fx=tx;o.fy=ty;o.ft=.2;o.x=nx;o.y=ny;room.s[ny*room.w+nx]=1;SF.push();if(room.obs.some(q=>q.k==='o'&&q.x===nx&&q.y===ny)){o.lock=1;SF.coin();puff(nx*T+8,ny*T+8,['#f8d048','#fff'],8)}}

function creatures(dt){for(const e of E.slice()){if(!E.includes(e))continue;e.t-=dt;if(e.inv>0)e.inv-=dt;if(e.flash>0)e.flash-=dt;if(e.npc){if(e.walk)strollr(e,dt);continue}
  const far=Math.abs(e.x-pl.x)>VW*.75+80||Math.abs(e.y-pl.y)>VH*.75+80;if(far&&!e.boss)continue;
  if(e.stun>0){e.stun-=dt}else if(e.boss)e.ai(e,dt);else AI[e.k](e,dt);
  if(e.kx||e.ky){step(e,dt,e.kx,e.ky);const f=Math.exp(-10*dt);e.kx*=f;e.ky*=f;if(Math.abs(e.kx)+Math.abs(e.ky)<8)e.kx=e.ky=0}
  if(e.stun>0||e.st==='gone'||(e.boss&&(e.st==='tired'||e.st==='dizzy'||e.st==='land')))continue;
  if(e.z<13&&Math.hypot((e.x-pl.x)*.9,e.y-pl.y)<e.w/2+6)hurtP(e.dmg||1,e.x,e.y)}}
function shots(dt){for(let i=SH.length-1;i>=0;i--){const s=SH[i];s.t-=dt;
  if(s.mine){if(s.t<=0){s.back=1;const a=Math.atan2(pl.y-8-s.y,pl.x-s.x);s.vx=Math.cos(a)*240;s.vy=Math.sin(a)*240;if(Math.hypot(pl.x-s.x,pl.y-8-s.y)<12){SH.splice(i,1);continue}}
   s.x+=s.vx*dt;s.y+=s.vy*dt;const tx=Math.floor(s.x/T),ty=Math.floor(s.y/T);if(!s.back&&solid(tx,ty)===1){const o=!room&&OB.get(ty*WW+tx);if(o&&(o.k==='bush'||o.k==='pot'||o.k==='crate')||room&&room.obs.some(q=>q.k==='J'&&q.x===tx&&q.y===ty))cutAt(tx,ty);else{SF.clink();s.t=0}}
   for(const e of E.slice())if(!e.npc&&!s.hit.has(e)&&Math.hypot(e.x-s.x,e.y-8-(e.boss?e.z*.5:0)-s.y)<e.w/2+9){s.hit.add(e);if(!e.boss)e.stun=1.1;hurtE(e,1,s.x,s.y,'cutter');s.t=Math.min(s.t,.05)}
   for(const q of PK)if(q.k!=='slice'&&Math.hypot(q.x-s.x,q.y-s.y)<14){q.x=s.x;q.y=s.y+4;q.t=Math.max(q.t,2)}continue}
  s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.t<=0||solid(Math.floor(s.x/T),Math.floor((s.y+5)/T))===1){puff(s.x,s.y,[s.k==='drop'?'#c85c80':'#a08060'],4);SH.splice(i,1);continue}if(Math.hypot(s.x-pl.x,s.y-(pl.y-8))<9){hurtP(s.dmg,s.x,s.y);SH.splice(i,1)}}
 for(let i=BM.length-1;i>=0;i--){const b=BM[i];b.t-=dt;if(b.t<=0){BM.splice(i,1);blast(b.x,b.y-4)}}}
function pickups(dt){for(let i=PK.length-1;i>=0;i--){const q=PK[i];q.t-=dt;if(q.t<=0){PK.splice(i,1);continue}if(q.vy||q.z>0){q.z-=q.vy*dt;q.vy+=260*dt;if(q.z<=0){q.z=0;q.vy=0}}
  if(busy||q.t>11.75&&q.k!=='slice'||q.z>3)continue;const w=Math.hypot(q.x-pl.x,q.y-pl.y+3);if(q.k==='slice'?w<44&&!boss:w<30){q.x+=(pl.x-q.x)*dt*7;q.y+=(pl.y-q.y)*dt*7}
  if(w<13){PK.splice(i,1);if(q.k==='pep'){P.hp=Math.min(P.max,P.hp+2);SF.heart()}else if(q.k==='coin'){P.tips++;SF.coin()}else if(q.k==='bill'){P.tips+=5;SF.coin();float(pl.x,pl.y-26,'+5','#a8e898')}else if(q.k==='slice')gotSlice(q.n);else gotItem(q.k)}}}
function follow(){const w=gridW()*T,h=gridH()*T;let x=pl.x-VW/2,y=pl.y-10-VH/2;x=w<VW?(w-VW)/2:clamp(x,0,w-VW);y=h<VH?(h-VH)/2:clamp(y,0,h-VH);if(Math.abs(cam.x-x)>VW||Math.abs(cam.y-y)>VH){cam.x=x;cam.y=y}else{cam.x=lerp(cam.x,x,.22);cam.y=lerp(cam.y,y,.22);if(Math.abs(cam.x-x)<.6)cam.x=x;if(Math.abs(cam.y-y)<.6)cam.y=y}}
/* street names, straight off the map */
const STR=[[107,112,5,278,'Beck Avenue'],[1,3,8,69,'Deer Avenue'],[17,20,5,69,'Lake Avenue'],[48,50,5,130,'Cincinnati Avenue'],[78,80,5,130,'Bayview Avenue'],[78,80,190,304,'Bayview Avenue'],[138,141,5,130,'Chestnut Avenue'],[138,141,190,306,'Chestnut Avenue'],[168,171,5,250,'Wilmont Avenue'],[199,202,5,330,'Drake Avenue']],
 HST=[[7,9,'West 15th Street'],[68,70,'West 14th Street'],[128,131,'West 13th Street'],[190,192,'West 12th Street'],[213,215,'11th Court'],[251,253,'West 11th Street'],[275,279,'West 10th Street'],[303,307,'West 9th Street']],
 ZONE=[[48,131,82,146,'Raccoon Woods'],[145,142,176,160,'Big Earl\'s Island'],[10,213,26,240,'End of the pier'],[24,241,78,280,'St. Andrews Marina'],[104,280,137,337,'Oaks by the Bay Park'],[142,280,165,303,'Truesdell Park'],[81,10,106,67,'School field'],[113,130,198,180,'Lake Ware']];
function where(x,y){for(const z of ZONE)if(x>=z[0]&&y>=z[1]&&x<=z[2]&&y<=z[3])return z[4];if(ROAD.includes(at(x,y))||at(x,y)==='C'){for(const s of STR)if(x>=s[0]&&x<=s[1]&&y>=s[2]&&y<=s[3])return s[4];for(const s of HST)if(y>=s[0]&&y<=s[1])return s[2]}return''}
function townTick(dt){if(room||busy)return;const n=where(Math.floor(pl.x/T),Math.floor((pl.y-3)/T));if(n&&n!==street){street=n;if(!boss&&toast.t<.8)say1(n,1.7);P.seen[n]=1}
 for(let i=cutList.length-1;i>=0;i--){const[a,b,o,t]=cutList[i];if(clock>t&&(Math.abs(a*T-pl.x)>VW||Math.abs(b*T-pl.y)>VH)&&free(a,b)){OB.set(b*WW+a,o);if(o.so)SOL[b*WW+a]=1;cutList.splice(i,1)}}
 for(const s of SPAWN){const q=Math.max(Math.abs(s.x*T-pl.x)/VW,Math.abs(s.y*T-pl.y)/VH);if(s.e){if(!E.includes(s.e)){if(s.at<clock)s.at=clock+55;s.e=null}else if(q>1.5){E.splice(E.indexOf(s.e),1);s.e=null}}else if(q<1.1&&q>.62&&clock>s.at&&!boss){s.e=mk(s.k,s.x,s.y);s.e.spawn=s}}}

/* ================= drawing ================= */
const R=Math.round,blit=(c,x,y)=>X.drawImage(c,R(x),R(y));
const shadow=(x,y,w,a)=>{X.fillStyle=`rgba(24,24,40,${a||.28})`;X.fillRect(R(x-w/2)+1,R(y)-2,R(w)-2,3);X.fillRect(R(x-w/2),R(y)-1,R(w),1)};
const OFF={oak:[-28,-54],pine:[-10,-45],palm:[-20,-46],bush:[-1,-2],hedge:[0,-6],fence:[0,-2],fencev:[0,-2],rock:[-1,-2],crack:[-1,-4],crate:[0,-4],pot:[0,-2],chest:[-1,-2],sign:[-1,-4],barr:[-1,-4],lamp:[1,-30],mail:[2,-2],flower:[0,4],reed:[0,-4],umb:[-10,-24],bench:[0,0],table:[-1,-6],car:[-4,-12],boat:[-6,-44],schooner:[-3,-104],pelican:[-8,-60],lion:[0,-28],kettle:[1,-8],slide:[-2,-32],tarp:[-3,-30],post:[2,-6]};
PR.post=()=>{const p=pen(12,22);p.r(3,2,6,18,'#a8845c').r(3,2,2,18,'#c8a478').r(2,1,8,3,'#f0ece0').r(3,13,6,2,'#e8dcc0');return p.out().c};
PR.sentry=()=>{const p=pen(150,128);p.x.imageSmoothingEnabled=false;p.r(60,84,30,40,'#6a4830').r(60,84,9,40,'#4a3020').r(82,86,5,36,'#8a6444').r(52,116,46,8,'#5a3c28').l(66,96,24,70,'#5a3c28',7).l(84,96,126,68,'#6a4830',7);const o=prop('oak',1);for(const[a,b]of[[-2,10],[26,-6],[54,-10],[80,8],[10,30],[40,20],[66,28]])p.x.drawImage(o,0,0,72,52,a,b,72,52);for(let i=0;i<14;i++)p.r(14+i*9,70+((i*7)%9),2,10+(i*5)%9,'#a8b498');return p.c};OFF.sentry=[-51,-110];
const strs=(s,x,y)=>{const w=textW(s);X.fillStyle=INK;X.fillRect(x-1,y-1,w+6,11);X.fillStyle='#1c7048';X.fillRect(x,y,w+4,9);ptext(X,s,x+2,y+2,'#fff')};
function signs(){/* green street signs on the corners of Beck */const L=[[113,10,'W 15TH ST'],[113,71,'W 14TH ST'],[113,132,'W 13TH ST'],[113,193,'W 12TH ST'],[106,212,'11TH CT'],[113,254,'W 11TH ST'],[113,280,'W 10TH ST']];const v=[];for(const[a,b,s]of L)v.push({y:b*T+4,f(){const x=a*T,y=b*T;X.fillStyle='#687880';X.fillRect(x+3,y-22,2,26);strs(s,x-2,y-28);strs('BECK AVE',x-2,y-18)}});return v}
const SIGNS=signs();
function drawHero(){const p=pl,x=p.x,y=p.y,L=LOOKS[P.look];if(p.inv>0&&!p.down&&Math.floor(clock*14)%2&&!busy)return;
 if(p.down){X.save();X.translate(R(x),R(y-6));X.rotate(Math.PI/2);X.drawImage(person(L,'d',0),-9,-13);X.restore();return}
 const fr=p.mv?(p.an|0)%4:0;
 if(getT){shadow(x,y,14);blit(person(L,'d',0,'hold'),x-9,y-25);X.drawImage(icon(getT.k),R(x-9),R(y-44));return}
 if(p.boat){const b=R(Math.sin(clock*3)),side=p.d==='l'||p.d==='r';X.fillStyle='rgba(216,240,248,.5)';X.fillRect(R(x-15),R(y+2),30,2);const k=once('kay'+(side?1:0),()=>{if(side){const q=pen(44,14);q.e(22,7,20,5,'#e87828').e(22,6,17,3,'#f8a850').e(22,6,7,2,INK);return q.out().c}const q=pen(18,38);q.e(9,19,7,17,'#e87828').e(8,18,4,14,'#f8a850').e(9,19,4,5,INK);return q.out().c});if(side){X.drawImage(person(L,p.d,0),0,0,18,19,R(x-9),R(y-22+b),18,19);blit(k,x-22,y-8+b)}else{blit(k,x-9,y-22+b);X.drawImage(person(L,p.d,0),0,0,18,19,R(x-9),R(y-22+b),18,19)}const a=Math.sin(p.an*3)*7;X.fillStyle='#8a5a30';for(let i=-14;i<=14;i++)X.fillRect(R(x+i),R(y-8+b+i*a/16),1,2);X.fillStyle='#f0c030';X.fillRect(R(x-17),R(y-9+b-a),4,4);X.fillRect(R(x+13),R(y-9+b+a),4,4);return}
 shadow(x,y,14);
 if(p.ride){const side=p.d==='l'||p.d==='r',w=(clock*16|0)&1;const k=once('bik'+(side?1:0)+w,()=>{if(side){const q=pen(32,18);q.e(7,11,5.5,5.5,'#303038').e(7,11,3.6,3.6,'#e8ecec').e(25,11,5.5,5.5,'#303038').e(25,11,3.6,3.6,'#e8ecec').r(6+w,8,1,6,'#889').r(24+w,8,1,6,'#889').l(7,10,14,10,'#28a0a8',2).l(14,10,23,4,'#28a0a8',2).l(12,4,14,10,'#28a0a8',2).l(24,2,25,10,'#28a0a8',2).r(9,2,6,2,INK).r(21,1,5,2,INK);return q.out().c}const q=pen(16,20);q.r(6,5,4,14,'#303038').r(7,6+w,2,2,'#889').r(7,12+w,2,2,'#889').r(2,3,12,2,'#28a0a8').r(1,3,2,3,INK).r(13,3,2,3,INK);return q.out().c});
  if(side){const f=p.d==='l';X.save();X.translate(R(x),0);if(f)X.scale(-1,1);X.drawImage(k,-16,R(y-15));X.restore();X.drawImage(person(L,p.d,(p.an|0)%4),0,0,18,22,R(x-9),R(y-29),18,22)}else if(p.d==='d'){X.drawImage(person(L,'d',(p.an|0)%4),R(x-9),R(y-29));blit(k,x-8,y-15)}else{blit(k,x-8,y-15);X.drawImage(person(L,'u',(p.an|0)%4),0,0,18,22,R(x-9),R(y-27),18,22)}return}
 const s=p.sw,pose=s||p.act>0?'swing':'';const tool=()=>{const q=s.t/s.d,base={r:0,d:Math.PI/2,l:Math.PI,u:-Math.PI/2}[p.d],a=s.spin?base+q*TAU*1.15:base+(q*2-1)*1.25*(p.d==='l'?-1:1),im=once('peelbig',()=>{const g=pen(34,16);g.r(2,7,16,2,'#a86c3c').r(2,7,16,1,'#d09860').e(25,8,7,6,'#d8a868').e(24,7,5,4,'#f0cc94').r(30,5,2,7,'#b8864c');return g.out().c});
   X.save();X.translate(R(x),R(y-8));if(s.spin||q>.12){X.globalAlpha=.4;X.strokeStyle='#fff';X.lineWidth=5;X.beginPath();const a0=s.spin?a-1.6:base-1.25*(p.d==='l'?-1:1);X.arc(0,0,24,Math.min(a0,a),Math.max(a0,a));X.stroke();X.globalAlpha=1}X.rotate(a);X.drawImage(im,1,-8);X.restore()};
 if(s&&p.d==='u'&&!s.spin)tool();blit(person(L,p.d,s?0:fr,pose),x-9,y-25);if(s&&!(p.d==='u'&&!s.spin))tool();
 if(p.rdy&&Math.floor(clock*12)%2){X.fillStyle='#fff8c0';for(let i=0;i<4;i++){const a=clock*6+i*TAU/4;X.fillRect(R(x+Math.cos(a)*13),R(y-10+Math.sin(a)*11),2,2)}}}
function drawE(e){const y=e.y-(e.z||0);if(e.npc){shadow(e.x,e.y,14);blit(person(e.look,e.d||'d',e.walk&&e.mv?(clock*7|0)%4:0),e.x-9,e.y-25);if(e.mark&&e.mark()){const b=R(Math.sin(clock*5)*2);X.fillStyle=INK;X.fillRect(R(e.x-3),R(e.y-40+b),7,12);X.fillStyle='#f8d048';X.fillRect(R(e.x-1),R(e.y-38+b),3,5);X.fillRect(R(e.x-1),R(e.y-32+b),3,2)}return}
 let c=e.boss?e.img(e):e.k==='gator'?crit('gator',e.an|0,e.st==='snap'):crit(e.k,e.an|0);const face=e.face||1;if(e.flash>0)c=white(c);const g=e.big||1,w=c.width*g,h=c.height*g;if(!(e.k==='gator'))shadow(e.x,e.y,e.w*(e.z>8?.7:1),e.z>8?.2:.3);X.save();if(e.alpha)X.globalAlpha=e.alpha(e);if(e.stun>0)X.globalAlpha=.75;if(e.k==='gator'){X.beginPath();X.rect(R(e.x-40),R(e.y-40),80,37);X.clip()}
 X.translate(R(e.x),R(y));if((e.k==='gator'||e.k==='gatorK')&&e.d>0)X.scale(-1,1);X.drawImage(c,R(-w/2),R(-h+3),R(w),R(h));X.restore();
 if(e.boss&&(e.st==='tired'||e.st==='dizzy'||e.st==='land')){X.fillStyle='#f8d048';for(let i=0;i<3;i++){const a=clock*5+i*TAU/3;X.fillRect(R(e.x+Math.cos(a)*14),R(y-h+4+Math.sin(a)*4),3,3)}}
 if(e.k==='gull'&&e.st==='aim'||e.boss&&(e.st==='wind'||e.st==='aim')){X.fillStyle=INK;X.fillRect(R(e.x-2),R(y-h-10),5,10);X.fillStyle='#f05030';X.fillRect(R(e.x-1),R(y-h-9),3,5);X.fillRect(R(e.x-1),R(y-h-3),3,2)}}
function drawPK(q){if(q.t<2.5&&Math.floor(q.t*10)%2)return;const b=q.k==='slice'?R(Math.sin(clock*4)*2)+3:0;shadow(q.x,q.y,10,.25);if(q.k==='slice'){X.save();X.globalAlpha=.35+.15*Math.sin(clock*6);X.fillStyle='#fff0a0';X.beginPath();X.arc(R(q.x),R(q.y-10-q.z-b),15,0,TAU);X.fill();X.restore()}const f=q.k==='coin'?Math.abs(Math.cos(clock*5+q.x)):1,w=Math.max(4,R(18*f));X.drawImage(icon(q.k),R(q.x-w/2),R(q.y-16-q.z-b),w,18)}
function draw(){const sx=shakeT>0&&!RM?rnd(-2,2):0,sy=shakeT>0&&!RM?rnd(-2,2):0,cx=R(cam.x+sx),cy=R(cam.y+sy);X.setTransform(1,0,0,1,0,0);X.fillStyle=room?'#100a10':'#357cb4';X.fillRect(0,0,VW,VH);X.translate(-cx,-cy);const L=[];
 if(room){X.drawImage(room.c,0,0);for(const o of room.obs){const x=o.x*T,y=o.y*T;if(o.k==='o'){blit(rprop('o'),x,y);continue}if(o.k==='L'){L.push({y:y+20,f(){X.fillStyle='#302018';X.fillRect(x+6,y-10,4,8);X.fillStyle='#f8d050';X.fillRect(x+5,y-8,6,7);X.fillStyle='#fff8d8';X.fillRect(x+7,y-7,2,4)}});continue}
   L.push({y:y+15,f(){if(o.k==='G'){blit(rprop('G'),x,y-10);return}if(o.k==='H'){blit(prop('chest',o.open?1:0),x-1,y-2);return}if(o.k==='s'){blit(rprop('s'),x+2,y+1);return}let a=x,b=y;if(o.ft>0){const q=o.ft/.2;a+=(o.fx-o.x)*T*q;b+=(o.fy-o.y)*T*q;}const c=rprop(o.k);X.drawImage(c,R(a+8-c.width/2),R(b+16-c.height))}})}}
 else{const c0=Math.floor(cx/CH_P),c1=Math.floor((cx+VW)/CH_P),r0=Math.floor(cy/CH_P),r1=Math.floor((cy+VH)/CH_P);for(let j=r0;j<=r1;j++)for(let i=c0;i<=c1;i++)if(i>=0&&j>=0&&i*CH_N<WW&&j*CH_N<WH)X.drawImage(chunk(i,j),i*CH_P,j*CH_P);
  /* glints on the water */
  const x0=Math.floor(cx/T),y0=Math.floor(cy/T);X.fillStyle='#a8dcf0';for(let j=y0;j<=y0+VH/T+1;j++)for(let i=x0;i<=x0+VW/T+1;i++)if(at(i,j)==='~'){const z=h2(i,j,31);if(z>.72){const q=(clock*.5+z*9)%1;if(q<.5){const w=q<.25?q*24:(.5-q)*24;X.fillRect(R(i*T+8-w/2),j*T+5+(z*40%8|0),R(w),1)}}}
  for(const b of BLD){const bx=b.x*T,by=b.y*T;if(bx>cx+VW+20||bx+b.w*T<cx-20||by-14>cy+VH||by+b.h*T<cy-6)continue;L.push({y:by+b.h*T-1,f(){blit(building(b),bx-2,by-10)}})}
  for(let j=y0-1;j<=y0+VH/T+8;j++)for(let i=x0-9;i<=x0+VW/T+4;i++){const o=OB.get(j*WW+i);if(!o||o.k==='_'||i<0||i>=WW)continue;const f=OFF[o.k]||[0,0];if(o.k==='flower'){blit(prop('flower',o.v),i*T,j*T+4);continue}const tall=o.k==='oak'||o.k==='pine'||o.k==='palm'||o.k==='sentry';
   L.push({y:j*T+14,f(){const hide=tall&&pl.y<j*T+12&&pl.y>j*T-(o.k==='sentry'?92:44)&&Math.abs(pl.x-i*T-(o.k==='sentry'?24:8))<(o.k==='sentry'?64:28);if(tall)shadow(i*T+(o.k==='sentry'?24:8),j*T+15,o.k==='sentry'?70:o.k==='oak'?40:22,.24);if(hide)X.globalAlpha=.55;blit(prop(o.k,o.k==='chest'?(o.open?1:0):o.v||0),i*T+f[0],j*T+f[1]);X.globalAlpha=1}})}
  for(const s of SIGNS)if(s.y>cy-10&&s.y<cy+VH+40)L.push(s)}
 for(const e of E)if(Math.abs(e.x-cx-VW/2)<VW/2+60&&Math.abs(e.y-cy-VH/2)<VH/2+80)L.push({y:e.y+(e.z>8?30:0),f:()=>drawE(e)});for(const q of PK)L.push({y:q.y,f:()=>drawPK(q)});for(const b of BM)L.push({y:b.y,f(){const p=b.t<.5&&Math.floor(b.t*20)%2;shadow(b.x,b.y,12);const c=icon('bomb');X.drawImage(p?white(c):c,R(b.x-9),R(b.y-16))}});
 if(!pl.hide)L.push({y:pl.y,f:drawHero});L.sort((a,b)=>a.y-b.y);for(const q of L)q.f();
 for(const s of SH){if(s.k==='cutter'){X.save();X.translate(R(s.x),R(s.y));X.rotate(clock*26);X.drawImage(once('wheel',()=>{const p=pen(18,18);p.e(9,9,7,7,'#8898a8').e(9,9,6,6,'#d0dce8').e(7,7,3,3,'#fff').e(9,9,2,2,'#c83020').r(8,1,2,3,'#c83020');return p.out().c}),-9,-9);X.restore()}else if(s.k==='drop')blit(once('vdrop',()=>{const p=pen(10,10);p.e(5,5,3.5,3.5,'#a03860').e(4,4,1.5,1.5,'#e890a8');return p.out().c}),s.x-5,s.y-5);else blit(once('trash',()=>{const p=pen(11,11);p.r(3,2,5,7,'#a8b4bc').r(3,2,5,2,'#d8e0e4').r(3,5,5,2,'#d84030');return p.out().c}),s.x-5,s.y-5)}
 for(const f of FX){if(f.boom){const q=1-f.t/.45;X.globalAlpha=1-q;X.fillStyle='#fffaf0';X.beginPath();X.arc(R(f.x),R(f.y),12+q*30,0,TAU);X.fill();X.globalAlpha=1}else if(!f.txt){X.fillStyle=f.c;X.fillRect(R(f.x),R(f.y),f.s,f.s)}}
 light(cx,cy);
 for(const f of FX)if(f.txt){const w=textW(f.txt);X.fillStyle='rgba(30,16,24,.75)';X.fillRect(R(f.x-w/2)-2,R(f.y)-2,w+4,9);ptext(X,f.txt,R(f.x-w/2),R(f.y),f.c)}
 X.setTransform(1,0,0,1,0,0);if(mode==='play')hud();if(fade>0){X.fillStyle=`rgba(16,8,14,${fade})`;X.fillRect(0,0,VW,VH)}}
/* the day moves on as you find slices */
const SKY=['','','rgba(255,190,90,.10)','rgba(255,160,70,.18)','rgba(240,120,70,.26)','rgba(120,70,140,.40)','rgba(120,70,140,.34)'];
function light(cx,cy){if(room){const d=room.def.dark;if(!d)return;const D=d*(room.id==='cellar'&&!has('lantern')?1.05:1);LX.setTransform(1,0,0,1,0,0);LX.globalCompositeOperation='source-over';LX.clearRect(0,0,VW,VH);LX.fillStyle=`rgba(14,6,20,${Math.min(.96,D)})`;LX.fillRect(0,0,VW,VH);LX.globalCompositeOperation='destination-out';const hole=(x,y,r)=>{const g=LX.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.55,'rgba(0,0,0,.75)');g.addColorStop(1,'rgba(0,0,0,0)');LX.fillStyle=g;LX.fillRect(x-r,y-r,r*2,r*2)};hole(pl.x-cx,pl.y-10-cy,room.id==='cellar'?84:60);for(const o of room.obs)if(o.k==='L')hole(o.x*T+8-cx,o.y*T+4-cy,60+Math.sin(clock*9+o.x)*2);if(boss)hole(boss.x-cx,boss.y-12-cy,44);X.setTransform(1,0,0,1,0,0);X.drawImage(lite,0,0);X.globalCompositeOperation='lighter';for(const o of room.obs)if(o.k==='L')glow(o.x*T+8-cx,o.y*T+4-cy,46,'255,170,70',.22);X.globalCompositeOperation='source-over';X.translate(-cx,-cy);return}
 const n=P?P.slices.reduce((a,b)=>a+b,0):0,s=mode==='title'?SKY[3]:SKY[n];if(!s)return;X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation=n>=5?'multiply':'source-over';X.fillStyle=n>=5?(n===5?'#a890c8':'#b8a0c8'):s;X.fillRect(0,0,VW,VH);
 if(n>=3||mode==='title'){X.globalCompositeOperation='lighter';const x0=Math.floor(cx/T),y0=Math.floor(cy/T);for(let j=y0-1;j<=y0+VH/T+3;j++)for(let i=x0-1;i<=x0+VW/T+1;i++){const o=OB.get(j*WW+i);if(o&&o.k==='lamp')glow(i*T+8-cx,j*T-22-cy,40,'255,210,120',.42)}
  if(n>=4){for(let i=0;i<46;i++){const a=i/46*TAU,x=OAK.x*T+8+Math.cos(a)*118-cx,y=OAK.y*T+Math.sin(a)*106-8-cy;if(x<0||y<0||x>VW||y>VH)continue;const c=[['248,80,60','#f85040'],['248,210,80','#f8d050'],['90,220,120','#5adc78'],['100,170,255','#64aaff']][i%4];glow(x,y,9,c[0],.5);X.fillStyle=c[1];X.fillRect(R(x)-1,R(y)-1,3,3)}}}
 X.globalCompositeOperation='source-over';X.translate(-cx,-cy)}
function glow(x,y,r,c,a){const g=X.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(1,`rgba(${c},0)`);X.fillStyle=g;X.fillRect(R(x-r),R(y-r),r*2,r*2)}
const sai=()=>{const s=getComputedStyle(document.documentElement),d=window.devicePixelRatio||1;const g=k=>(parseFloat(s.getPropertyValue(k))||0)*d/SC;return{t:g('--st'),l:g('--sl'),r:g('--sr')}};let SA={t:0,l:0,r:0},saT=0;
function hud(){if(clock>saT){saT=clock+1;SA=sai()}const l=R(SA.l)+6,t=R(SA.t)+6;
 X.fillStyle='rgba(28,18,32,.5)';X.fillRect(l-3,t-1,Math.max(P.max/2*15+8,P.togo?94:78),40);
 for(let i=0;i<P.max/2;i++){const v=clamp(P.hp-i*2,0,2),x=l+i*15,y=t,c=icon('pep');if(v<2){X.globalAlpha=.3;X.drawImage(once('pepd',()=>{const o=cv(18,18),q=o.getContext('2d');q.filter='grayscale(1)';q.drawImage(c,0,0);return o}),x,y);X.globalAlpha=1}if(v)X.drawImage(c,0,0,v===1?9:18,18,x,y,v===1?9:18,18)}
 const y2=t+18;X.drawImage(icon('coin'),l-1,y2);sh(String(P.tips),l+18,y2+7);
 const n=P.slices.reduce((a,b)=>a+b,0);for(let i=0;i<6;i++){const a=i*TAU/6-Math.PI/2,x=l+50,y=y2+10;X.fillStyle=P.slices[i]?'#f8d048':'rgba(40,24,32,.55)';X.beginPath();X.moveTo(x,y);X.arc(x,y,9,a+.08,a+TAU/6-.08);X.closePath();X.fill();if(P.slices[i]){X.fillStyle='#d83020';X.fillRect(R(x+Math.cos(a+.52)*6)-1,R(y+Math.sin(a+.52)*6)-1,2,2)}}sh(n+'',l+63,y2+7);
 if(P.togo)X.drawImage(icon('togo'),l+72,y2);
 if(boss){const w=Math.min(150,VW-40),x=R((VW-w)/2),y=VH-(document.body.classList.contains('touch')&&VW<VH?96:24);sh(boss.name.toUpperCase(),R((VW-textW(boss.name.toUpperCase()))/2),y-9);X.fillStyle=INK;X.fillRect(x-2,y-2,w+4,9);X.fillStyle='#5c2830';X.fillRect(x,y,w,5);X.fillStyle='#f05030';X.fillRect(x,y,R(w*Math.max(0,boss.hp)/boss.max),5);X.fillStyle='#ff9070';X.fillRect(x,y,R(w*Math.max(0,boss.hp)/boss.max),1)}
 if(toast.t>0&&toast.s){let k=2;if(textW(toast.s)*2+24>VW)k=1;const w=textW(toast.s)*k,x=R((VW-w)/2),y=R(VH*.2)+(VW<260?14:0);X.globalAlpha=clamp(toast.t*3,0,1);X.fillStyle='rgba(30,16,24,.82)';X.fillRect(x-9,y-7,w+18,5*k+14);X.fillStyle='#f0c050';X.fillRect(x-9,y-7,w+18,1);X.fillRect(x-9,y+5*k+6,w+18,1);X.drawImage(once('t'+toast.s,()=>{const c=cv(textW(toast.s),5);ptext(c.getContext('2d'),toast.s,0,0,'#fff4d8');return c}),x,y,w,5*k);X.globalAlpha=1}
 const near1=playing()&&near();if(near1){const x=R(near1.x-cam.x),y=R(near1.y-cam.y)+R(Math.sin(clock*5));const s=near1.s||'talk',S=s.toUpperCase(),w=textW(S)+15;X.fillStyle=INK;X.fillRect(R(x-w/2)-1,y-1,w+2,13);X.fillStyle='#fff4d8';X.fillRect(R(x-w/2),y,w,11);X.fillStyle='#d8301c';X.fillRect(R(x-w/2)+2,y+2,7,7);ptext(X,'A',R(x-w/2)+4,y+3,'#fff');ptext(X,S,R(x-w/2)+12,y+3,INK)}
 /* a small arrow toward the errand you are on */
 if(GOAL&&!room&&!boss&&!busy){const a=GOAL.x*T+8-cam.x,b=GOAL.y*T-cam.y,m=16;if(a<0||b<0||a>VW||b>VH){const x=clamp(a,m,VW-m),y=clamp(b,m+34,VH-m-(document.body.classList.contains('touch')?6:0)),q=Math.atan2(b-y||.01,a-x);X.save();X.translate(R(x),R(y));X.rotate(q);const o=RM?0:Math.sin(clock*4)*2;X.fillStyle=INK;X.beginPath();X.moveTo(9+o,0);X.lineTo(-5+o,-8);X.lineTo(-5+o,8);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(6+o,0);X.lineTo(-3+o,-5);X.lineTo(-3+o,5);X.fill();X.restore()}else if(!RM){const y=R(b-34+Math.sin(clock*4)*3);X.fillStyle=INK;X.beginPath();X.moveTo(a,y+9);X.lineTo(a-7,y-2);X.lineTo(a+7,y-2);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(a,y+6);X.lineTo(a-4,y);X.lineTo(a+4,y);X.fill()}}}
const sh=(s,x,y)=>{ptext(X,s,x+1,y+1,INK);ptext(X,s,x-1,y,INK);ptext(X,s,x+1,y,INK);ptext(X,s,x,y-1,INK);ptext(X,s,x,y,'#fff')};

/* ================= clockwork ================= */
let last=0;function frame(t){const dt=Math.min(.045,(t-last)/1000||0);last=t;if(!window.HOLD){if(mode==='play'||mode==='title')tick(dt)}requestAnimationFrame(frame)}
function tick(dt){if(mode==='title'){clock+=dt;const q=clock*9;cam.x=clamp(100*T-VW/2+Math.sin(clock*.05)*160,0,WW*T-VW);cam.y=clamp(196*T+(q%1500)-VH/2,0,WH*T-VH);draw();return}update(dt);draw()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='play'&&!busy)openMenu('bag');Mus.pause();if(Snd.ac)Snd.ac.suspend();if(P&&mode!=='title')save()}else{Snd.on();if(mode==='play')Mus.resume()}});
addEventListener('pagehide',()=>{if(P&&mode==='play')save()});
