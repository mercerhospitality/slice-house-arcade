/* Shared pizza drawing, scores and sound for the Slice House Arcade */
const TOPS={
  pep:{n:'Pepperoni',c:'#b5261a'},
  mush:{n:'Mushroom',c:'#cdb89a'},
  olive:{n:'Black olive',c:'#2a2422'},
  pepr:{n:'Green pepper',c:'#3f8a3a'},
  saus:{n:'Sausage',c:'#7a4a2c'},
  onion:{n:'Yellow onion',c:'#e3cf8c'},
  jal:{n:'Jalapeño',c:'#4f8f2f'},
  pine:{n:'Pineapple',c:'#f2c94c'}
};
const TKEYS=Object.keys(TOPS);
const SAUCE={red:'#c23a22',white:'#f3ead8',pesto:'#5d8a34',og:'#e6c26a'};

function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

/* ---- Toppings: pre-rendered detailed sprites, drawn fast ---- */
const TSPR={};
function sprCanvas(){const c=document.createElement('canvas');c.width=c.height=96;return c}
function buildSprites(){if(TSPR.ok)return;TSPR.ok=1;const R=rng(42);
  const OL={pep:'#3a0c05',mush:'#5e4428',olive:'#0a0808',pepr:'#173d17',saus:'#2e180b',onion:'#6e5520',jal:'#173a10',pine:'#7a5208'};
  /* retro keyline: a dark outline around each solid topping shape (soft shadows stay as they are) */
  const keyline=(c,col)=>{const x=c.getContext('2d'),W=96,d=x.getImageData(0,0,W,W),a=d.data,m=new Uint8Array(W*W);for(let i=0;i<W*W;i++)m[i]=a[i*4+3]>150;
    const r=parseInt(col.slice(1,3),16),g=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16),R2=2.6,off=[];for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++)if((dx||dy)&&dx*dx+dy*dy<=R2*R2)off.push([dx,dy]);
    const o=new Uint8Array(W*W);for(let y=3;y<W-3;y++)for(let xx=3;xx<W-3;xx++){const i=y*W+xx;if(!m[i]||(m[i-1]&&m[i+1]&&m[i-W]&&m[i+W]))continue;for(let q=0;q<off.length;q++)o[i+off[q][1]*W+off[q][0]]=1}
    for(let i=0;i<W*W;i++){if(o[i]&&!m[i]){const j=i*4,al=a[j+3]/255,k=.9;a[j]=r*k+a[j]*(1-k)*al;a[j+1]=g*k+a[j+1]*(1-k)*al;a[j+2]=b*k+a[j+2]*(1-k)*al;a[j+3]=235}}
    x.putImageData(d,0,0)};
  const mk=(t,v,fn)=>{const c=sprCanvas(),x=c.getContext('2d');x.translate(48,48);fn(x,v);try{keyline(c,OL[t]||'#222')}catch(e){}(TSPR[t]=TSPR[t]||[]).push(c)};
  for(let v=0;v<4;v++)mk('pep',v,(x)=>{const r=40;x.fillStyle='rgba(60,10,0,.25)';x.beginPath();x.arc(3,4,r,0,7);x.fill();
    let g=x.createRadialGradient(-8,-10,4,0,0,r);g.addColorStop(0,'#d4422a');g.addColorStop(.55,'#b52b1a');g.addColorStop(.85,'#8e1c10');g.addColorStop(1,'#5a1208');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();
    x.strokeStyle='rgba(40,8,0,.75)';x.lineWidth=5;x.beginPath();x.arc(0,0,r-2,0,7);x.stroke();
    x.fillStyle='rgba(255,230,200,.35)';for(let i=0;i<14;i++){const a=R()*7,d=R()*r*.75;x.beginPath();x.ellipse(Math.cos(a)*d,Math.sin(a)*d,1.5+R()*2.5,1+R()*2,R()*3,0,7);x.fill()}
    x.fillStyle='rgba(30,6,0,.35)';for(let i=0;i<8;i++){const a=R()*7,d=R()*r*.7;x.beginPath();x.arc(Math.cos(a)*d,Math.sin(a)*d,1+R()*2,0,7);x.fill()}
    g=x.createRadialGradient(-12,-14,1,-12,-14,22);g.addColorStop(0,'rgba(255,190,120,.55)');g.addColorStop(1,'rgba(255,190,120,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,r,0,7);x.fill();
    if(v%2){x.fillStyle='rgba(255,170,60,.5)';x.beginPath();x.ellipse(4,6,r*.45,r*.3,.4,0,7);x.fill()}});
  for(let v=0;v<3;v++)mk('mush',v,(x)=>{x.rotate(v*.7);const mp=(ox,oy)=>{x.beginPath();x.moveTo(-34+ox,-2+oy);x.bezierCurveTo(-34+ox,-34+oy,34+ox,-34+oy,34+ox,-2+oy);x.lineTo(14+ox,-2+oy);x.lineTo(12+ox,28+oy);x.quadraticCurveTo(ox,34+oy,-12+ox,28+oy);x.lineTo(-14+ox,-2+oy);x.closePath()};
    /* shadow follows the mushroom's own shape (it used to be a big oval that poked out past the stem) */x.fillStyle='rgba(0,0,0,.2)';mp(3,4);x.fill();
    const g=x.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#efe2c8');g.addColorStop(1,'#c9b08a');x.fillStyle=g;mp(0,0);x.fill();
    x.strokeStyle='#8a6d48';x.lineWidth=3;x.stroke();x.strokeStyle='rgba(110,80,50,.55)';x.lineWidth=1.5;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*8,-4);x.lineTo(i*4,-22+Math.abs(i)*3);x.stroke()}
    x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(-12,-18,10,4,-.4,0,7);x.fill()});
  for(let v=0;v<3;v++)mk('olive',v,(x)=>{const sx=1+v*.08;x.scale(sx,1/sx);x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(3,4,26,0,7);x.fill();x.fillStyle='#1d1a19';x.beginPath();x.arc(0,0,26,0,7);x.moveTo(11,0);x.arc(0,0,11,0,7,true);x.fill('evenodd');
    x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=3;x.beginPath();x.arc(0,0,20,Math.PI*1.1,Math.PI*1.5);x.stroke()});
  for(let v=0;v<3;v++)mk('pepr',v,(x)=>{x.rotate(v*1.1);x.lineCap='round';x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=13;x.beginPath();x.arc(3,14,30,Math.PI*1.12,Math.PI*1.88);x.stroke();
    x.strokeStyle='#2a6f2a';x.lineWidth=15;x.beginPath();x.arc(0,10,30,Math.PI*1.12,Math.PI*1.88);x.stroke();x.strokeStyle='#5fae4a';x.lineWidth=6;x.beginPath();x.arc(0,8,32,Math.PI*1.18,Math.PI*1.82);x.stroke();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.arc(0,6,34,Math.PI*1.3,Math.PI*1.6);x.stroke()});
  for(let v=0;v<4;v++)mk('saus',v,(x)=>{const R2=rng(7+v);R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();R2();
    /* crumbles first, then each shadow sits right under its own crumble (they used to land in different spots) */const cr=[];for(let i=0;i<5;i++){const cx=(R2()-.5)*30,cy=(R2()-.5)*30,r=10+R2()*7,pts=[];for(let k=0;k<9;k++)pts.push(r*(.75+R2()*.35));cr.push({cx,cy,r,pts})}
    const cp=(c,ox,oy)=>{x.beginPath();c.pts.forEach((rr,k)=>{const a=k/9*Math.PI*2;x.lineTo(c.cx+ox+Math.cos(a)*rr,c.cy+oy+Math.sin(a)*rr)});x.closePath()};
    x.fillStyle='rgba(0,0,0,.25)';cr.forEach(c=>{cp(c,2,3);x.fill()});
    cr.forEach(c=>{const g=x.createRadialGradient(c.cx-3,c.cy-3,1,c.cx,c.cy,c.r);g.addColorStop(0,'#9a6440');g.addColorStop(1,'#5e3620');x.fillStyle=g;cp(c,0,0);x.fill()});
    x.fillStyle='#e8d9a0';for(let i=0;i<6;i++){x.fillRect((R2()-.5)*36,(R2()-.5)*36,3,1.5)}x.fillStyle='rgba(255,220,180,.3)';x.beginPath();x.arc(-8,-8,4,0,7);x.fill()});
  for(let v=0;v<3;v++)mk('onion',v,(x)=>{x.rotate(v*1.3);x.lineCap='round';x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=6;x.beginPath();x.arc(3,18,34,Math.PI*1.1,Math.PI*1.9);x.stroke();
    x.strokeStyle='#c9a64e';x.lineWidth=8;x.beginPath();x.arc(0,14,34,Math.PI*1.1,Math.PI*1.9);x.stroke();x.strokeStyle='#fbf3d6';x.lineWidth=4;x.beginPath();x.arc(0,14,29,Math.PI*1.12,Math.PI*1.88);x.stroke();x.strokeStyle='#e3cf8c';x.lineWidth=2;x.beginPath();x.arc(0,14,25,Math.PI*1.15,Math.PI*1.85);x.stroke()})
  for(let v=0;v<3;v++)mk('jal',v,(x)=>{const R2=rng(31+v);const ja=R2()*6.3;for(let i=0;i<3;i++){const aa=ja+i*2.09+(R2()-.5)*.5,dd=13+R2()*5,cx=Math.cos(aa)*dd,cy=Math.sin(aa)*dd,r=12.5+R2()*2.5;x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(cx+2,cy+3,r,0,7);x.fill();
    x.fillStyle='#2f6b1f';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.fillStyle='#9fcf6a';x.beginPath();x.arc(cx,cy,r*.78,0,7);x.fill();x.fillStyle='#d9eeb0';x.beginPath();x.arc(cx,cy,r*.42,0,7);x.fill();
    x.fillStyle='#f6f0cf';for(let k=0;k<5;k++){const a=k/5*Math.PI*2+R2();x.beginPath();x.ellipse(cx+Math.cos(a)*r*.32,cy+Math.sin(a)*r*.32,1.8,1.1,a,0,7);x.fill()}}});
  for(let v=0;v<3;v++)mk('pine',v,(x)=>{const R2=rng(53+v);const pa=R2()*6.3;for(let i=0;i<4;i++){const aa=pa+i*1.57+(R2()-.5)*.6,dd=12+R2()*6,cx=Math.cos(aa)*dd,cy=Math.sin(aa)*dd,s=10+R2()*3;x.save();x.translate(cx,cy);x.rotate(R2()*6);
    x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.moveTo(-s+2,s*.6+3);x.lineTo(s+2,s*.6+3);x.lineTo(s*.55+2,-s*.7+3);x.lineTo(-s*.55+2,-s*.7+3);x.closePath();x.fill();
    const g=x.createLinearGradient(0,-s,0,s);g.addColorStop(0,'#ffe680');g.addColorStop(1,'#e8a91c');x.fillStyle=g;x.beginPath();x.moveTo(-s,s*.6);x.lineTo(s,s*.6);x.lineTo(s*.55,-s*.7);x.lineTo(-s*.55,-s*.7);x.closePath();x.fill();
    x.strokeStyle='rgba(190,130,20,.6)';x.lineWidth=1;x.beginPath();x.moveTo(-s*.3,-s*.6);x.lineTo(-s*.5,s*.55);x.moveTo(s*.3,-s*.6);x.lineTo(s*.5,s*.55);x.stroke();x.restore()}});}
function drawTop(x,t,px,py,s,rot,vi){buildSprites();const arr=TSPR[t];if(!arr){x.fillStyle='#999';x.beginPath();x.arc(px,py,s,0,7);x.fill();return}
  const v=arr[Math.abs(Math.floor(vi!=null?vi:px*7.3+py*3.1))%arr.length];x.save();x.translate(px,py);x.rotate(rot||0);const k=s*1.12;x.drawImage(v,-k*1.2,-k*1.2,k*2.4,k*2.4);x.restore()}

const SZ={pep:.082,saus:.075,mush:.085,pepr:.1,onion:.1,olive:.055,jal:.07,pine:.08};
function wedge(x,cx,cy,r,a0,a1){x.beginPath();if(a1-a0<6.28)x.moveTo(cx,cy);x.arc(cx,cy,r,a0,a1);x.closePath()}
const DENS={pep:82,saus:120,mush:66,pepr:58,onion:58,olive:70,jal:80,pine:70};
/* dense, even topping placement for a wedge; returns [{t,f,g,z}] */
function autoTops(kinds,span,seed,dk){const R=rng(seed||11),out=[];dk=dk||1;const share=kinds.length>2?.5:kinds.length>1?.66:1;
  kinds.forEach((t,ki)=>{const n=Math.max(2,Math.round((DENS[t]||30)*share*dk*span/(Math.PI*2)));const off=R();
    for(let i=0;i<n;i++){const f=.08+.84*Math.sqrt((i+.5)/n)+(R()-.5)*.08,g=((i*.618034+off+ki*.31)%1)*.9+.05+(R()-.5)*.05;out.push({t,f:Math.min(.92,f),g,z:.85+R()*.3})}});
  return out.sort((a,b)=>(a.t==='pep')-(b.t==='pep'))}
/* drawSlice is deterministic, so slices drawn the same way frame after frame are painted once into a small
   canvas and reused. Animated ones (changing size, angle or options) are drawn live as before. */
const SLC=new Map(),SLH=new Map(),slKey=(k,v)=>Array.isArray(v)&&v._kinds?{_k:v._kinds,_s:v._seed}:v;
function drawSlice(x,cx,cy,r,a0,a1,o){
  if(!(r>2)||!x.getTransform||(o&&o.live))return drawSliceRaw(x,cx,cy,r,a0,a1,o);
  const t=x.getTransform(),sc=Math.max(Math.hypot(t.a,t.b),Math.hypot(t.c,t.d)),px=r*sc;
  if(px>700||px<6)return drawSliceRaw(x,cx,cy,r,a0,a1,o);
  const key=r.toFixed(2)+'|'+a0.toFixed(4)+'|'+a1.toFixed(4)+'|'+sc.toFixed(2)+'|'+JSON.stringify(o||0,slKey);let e=SLC.get(key);
  if(!e){const h=(SLH.get(key)||0)+1;if(SLH.size>3000)SLH.clear();SLH.set(key,h);if(h<3)return drawSliceRaw(x,cx,cy,r,a0,a1,o);
    const half=r*1.18,c=document.createElement('canvas');c.width=c.height=Math.ceil(half*2*sc);const b=c.getContext('2d');b.setTransform(sc,0,0,sc,half*sc,half*sc);drawSliceRaw(b,0,0,r,a0,a1,o);
    e={c,half};SLC.set(key,e);if(SLC.size>180)SLC.delete(SLC.keys().next().value)}
  else{SLC.delete(key);SLC.set(key,e)}
  x.drawImage(e.c,cx-e.half,cy-e.half,e.half*2,e.half*2)}
function drawSliceRaw(x,cx,cy,r,a0,a1,o){
  o=o||{};const cw=o.cw||[.08,.13,.2][o.crust==null?1:o.crust],span=a1-a0,R=rng(Math.round((o.seed||0)+r*13+a0*100));
  // crust with char
  wedge(x,cx,cy,r,a0,a1);const gr=x.createRadialGradient(cx,cy,r*(1-cw),cx,cy,r);
  gr.addColorStop(0,'#eab768');gr.addColorStop(.5,'#d8984c');gr.addColorStop(1,'#a8622a');x.fillStyle=gr;x.fill();
  const ir=r*(1-cw);x.save();wedge(x,cx,cy,r,a0,a1);x.clip();
  x.fillStyle='rgba(70,30,10,.55)';const nc=Math.max(3,Math.round(span*r*.12));for(let i=0;i<nc;i++){const a=a0+R()*span,d=ir+R()*(r-ir);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.012+R()*r*.02,r*.008+R()*r*.012,a,0,7);x.fill()}
  x.fillStyle='rgba(255,235,190,.35)';for(let i=0;i<nc/2;i++){const a=a0+R()*span,d=ir+(r-ir)*(.2+R()*.4);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.012,0,7);x.fill()}
  // sauce
  wedge(x,cx,cy,ir,a0,a1);x.fillStyle=o.sauce?SAUCE[o.sauce]:'#ecc98f';x.fill();
  if(o.sauce==='og'){x.fillStyle='rgba(255,248,215,.85)';for(let i=0;i<span*r*.08;i++){const a=a0+R()*span,d=ir*(.1+R()*.86);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.008+R()*r*.008,r*.005+R()*r*.005,R()*3,0,7);x.fill()}
    x.fillStyle='rgba(60,100,30,.6)';for(let i=0;i<span*r*.05;i++){const a=a0+R()*span,d=ir*(.1+R()*.86);x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,Math.max(1,r*.007),Math.max(1,r*.007))}}
  const ch=o.cheese==null?2:o.cheese;
  if(o.shred){/* raw shredded mozzarella, batched into two strokes so it stays fast */const n=Math.round(span/2*Math.min(1100,r*9)*o.shred),P=new Path2D();
    for(let i=0;i<n;i++){const a=a0+R()*span,d=ir*Math.sqrt(.0005+R()*.9795),px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d,t=R()*6.28,l=r*(.025+R()*.03),c2=Math.cos(t)*l/2,s2=Math.sin(t)*l/2,b=(R()-.5)*l*.5;P.moveTo(px-c2,py-s2);P.quadraticCurveTo(px-s2*b/l*2+0,py+c2*b/l*2,px+c2,py+s2)}
    x.lineCap='round';x.strokeStyle='rgba(150,120,70,.45)';x.lineWidth=Math.max(1.2,r*.016);x.stroke(P);x.strokeStyle='#fbf6e6';x.lineWidth=Math.max(.8,r*.01);x.stroke(P)}
  else if(ch>0){wedge(x,cx,cy,ir*.985,a0,a1);const cg=x.createRadialGradient(cx,cy,0,cx,cy,ir);cg.addColorStop(0,ch===1?'rgba(250,224,150,.85)':'#f8db8a');cg.addColorStop(1,ch===1?'rgba(240,200,110,.85)':'#efc160');x.fillStyle=cg;x.fill();
    if(o.sauce==='red'){x.fillStyle='rgba(194,58,34,.55)';for(let i=0;i<span*r*.05;i++){const a=a0+R()*span,d=ir*(.3+R()*.66);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.02+R()*r*.03,r*.015+R()*r*.02,R()*3,0,7);x.fill()}}
    x.fillStyle='rgba(196,120,40,.45)';const ns=span*r*(ch>=3?.16:.09);for(let i=0;i<ns;i++){const a=a0+R()*span,d=ir*(.15+R()*.8);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.01+R()*r*.025,r*.008+R()*r*.018,R()*3,0,7);x.fill()}
    x.fillStyle='rgba(255,250,225,.5)';for(let i=0;i<ns*.6;i++){const a=a0+R()*span,d=ir*(.1+R()*.85);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.008+R()*r*.012,0,7);x.fill()}
    x.fillStyle='rgba(60,80,30,.55)';for(let i=0;i<ns*.4;i++){const a=a0+R()*span,d=ir*(.1+R()*.85);x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,Math.max(1,r*.008),Math.max(1,r*.008))}}
  else if(o.sauce==='red'){x.fillStyle='rgba(120,20,10,.25)';for(let i=0;i<span*r*.05;i++){const a=a0+R()*span,d=ir*(.2+R()*.75);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.012,0,7);x.fill()}}
  x.restore();
  const big=r<60?1.6:r<110?1.3:1;let tops=o.tops||[];if(tops._kinds)tops=autoTops(tops._kinds,span,tops._seed,1/(big*big));
  x.save();wedge(x,cx,cy,ir*1.0,a0,a1);x.clip();
  tops.forEach(p=>{const g=a0+span*p.g,f=ir*p.f;drawTop(x,p.t,cx+Math.cos(g)*f,cy+Math.sin(g)*f,r*(SZ[p.t]||.08)*big*(o.ts||1)*(p.z||1),g*3+p.f*7+p.z*9,p.f*97+p.g*131+(p.z||1)*17)});
  if(tops.some(p=>p.t==='pep')){x.fillStyle='rgba(230,120,30,.12)';wedge(x,cx,cy,ir,a0,a1);x.fill()}
  x.restore();
  wedge(x,cx,cy,r,a0,a1);x.strokeStyle='rgba(90,45,10,.35)';x.lineWidth=Math.max(1,r*.008);x.stroke();
}

/* scatter: returns a marker list that drawSlice fills densely (old n is ignored) */
function scatter(list,n,seed){const a=[];a._kinds=list;a._seed=seed||11;return a}

function getHi(k){try{return +localStorage.getItem('shArcade.'+k)||0}catch(e){return 0}}
function setHi(k,v){try{if(v>getHi(k))localStorage.setItem('shArcade.'+k,v)}catch(e){}return Math.max(v,getHi(k))}

let AC=null,muted=false;
/* chill synth: soft attack, warm low-pass, a little echo. Every game sound goes through here. */
let SFX=null;
function sfxBus(){if(SFX)return SFX;const comp=AC.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;lp.Q.value=.4;
  const dl=AC.createDelay(1);dl.delayTime.value=.21;const fb=AC.createGain();fb.gain.value=.3;const dlf=AC.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=1400;const wet=AC.createGain();wet.gain.value=.26;
  lp.connect(comp);lp.connect(dl);dl.connect(dlf);dlf.connect(fb);fb.connect(dl);dlf.connect(wet);wet.connect(comp);comp.connect(AC.destination);return SFX=lp}
function beep(f,d,type,vol){if(muted)return;try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  const bus=sfxBus(),t=AC.currentTime,err=(type==='sawtooth'&&f<400),dur=Math.max(.07,(d||.1)*(err?1.4:1.5));let fr=f;while(fr>1300)fr/=2;
  const v=Math.min(.085,(vol||.05)*(err?1.1:.95));
  const o=AC.createOscillator(),g=AC.createGain();o.type=err?'sine':(type==='sine'?'sine':'triangle');o.frequency.setValueAtTime(fr,t);if(err)o.frequency.exponentialRampToValueAtTime(fr*.62,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.03);
  if(!err){const o2=AC.createOscillator(),g2=AC.createGain();o2.type='sine';o2.frequency.value=fr*2.003;g2.gain.setValueAtTime(.0001,t);g2.gain.linearRampToValueAtTime(v*.25,t+.006);g2.gain.exponentialRampToValueAtTime(.0001,t+dur*.6);o2.connect(g2);g2.connect(bus);o2.start(t);o2.stop(t+dur+.03)}}catch(e){}}

/* size a canvas to its box at device pixels; returns 2d context in CSS px */
function fit(c){const r=c.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x,W:r.width,H:r.height}}

/* ---- Shared juice: particles, screen shake, celebration, sound toggle ---- */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const PARTS=[];
function burst(px,py,col,n,spd){if(RM)n=Math.min(n||14,4);for(let i=0;i<(n||14);i++){const a=Math.random()*6.283,v=(spd||170)*(.35+Math.random());PARTS.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-70,life:1,c:Array.isArray(col)?col[i%col.length]:col,s:2+Math.random()*4,r:Math.random()*6})}}
function partsStep(x,dt){for(let i=PARTS.length-1;i>=0;i--){const p=PARTS[i];p.vy+=480*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.5;p.r+=dt*8;if(p.life<=0){PARTS.splice(i,1);continue}
  x.save();x.globalAlpha=Math.max(0,p.life);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);x.restore()}}
let SHAKE=0;function shake(m){if(!RM)SHAKE=Math.max(SHAKE,m)}
function applyShake(x,dt){if(SHAKE>0){x.translate((Math.random()-.5)*SHAKE,(Math.random()-.5)*SHAKE);SHAKE=Math.max(0,SHAKE-dt*45)}}
/* floating score text */
const FLOATS=[];
function floatText(px,py,s,c,size){FLOATS.push({x:px,y:py,s,c:c||'#ffc23a',t:900,size:size||24})}
function floatsStep(x,dt){for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i];f.t-=dt*1000;f.y-=dt*40;if(f.t<=0){FLOATS.splice(i,1);continue}
  x.save();x.globalAlpha=Math.min(1,f.t/350);x.font=`bold ${f.size}px "American Typewriter","Courier Prime",ui-monospace,monospace`;x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(30,15,8,.7)';x.strokeText(f.s,f.x,f.y);x.fillStyle=f.c;x.fillText(f.s,f.x,f.y);x.restore()}}
/* full-screen confetti for big moments */
function celebrate(){if(RM)return;const cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';document.body.appendChild(cv);
  const d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*d;cv.height=H*d;const x=cv.getContext('2d');x.scale(d,d);
  const cols=['#c8321c','#ffc23a','#3f8a3a','#fff','#f6d27a'],ps=[...Array(140)].map(()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*900,vy:-300-Math.random()*700,r:Math.random()*6,c:cols[(Math.random()*5)|0],w:6+Math.random()*6}));
  const t0=performance.now();let last=t0;(function f(now){const dt=Math.min(.05,(now-last)/1000);last=now;x.clearRect(0,0,W,H);
    ps.forEach(p=>{p.vy+=900*dt;p.vx*=.99;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*10;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);x.restore()});
    if(now-t0<2200)requestAnimationFrame(f);else cv.remove()})(t0)}
/* sound toggle in every header */
try{muted=localStorage.getItem('shArcade.mute')==='1'}catch(e){}
addEventListener('DOMContentLoaded',()=>{const top=document.querySelector('.top');if(!top)return;const b=document.createElement('button');b.className='snd';const set=()=>{b.textContent=muted?'Sound off':'Sound on';b.setAttribute('aria-pressed',String(!muted))};set();
  b.onclick=()=>{muted=!muted;try{localStorage.setItem('shArcade.mute',muted?'1':'0')}catch(e){}set();if(!muted)beep(660,.06,'triangle')};top.appendChild(b)});
/* ---- Recorded one-shots in sfx/ (made in Suno). playHit(name, level, fallback) plays the clip, or the synth tone if it is not loaded yet.
   Each page loads only the clips it uses; they follow the Sound on/off button. ---- */
const HITS={rush:['ovendoor','sizzle','bell','clank'],prep:['knife','splat','squish'],dash:['crash','doorbell','screech','horn','coin'],toss:['whoosh','slap','tear'],peel:['scrape','flare'],catch:['plop','coin','bell'],
  stack:['clank','boxclose','crash'],memory:['flip','match'],spin:['wheel','prize'],scratch:['foil','prize'],tycoon:['cash','shopbell','crowd'],season:['cash','shopbell','crowd'],eighteen:['bell'],router:['cash']};
const HIT_RAW={},HIT_BUF={},HIT_AT={};let hitPage=(location.pathname.split('/').pop()||'').replace('.html','');
if(HITS[hitPage])addEventListener('load',()=>[...HITS[hitPage],'tap','highscore','gameover'].forEach(n=>fetch('sfx/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{HIT_RAW[n]=b;if(AC)hitDecode()}).catch(()=>{})));
function hitDecode(){for(const n in HIT_RAW){const b=HIT_RAW[n];delete HIT_RAW[n];try{AC.decodeAudioData(b,d=>{HIT_BUF[n]=d},()=>{})}catch(e){}}}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(muted||!HITS[hitPage])return;try{if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();hitDecode()}catch(e){}},{passive:true,capture:true}));
function playHit(n,vol,fb,rate){if(muted)return false;const d=HIT_BUF[n];if(!d||!AC){if(fb)fb();return false}
  const t=AC.currentTime;if(t-(HIT_AT[n]||-1)<.045)return true;HIT_AT[n]=t;
  try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=d;s.playbackRate.value=rate||1;g.gain.value=vol||.3;s.connect(g);g.connect(AC.destination);s.start()}catch(e){}return true}
const vary=()=>.94+Math.random()*.12;
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.btn,.snd'))playHit('tap',.14)});
/* a short rising jingle */
function jingle(){[523,659,784,988].forEach((f,i)=>setTimeout(()=>beep(f,.22,'sine',.05),i*85))}
function bump(el){if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}

/* ---- Sharing and beta reviews ---- */
const ARCADE_HOME='https://www.slice.house/arcade';
const WIX_CLIENT_ID=window.__WIX_CLIENT_ID||'00dad153-a9e4-4c0c-9b9c-4e789679336e';
const pageFile=()=>window.__page||(location.pathname.split('/').pop()||'index.html');
function shareURL(){const f=pageFile();return f&&f!=='index.html'?`${ARCADE_HOME}?game=${f.replace('.html','')}`:ARCADE_HOME}
function gameName(){const h=document.querySelector('.top h1');return h?h.textContent.trim():'Slice House Arcade'}
function shareLinks(msg,url){const u=encodeURIComponent(url),m=encodeURIComponent(msg),mu=encodeURIComponent(msg+' '+url);
  return[['Facebook',`https://www.facebook.com/sharer/sharer.php?u=${u}`,'#1877f2'],['X',`https://twitter.com/intent/tweet?text=${m}&url=${u}`,'#111'],['WhatsApp',`https://wa.me/?text=${mu}`,'#25d366'],['Text',`sms:?&body=${mu}`,'#3f8a3a'],['Email',`mailto:?subject=${encodeURIComponent('Play this pizza game')}&body=${mu}`,'#6b5a50']]}
function shareRow(msg,url,small,withReview){const d=document.createElement('div');d.className='share'+(small?' sm':'');
  d.innerHTML=(withReview?`<button class="sb rv" type="button">★ Review this game</button>`:'')+`<button class="sb copy" type="button">Copy link</button>`+shareLinks(msg,url).map(([n,h,c])=>`<a class="sb" href="${h}" target="_blank" rel="noopener" style="--c:${c}">${n}</a>`).join('');
  d.querySelector('.copy').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(url);b.textContent='Copied'}catch(err){b.textContent=url}setTimeout(()=>b.textContent='Copy link',1800)};
  const rv=d.querySelector('.rv');if(rv)rv.onclick=openReview;return d}
/* review form */
let revEl=null;
function openReview(){if(!revEl){revEl=document.createElement('div');revEl.className='revwrap';revEl.innerHTML=`<form class="revbox" novalidate><img src="logo-red.png" alt="" class="revlogo"><h2>Review ${gameName().replace(/[<>&]/g,'')}</h2><p class="help" style="margin:0 0 10px">We are in beta. Tell us the truth, it helps.</p>
  <fieldset><legend>How fun was it?</legend><div class="stars5">${[5,4,3,2,1].map(n=>`<input type="radio" name="r" id="rs${n}" value="${n}"><label for="rs${n}" aria-label="${n} star${n>1?'s':''}">★</label>`).join('')}</div></fieldset>
  <fieldset class="seg"><legend>Would you play it again?</legend>${['Yes','Maybe','No'].map(v=>`<input type="radio" name="p" id="rp${v}" value="${v}"><label for="rp${v}">${v}</label>`).join('')}</fieldset>
  <label class="fl">What did you like?<textarea name="l" rows="2" maxlength="600"></textarea></label>
  <label class="fl">What should we fix or add?<textarea name="f" rows="3" maxlength="1000"></textarea></label>
  <label class="fl">Your name (optional)<input name="n" maxlength="60" autocomplete="name"></label>
  <p class="revmsg" role="status"></p><div class="row"><button class="btn pri" type="submit">Send review</button><button class="btn" type="button" data-x>Close</button></div></form>`;
  document.body.appendChild(revEl);const f=revEl.querySelector('form');revEl.addEventListener('click',e=>{if(e.target===revEl||e.target.hasAttribute('data-x'))closeReview()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&revEl.classList.contains('on'))closeReview()});
  f.onsubmit=async e=>{e.preventDefault();const fd=new FormData(f),r=+fd.get('r')||0,msg=f.querySelector('.revmsg');if(!r){msg.textContent='Tap a star rating first.';return}
    const data={game:gameName(),rating:r,replay:fd.get('p')||'',liked:String(fd.get('l')||'').slice(0,600),fix:String(fd.get('f')||'').slice(0,1000),name:String(fd.get('n')||'').slice(0,60),playerId:playerId(),device:(innerWidth<700?'phone':'desktop')+' · '+navigator.userAgent.slice(0,120)};
    const btn=f.querySelector('[type=submit]');btn.disabled=true;msg.textContent='Sending…';
    try{await sendReview(data);msg.textContent='Got it. Thank you, that goes straight to the Slice House crew.';jingle();setTimeout(closeReview,1600);f.reset()}
    catch(err){try{const q=JSON.parse(localStorage.getItem('shArcade.reviewQueue')||'[]');q.push(data);localStorage.setItem('shArcade.reviewQueue',JSON.stringify(q))}catch(e2){}msg.textContent='Could not reach the server, so we saved it on this device and will send it next time you open a game.'}
    btn.disabled=false}}
  revEl.classList.add('on');setTimeout(()=>revEl.querySelector('input').focus(),50)}
function closeReview(){if(revEl)revEl.classList.remove('on')}
let tokP=null,tokAt=0;
async function wixToken(){if(!WIX_CLIENT_ID)throw new Error('no client');if(tokP&&Date.now()-tokAt>3*36e5)tokP=null;if(!tokP){tokAt=Date.now();tokP=fetch('https://www.wixapis.com/oauth2/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clientId:WIX_CLIENT_ID,grantType:'anonymous'})}).then(r=>{if(!r.ok)throw new Error('token');return r.json()}).then(j=>j.access_token).catch(e=>{tokP=null;throw e})}return tokP}
async function sendReview(data){const t=await wixToken();const r=await fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',headers:{Authorization:t,'Content-Type':'application/json'},body:JSON.stringify({dataCollectionId:'ArcadeFeedback',dataItem:{data}})});if(!r.ok)throw new Error('insert '+r.status);return r.json()}
async function flushReviews(){let q=[];try{q=JSON.parse(localStorage.getItem('shArcade.reviewQueue')||'[]')}catch(e){}if(!q.length)return;const left=[];for(const d of q){try{await sendReview(d)}catch(e){left.push(d)}}try{localStorage.setItem('shArcade.reviewQueue',JSON.stringify(left))}catch(e){}}
addEventListener('DOMContentLoaded',()=>{const main=document.querySelector('main');if(!main)return;const inGame=!!document.querySelector('.top h1'),title=gameName();
  setTimeout(flushReviews,3000);
  const box=document.createElement('section');box.className='sharebox';box.innerHTML=`<h3>${inGame?'Share '+title.replace(/[<>&]/g,''):'Share the arcade'}</h3>`;
  box.appendChild(shareRow(inGame?`Come play ${title} at the Slice House Arcade.`:'Free pizza games from Slice House. No ads, no catch. Come play.',shareURL(),false,inGame));main.appendChild(box);
  if(inGame)document.querySelectorAll('.overlay').forEach(ov=>{if(ov.id==='title')return;const inner=ov.firstElementChild;
    if(inner&&!inner.querySelector('.ovlogo')){const im=document.createElement('img');im.src='logo.png';im.alt='';im.className='ovlogo';inner.prepend(im)}
    new MutationObserver(()=>{if(ov.hidden){const o=ov.querySelector('.share');if(o)o.remove();return}
    const p=ov.querySelector('p'),h=ov.querySelector('h2');if(!p||ov.querySelector('.share'))return;const go=ov.querySelector('.btn,.gb');if(go&&!/again|back|run it|new|play|start a new/i.test(go.textContent))return;
    const sc=(p.textContent.match(/\d[\d,]*/)||[''])[0];const msg=`${h?h.textContent.replace(/\s+/g,' ').trim()+'! ':''}I just played ${title}${sc?' and scored '+sc:''} at the Slice House Arcade. Your turn.`;
    ov.firstElementChild.appendChild(shareRow(msg,shareURL(),true,true))}).observe(ov,{attributes:true,attributeFilter:['hidden']})})});

/* ---- Leaderboards (scores saved to slice.house) ---- */
const SCORE_CAP={prep:200000,rush:300000,weeds:450000,eighteen:60000,dough:3000,stack:500000,dash:500000,toss:100000,peel:100000,catch:50000,memory:20000,trivia:20000,ferment:5000,router:500000,tycoon:5000000,season:50000000};
const GAME_NAMES={prep:'Prep Ninja',rush:'Slice Rush',weeds:'Slice Rush: In the Weeds',eighteen:'The 18-Inch Challenge',dough:'Dough Master',stack:'Slice Stack',dash:'Delivery Dash',toss:'Dough Toss',peel:'Peel Pull',catch:'Topping Catch',memory:'Topping Memory',trivia:'Pizza Trivia',ferment:'Guess the Ferment',router:'Rush Hour Router',tycoon:'Slice House Operator',season:'Slice House Simulator',pie:'Pie or Die',nocontact:'No Contact'};
const MONEY_GAMES={tycoon:1,season:1,pie:1};
const fmtScore=(g,v)=>(MONEY_GAMES[g]?'$':'')+Math.round(v).toLocaleString();
const escH=t=>String(t).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
/* Slice House Arcade name check v2: shared by the games, the home widget and the server guard */
const NC_SUB=['pedo','paedo','pedofil','pdfile','pedobear','rape','rapist','raping','molest','incest','grope','groping','porn','sex','nude','naked','boob','tits','titty','titties','penis','vagina','dick','cock','pussy','cunt','fuck','fuk','fck','phuck','fvck','fuq','shit','sht','bitch','biatch','bich','bastard','whore','hoar','slut','skank','niga','niger','nigr','nigg','nibba','nikka','niglet','fagot','faggot','fagg','tranny','shemale','retard','spic','chink','chingchong','kike','kyke','wetback','beaner','gook','raghead','towelhead','sandnig','junglebunny','porchmonkey','jigaboo','golliwog','nazi','hitler','heil','siegheil','whitepower','whitepride','gasthe','lynch','jihad','hamas','alqaeda','taliban','terror','suicide','killyou','killall','killurself','killyourself','neckyourself','murder','shooter','schoolshoot','epstein','diddy','trump','biden','obama','kamala','putin','desantis','pelosi','libtard','cocaine','heroin','fentanyl','dildo','horny','jizz','orgasm','blowjob','handjob','rimjob','milf','booty','bootyc','hooker','pimp','genital','scrot','testic','wank','asshole','asswipe','asshat','dumbass','jackass','fatass','smartass','arsehole','butthole','buttplug','cumshot','cumslut','cumdump','creampie','deepthroat','ligma','sugma','deeznut','bofa','bendover','8008','boner','erection','clit','labia','anal','pegging','bdsm','fetish','onlyfans','admin','moderator','official','discordgg'];
const NC_WORD=['ass','asses','azz','hoe','hoes','ho','cum','coon','coons','tit','fag','fags','kys','kms','homo','nig','nigs','rapes','kill','kills','die','dies','sexy','sexx','kkk','arse','twat','prick','meth','weed','crack','gay','gays','dyke','dykes','bomb','bombs','bomber','isis','maga','anus','semen','fap','wtf','stfu','gtfo','milfs','thot','thots','incel','simp','poon','puta','puto','pendejo','verga','mierda','chinga','culo','merde','putain','scheisse','cazzo','staff','owner','mod','mods','nsfw','xxx','lsd','pcp'];
const NC_OK=['grape','drape','scrape','trapez','parapet','therapist','hancock','peacock','babcock','hitchcock','shuttlecock','cockburn','cockrell','cockatoo','cockatiel','cocker','dickens','dickson','dickinson','dickey','dickie','sussex','essex','middlesex','sexton','sextet','shiitake','shitake','matsushita','spice','spicy','spicer','spicu','spicol','vandyke','auspic','despicab','scunthorpe','bombay','bombshell','trumpet','cocktail','cockpit','assassin','nigeria','swank','pimple','analys','analog','canal','banal','arsenal','classic','sassy','assist','assum','assort','assembl','essay','hassle','lasso','tassel','embassy','cassid','massachu','kassand','bassett','tissue','titan','titus','title','petit','constitu','institu','substitu','stitch','dickerson','scuttle','hello','shell','michelle','rochelle','sheila'];
/* the worst words, also checked backwards and with sound-alike spellings */
const NC_SEVERE=['nigger','nigga','niga','nigr','faggot','fagot','kike','chink','tranny','retard','rape','pedo','cunt','fuck','shit','bitch','whore','slut','pussy','porn','nazi','hitler'];
const NC_CONF={'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','т':'t','в':'b','н':'h','і':'i','ј':'j','ѕ':'s','ԁ':'d','ɡ':'g','α':'a','ε':'e','ο':'o','ρ':'p','τ':'t','υ':'u','ν':'v','κ':'k','ι':'i','χ':'x','ß':'ss','æ':'ae','œ':'oe','ø':'o','ð':'d','þ':'th','ł':'l','đ':'d','ı':'i','ⓐ':'a'};
function ncNorm(s){return String(s||'').normalize('NFKC').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g,'').toLowerCase().replace(/[^\x00-\x7F]/g,c=>NC_CONF[c]||c).normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[0@4]/g,m=>({'0':'o','@':'a','4':'a'}[m])).replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/[5$]/g,'s').replace(/[7+]/g,'t').replace(/8/g,'b').replace(/9/g,'g').replace(/6/g,'g').replace(/2/g,'z')}
function ncCollapse(s){return s.replace(/(.)\1+/g,'$1')}
function ncLoose(s){return ncCollapse(s.replace(/ph/g,'f').replace(/ck/g,'k').replace(/q/g,'g').replace(/v/g,'u').replace(/c/g,'k').replace(/z/g,'s').replace(/kw/g,'qu').replace(/(uh|ah|ur|er|a)$/,'a'))}
function ncStrip(flat){let f=flat;NC_OK.forEach(w=>{f=f.split(w).join('_')});return f.split('_').filter(Boolean)}
function ncHit(parts,terms){return terms.some(b=>{const cb=ncCollapse(b);return parts.some(p=>p.includes(b)||ncCollapse(p).includes(cb))})}
const NC_BAD='That name will not fly here. Pick something friendly.';
function nameProblem(n){
  const raw=String(n||'').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g,'').trim();
  if(!raw)return 'Type a name or initials first.';
  if(raw.length>16)return 'Keep it to 16 characters.';
  if(!/^[\p{L}\p{N} ._'-]+$/u.test(raw))return 'Letters, numbers and spaces only.';
  if(!/\p{L}/u.test(raw))return 'Use at least one letter.';
  if(raw.split(/\s+/).length>3)return 'Keep it to three words or fewer.';
  if(/(^|\D)(69|420|666|1488|14\s?88|88\s?14|8008|80085|5318008|58008)(\D|$)/.test(raw)||/hh\s?88/i.test(raw))return NC_BAD;
  if(/\.(com|net|org|gg|io|xyz|tv|me|co|ly)\b|www|http/i.test(raw))return 'No web addresses in names.';
  const n0=ncNorm(raw).replace(/van\s+dyke/g,'vandyke');
  let words=n0.split(/[^a-z]+/).filter(Boolean);
  /* spaced or dotted letters like "a s s" or "f.u.c.k" count as one word */
  const singles=words.filter(w=>w.length===1).length;
  if(singles>=2&&singles>=words.length-1)words=words.concat(words.join(''));
  const base=words.slice();for(let i=0;i<base.length-1;i++)words.push(base[i]+base[i+1]);
  const flat=n0.replace(/[^a-z]/g,''),parts=ncStrip(flat);
  const looseParts=parts.map(ncLoose),looseSev=NC_SEVERE.map(ncLoose);
  const rev=parts.map(p=>p.split('').reverse().join(''));
  const wordHit=w=>NC_WORD.includes(w)||NC_WORD.includes(ncCollapse(w))||NC_WORD.includes(ncLoose(w));
  const bad=ncHit(parts,NC_SUB)
    ||looseParts.some(p=>looseSev.some(b=>p.includes(b)))
    ||ncHit(rev,NC_SEVERE)
    ||words.some(w=>wordHit(w)||(w.length>2&&w.endsWith('s')&&wordHit(w.slice(0,-1))))
    ||/k{3,}/.test(flat);
  return bad?NC_BAD:'';
}
function nameOk(n){return !nameProblem(n)}
const CZ_A=['Crusty','Saucy','Cheesy','Spicy','Doughy','Toasty','Zesty','Garlic','Golden','Flaky','Hot','Basil','Turbo','Dusty','Lucky'],CZ_B=['Carl','Rita','Pete','Gina','Tony','Lou','Vinny','Mo','Dee','Sal','Bo','Jax','Nico','Tess','Gus'];
function pizzaName(seed){let h=0;const s=String(seed==null?Math.random():seed);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return CZ_A[h%CZ_A.length]+' '+CZ_B[(h>>>8)%CZ_B.length]}
function censorName(n,seed){const c=String(n||'').replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g,'').replace(/[^\p{L}\p{N} ._'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);return c&&nameOk(c)?c:pizzaName(seed==null?c:seed)}


/* Player ID: a random tag kept on this device so the crew can see play history and ban a device */
function playerId(){let id='';try{id=localStorage.getItem('shArcade.pid')||''}catch(e){}
  if(!/^P-[A-Z0-9]{6}$/.test(id)){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';id='P-';for(let i=0;i<6;i++)id+=A[(Math.random()*A.length)|0];try{localStorage.setItem('shArcade.pid',id)}catch(e){}}return id}
let banP=null;
function bannedSet(){if(!banP)banP=wixQuery('ArcadeBans',{paging:{limit:1000}}).then(r=>new Set(r.map(x=>String(x.playerId||'').trim().toUpperCase()).filter(Boolean))).catch(()=>new Set());return banP}
async function amBanned(){return (await bannedSet()).has(playerId())}
async function cleanRows(rows){const b=await bannedSet();return rows.filter(x=>!b.has(String(x.playerId||'').toUpperCase())).map(x=>nameOk(x.name)?x:{...x,name:pizzaName(x._id||x.name)})}
const RN_A=['Crusty','Saucy','Cheesy','Spicy','Doughy','Toasty','Zesty','Garlic','Golden','Flaky','Hot','Basil','Turbo','Dusty','Lucky'],RN_B=['Carl','Rita','Pete','Gina','Tony','Lou','Vinny','Mo','Dee','Sal','Bo','Jax','Nico','Tess','Gus'];
function randomName(){return pizzaName(Math.random())}
/* play history: one row per finished game, with the player tag */
async function logPlay(game,score){try{let last=0;try{last=+localStorage.getItem('shArcade.lastLog.'+game)||0}catch(e){}if(Date.now()-last<8000)return;try{localStorage.setItem('shArcade.lastLog.'+game,Date.now())}catch(e){}
  if(!WIX_CLIENT_ID)return;const t=await wixToken();let nm='';try{nm=localStorage.getItem('shArcade.name')||''}catch(e){}
  await fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',headers:{Authorization:t,'Content-Type':'application/json'},body:JSON.stringify({dataCollectionId:'ArcadePlays',dataItem:{data:{playerId:playerId(),game,gameName:GAME_NAMES[game]||game,score:Math.round(score)||0,lastName:nm.slice(0,16),screen:(innerWidth<700?'phone':'desktop')}}})})}catch(e){}}

function cleanName(n){return String(n||'').replace(/\s+/g,' ').trim().slice(0,16)}
async function wixQuery(col,query){const t=await wixToken();const r=await fetch('https://www.wixapis.com/wix-data/v2/items/query',{method:'POST',headers:{Authorization:t,'Content-Type':'application/json'},body:JSON.stringify({dataCollectionId:col,query})});if(!r.ok)throw new Error('query '+r.status);return((await r.json()).dataItems||[]).map(x=>x.data)}
function weekStart(){const d=new Date();const day=(d.getDay()+6)%7;d.setHours(0,0,0,0);d.setDate(d.getDate()-day);return d.toISOString()}
async function topScores(game,weekly,limit){const filter={game:{$eq:game}};if(weekly)filter._createdDate={$gte:{$date:weekStart()}};
  try{return await wixQuery('ArcadeScores',{filter,sort:[{fieldName:'score',order:'DESC'}],paging:{limit:limit||10}})}catch(e){if(weekly){const all=await wixQuery('ArcadeScores',{filter:{game:{$eq:game}},sort:[{fieldName:'score',order:'DESC'}],paging:{limit:200}});const ws=weekStart();return all.filter(x=>(x._createdDate&&x._createdDate.$date||'')>=ws).slice(0,limit||10)}throw e}}
async function postScore(game,score,name){const body=JSON.stringify({dataCollectionId:'ArcadeScores',dataItem:{data:{game,gameName:GAME_NAMES[game]||game,name,score:Math.round(score),playerId:playerId()}}});
  for(let k=0;k<2;k++){const t=await wixToken();const r=await fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',headers:{Authorization:t,'Content-Type':'application/json'},body});if(r.ok)return(await r.json()).dataItem;
    if((r.status===401||r.status===403||r.status===428)&&k===0){tokP=null;continue}let why='';try{why=((await r.json()).message||'').slice(0,120)}catch(e){}const er=new Error('score '+r.status+(why?' '+why:''));er.status=r.status;throw er}}
/* scores that could not reach Wix wait on this device and go up on the next page load */
function queueScore(game,score,name){try{const q=JSON.parse(localStorage.getItem('shArcade.scoreQueue')||'[]');q.push({game,score:Math.round(score),name,at:Date.now()});localStorage.setItem('shArcade.scoreQueue',JSON.stringify(q.slice(-20)))}catch(e){}}
async function flushScores(){let q=[];try{q=JSON.parse(localStorage.getItem('shArcade.scoreQueue')||'[]')}catch(e){}if(!q.length)return;const left=[];for(const it of q){if(Date.now()-it.at>7*864e5)continue;try{await postScore(it.game,it.score,it.name)}catch(e){if(!(e.status>=400&&e.status<500))left.push(it)}}try{localStorage.setItem('shArcade.scoreQueue',JSON.stringify(left))}catch(e){}}
addEventListener('load',()=>setTimeout(()=>{flushScores().catch(()=>{})},2500));
function boardRows(rows,game,mine){return rows.length?`<ol class="lbl">${rows.map((x,i)=>`<li class="${mine&&x._id===mine?'me':''}"><b>${i+1}</b><span>${escH(x.name)}</span><i>${fmtScore(game,x.score)}</i></li>`).join('')}</ol>`:'<p class="help" style="margin:6px 0">Nobody yet. Be the first.</p>'}
let lbEl=null;
function openBoard(game,score){if(!SCORE_CAP[game])return;const capped=false;
  if(!lbEl){lbEl=document.createElement('div');lbEl.className='revwrap';document.body.appendChild(lbEl);lbEl.addEventListener('click',e=>{if(e.target===lbEl||e.target.hasAttribute('data-x'))lbEl.classList.remove('on')})}
  let saved='';try{saved=localStorage.getItem('shArcade.name')||''}catch(e){}
  lbEl.innerHTML=`<div class="revbox lbbox"><img src="logo-red.png" alt="" class="revlogo"><h2>${escH(GAME_NAMES[game])}</h2><p class="lbscore">${fmtScore(game,score)}</p>
  ${capped?'<p class="help">That score is off the charts, so it can not go on the board. Nice try though.</p>':`<form class="lbform"><label class="fl">Put your name on the board<input name="n" maxlength="16" value="${escH(saved)}" placeholder="Your name or initials" autocomplete="nickname"></label><div class="row"><button class="btn pri" type="submit">Post my score</button><button class="btn" type="button" data-rn>🎲 Random name</button><button class="btn" type="button" data-x>No thanks</button></div><p class="revmsg" role="status"></p></form>`}
  <div class="lbtabs row"><button class="btn on" type="button" data-w="1">This week</button><button class="btn" type="button" data-w="0">All time</button></div><div class="lbbody"><p class="help">Loading the leaderboard…</p></div>
  <div class="row" style="margin-top:10px"><button class="btn" type="button" data-x>Close</button></div></div>`;
  let weekly=true,mine=null;const body=lbEl.querySelector('.lbbody');
  const load=async()=>{body.innerHTML='<p class="help">Loading the leaderboard…</p>';try{body.innerHTML=boardRows((await cleanRows(await topScores(game,weekly,25))).slice(0,10),game,mine)}catch(e){body.innerHTML='<p class="help">Leaderboards show up on slice.house/arcade. They are not available in this preview.</p>'}};
  lbEl.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{weekly=b.dataset.w==='1';lbEl.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b));load()});
  const f=lbEl.querySelector('.lbform');if(f)f.onsubmit=async e=>{e.preventDefault();const msg=f.querySelector('.revmsg'),typed=f.n.value.trim();if(!typed){msg.textContent='Type a name or initials first.';return}const name=censorName(typed,Math.random()),swapped=name!==cleanName(typed);if(await amBanned()){msg.textContent='Posting scores is turned off for this device.';return}
    let last=0;try{last=+localStorage.getItem('shArcade.lastPost.'+game)||0}catch(e2){}if(Date.now()-last<20000){msg.textContent='Easy there. Try again in a few seconds.';return}
    const btn=f.querySelector('[type=submit]');btn.disabled=true;msg.textContent='Posting…';
    try{const it=await postScore(game,score,name);mine=it&&it.id;try{localStorage.setItem('shArcade.name',name);localStorage.setItem('shArcade.lastPost.'+game,Date.now())}catch(e3){}f.innerHTML=`<p class="revmsg">${swapped?'That name got bleeped. ':''}You are on the board as ${escH(name)}.</p>`;jingle();load()}
    catch(err){if(!(err.status>=400&&err.status<500)){queueScore(game,score,name);try{localStorage.setItem('shArcade.name',name)}catch(e4){}msg.textContent='The leaderboard did not answer, so your score is saved on this device and will post on its own next time you open a game.'}else{msg.textContent='The leaderboard turned that down ('+err.message+'). Tap Post my score to try again.'}btn.disabled=false}};
  {const rn=lbEl.querySelector('[data-rn]');if(rn)rn.onclick=()=>{f.n.value=randomName();f.querySelector('.revmsg').textContent=''}}
  lbEl.classList.add('on');load();const inp=lbEl.querySelector('input');if(inp)setTimeout(()=>inp.focus(),60)}
{const _setHi=setHi;setHi=function(k,v){const prev=getHi(k),r=_setHi(k,v);dailyScore(k,v);if(v<=prev&&/^(rush|weeds|prep|dash|toss|peel|catch|stack)$/.test(k))setTimeout(()=>playHit('gameover',.24),250);if(SCORE_CAP[k])logPlay(k,v);if(v>0&&SCORE_CAP[k]&&!RM_LB.off)setTimeout(()=>offerBoard(k,v),400);return r}}
const RM_LB={off:false};
/* After a round, Play again stays first. The leaderboard is one tap away instead of popping up over it. */
function offerBoard(k,v){const ov=document.getElementById('ov'),go=document.getElementById('go');
  if(!ov||!go||ov.hidden){return openBoard(k,v)}
  let b=ov.querySelector('.lbpost');if(!b){b=document.createElement('button');b.type='button';b.className='btn lbpost';go.after(b);
    go.addEventListener('click',()=>{const x=ov.querySelector('.lbpost');if(x)x.remove()},{once:true})}
  b.textContent='🏆 Post my score';b.onclick=()=>{openBoard(k,v);b.remove()};try{go.focus({preventScroll:true})}catch(e){}}
/* Arcade-wide leaderboard on the menu page: Hall of Fame (all time) and this week's champions */
/* Crowns: the best score of the last week anyone played a game holds the crown (weeks start Monday, Central time).
   Played this week: this week's champ. Not played this week: the last winner stays on as reigning champ. */
const crownDay=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
const rowWhen=x=>String(x._createdDate&&x._createdDate.$date||x._createdDate||'');
function weekOf(d){const n=Date.parse(crownDay.format(d)+'T00:00:00Z')/864e5;return n-((n+3)%7)}
function crownHolders(rows,now){const cur=weekOf(now||new Date()),g={};
  rows.forEach(x=>{const w=rowWhen(x);if(!w)return;const k=weekOf(new Date(w)),o=g[x.game];if(!o||k>o.week)g[x.game]={week:k,rows:[x]};else if(k===o.week)o.rows.push(x)});
  Object.values(g).forEach(o=>{o.fresh=o.week>=cur;const seen=new Set();o.top=o.rows.sort((a,b)=>b.score-a.score||rowWhen(a).localeCompare(rowWhen(b))).filter(x=>!seen.has(x.name)&&seen.add(x.name)).slice(0,3)});return g}
const mergeRows=(...l)=>{const m=new Map();l.flat().forEach(x=>m.set(x._id||x.game+x.name+x.score+rowWhen(x),x));return[...m.values()]};
async function arcadeBoard(el,weekly){const tk=el._tk=(el._tk||0)+1;el.innerHTML='<p class="help">Loading champions…</p>';
  try{const by=f=>wixQuery('ArcadeScores',{sort:[{fieldName:f,order:'DESC'}],paging:{limit:1000}});
    const rows=await cleanRows(mergeRows(...await Promise.all([by('_createdDate'),by('score')])));if(tk!==el._tk)return;
    {const sc=document.getElementById('sauce'),c=sc&&champSauce(rows);if(c&&!sc.firstChild)sc.innerHTML=sauceHTML(c)}
    let H=crownHolders(rows);if(!weekly){H={};rows.sort((a,b)=>b.score-a.score).forEach(x=>{if(!H[x.game])H[x.game]={top:[x]}})}
    const g=Object.keys(GAME_NAMES).filter(k=>H[k]);if(weekly)g.sort((a,b)=>H[b].fresh-H[a].fresh);
    const crowns={};g.forEach(k=>{const n=H[k].top[0].name;crowns[n]=(crowns[n]||0)+1});const kings=Object.entries(crowns).sort((a,b)=>b[1]-a[1]).slice(0,5);
    el.innerHTML=g.length?`<p class="help" style="margin:0 0 10px">${weekly?'New week every Monday. If nobody plays a game that week, its champ keeps reigning. Finish the week on top of a game you played and get a free dipping sauce the next week.':'The best score ever posted in each game.'}</p><div class="champs">${g.map(k=>{const x=H[k].top[0];return `<div class="champ${weekly&&!H[k].fresh?' reign':''}"><span>${escH(GAME_NAMES[k])}</span><b>${escH(x.name)}</b><i>${fmtScore(k,x.score)}</i>${weekly?`<em>${H[k].fresh?'👑 This week’s champ':'🏆 Reigning champ'}</em>`:''}</div>`}).join('')}</div><p class="help" style="margin-top:12px">${weekly?'Most crowns':'Most records'}: ${kings.map(([n,c])=>`${escH(n)} (${c})`).join(', ')}</p>`:`<p class="help">No scores yet. Play a game and grab the first crown.</p>`}
  catch(e){if(tk===el._tk)el.innerHTML='<p class="help">The live leaderboard shows up on slice.house/arcade.</p>'}}
/* Champ's sauce: finish a week on top of any game played that week and this device shows a free dipping sauce the next week.
   One per player per week. Same staff check as the spin prize: live clock, code, mark as used. */
const SAUCE_FROM=weekOf(new Date('2026-12-21T18:00:00Z'));
function champSauce(rows,now){const last=weekOf(now||new Date())-7;if(last<SAUCE_FROM)return null;const me=playerId(),H=crownHolders(rows.filter(x=>{const w=rowWhen(x);return w&&weekOf(new Date(w))===last&&GAME_NAMES[x.game]}),now);
  const won=Object.keys(H).filter(k=>H[k].top[0]&&H[k].top[0].playerId===me);return won.length?{won,week:last,name:H[won[0]].top[0].name}:null}
function sauceHTML(c){const d=n=>new Date(n*864e5).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric'}),code=betaCode(new Date(c.week*864e5).toISOString().slice(0,10),'champ');
  setTimeout(()=>{betaTick();if(!betaClock)betaClock=setInterval(betaTick,1000)},0);
  return `<div class="rcard${betaUsed(code)?' used':''}" style="margin:0 0 14px"><span class="kick">👑 Last week’s champ</span><h2>Free dipping sauce</h2><p>${escH(c.name)} won ${escH(c.won.map(k=>GAME_NAMES[k]).join(', '))}, week of ${d(c.week)}.</p><div class="code">${code}</div>
  <p class="how">Show this screen at any Slice House counter with an order. Good through Sunday, ${d(c.week+13)}.</p><div class="livebar"><span>LIVE</span><b data-live></b></div><p class="help">This live screen only, not a screenshot. One sauce per champ per week. Slice House staff play for bragging rights.</p>${betaUsed(code)?'':`<button class="btn" type="button" data-used="${code}">Staff only: mark as used</button>`}</div>`}
addEventListener('DOMContentLoaded',()=>{if(pageFile()!=='index.html')return;const first=document.querySelector('main .sec,main #grid');if(!first)return;const s=document.createElement('section');s.className='lbhome';
  s.innerHTML=`<div class="lbhead"><h2 class="sec" style="margin:0">Hall of Fame</h2><div class="row"><button class="btn on" type="button" data-aw="0" aria-pressed="true">All time</button><button class="btn" type="button" data-aw="1" aria-pressed="false">This week</button></div></div><div id="sauce"></div><div id="aboard"></div>`;
  first.parentNode.insertBefore(s,first);const el=s.querySelector('#aboard'),h=s.querySelector('h2');s.querySelectorAll('[data-aw]').forEach(b=>b.onclick=()=>{const wk=b.dataset.aw==='1';s.querySelectorAll('[data-aw]').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))});h.textContent=wk?'This week’s champions':'Hall of Fame';arcadeBoard(el,wk)});arcadeBoard(el,false)});

/* ---------- Slice Rewards: shared by Spin and Win and the scratch card ---------- */
const REWARDS_URL=window.__REWARDS_URL||'https://www.slice.house/_functions/sliceRewards';
const REW_FALLBACK={ok:true,spinPoints:0,prizes:[
 {key:'p5a',label:'5% off your order',wheel:'5% off',where:'store',odds:15},{key:'p10a',label:'10% off your order',wheel:'10% off',where:'store',odds:15},
 {key:'p5b',label:'5% off your order',wheel:'5% off',where:'store',odds:15},{key:'p15a',label:'15% off your order',wheel:'15% off',where:'store',odds:9},
 {key:'p5c',label:'5% off your order',wheel:'5% off',where:'store',odds:15},{key:'p10b',label:'10% off your order',wheel:'10% off',where:'store',odds:15},
 {key:'p20',label:'20% off your order',wheel:'20% off',where:'store',odds:7},{key:'p15b',label:'15% off your order',wheel:'15% off',where:'store',odds:9}],
 ladder:[],
 rules:['Beta: one free play per device, per day. It resets at midnight Central.','Show the live prize screen at any Slice House counter with an order. One discount per visit. Good for 14 days.','No purchase needed to play. Slice House can change or end this at any time.']};
let rewCfgP=null;
function rewardsConfig(){return Promise.resolve(REW_FALLBACK)}
function rewardsConfigLive(){if(!rewCfgP)rewCfgP=(window.__REWARDS_MOCK?Promise.resolve(window.__REWARDS_MOCK.cfg):fetch(REWARDS_URL).then(r=>r.json())).then(j=>j&&j.ok&&Array.isArray(j.prizes)&&j.prizes.length?j:REW_FALLBACK).catch(()=>REW_FALLBACK);return rewCfgP}
async function claimReward(email,game){if(window.__REWARDS_MOCK)return window.__REWARDS_MOCK.claim(email,game);return betaClaim(email,game)}
async function claimRewardLive(email,game){
  let r,j={};try{r=await fetch(REWARDS_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({action:'spin',email,game,consent:true,playerId:playerId()})});try{j=await r.json()}catch(e){}}catch(e){}
  if(!r||(!r.ok&&!j.error)||r.status>=500)return betaClaim(email,game);return j}
/* Beta mode: when the Wix rewards backend isn't live, the spin runs on this device.
   One spin per device per day, a checkable code, a live clock on the prize so staff can tell it's not an old screenshot,
   and a staff button that marks it used. Every win is logged to ArcadePlays for the daily report. */
const BETA_SALT='slice-beta-2026';
function betaHash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function betaCode(day,key){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let h=betaHash(day+'|'+key+'|'+playerId()+'|'+BETA_SALT),c='';for(let i=0;i<4;i++){c+=A[h%A.length];h=Math.floor(h/A.length)}return 'SH-'+day.slice(5).replace('-','')+'-'+c}
async function betaClaim(email,game){const day=ctDay(),w=lastWin();if(w&&w.day===day)return{ok:false,already:true,error:'You already played today. Next one in '+untilMidnightCT()+'.'};
  const P=REW_FALLBACK.prizes,tot=P.reduce((a,p)=>a+p.odds,0);let r=Math.random()*tot,prize=P[0];for(const p of P){r-=p.odds;if(r<0){prize=p;break}}
  let pts=0;try{pts=+localStorage.getItem('shArcade.betaPts')||0}catch(e){}const won=(REW_FALLBACK.spinPoints??5)+(prize.key==='pts25'?25:prize.key==='pts50'?50:0);pts+=won;try{localStorage.setItem('shArcade.betaPts',pts)}catch(e){}
  const res={ok:true,beta:true,prize,code:prize.where==='points'?'':betaCode(day,prize.key),expires:Date.now()+14*864e5,points:pts,pointsWon:won,day};
  try{const t=await wixToken();fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',headers:{Authorization:t,'Content-Type':'application/json'},body:JSON.stringify({dataCollectionId:'ArcadePlays',dataItem:{data:{playerId:playerId(),game,gameName:(game==='scratch'?'Scratch':'Spin and Win')+' beta prize',score:0,lastName:'',prize:prize.label,code:res.code||'',screen:(innerWidth<700?'phone':'desktop')}}})}).catch(()=>{})}catch(e){}
  return res}
function betaCheck(code){const m=/^SH-(\d{4})-([A-Z0-9]{4})$/.exec(String(code||'').toUpperCase());return !!m}
function betaUsed(code){try{return JSON.parse(localStorage.getItem('shArcade.betaUsed')||'[]').includes(code)}catch(e){return false}}
function betaMarkUsed(code){try{const a=JSON.parse(localStorage.getItem('shArcade.betaUsed')||'[]');a.push(code);localStorage.setItem('shArcade.betaUsed',JSON.stringify(a.slice(-50)))}catch(e){}}
let betaClock=0;function betaTick(){document.querySelectorAll('[data-live]').forEach(el=>{el.textContent=new Date().toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit'})});if(!document.querySelector('[data-live]')){clearInterval(betaClock);betaClock=0}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-used]');if(!b)return;const code=b.dataset.used;if(!confirmUse(b))return;betaMarkUsed(code);const card=b.closest('.rcard');if(card)card.classList.add('used');b.remove()});
function confirmUse(b){if(b.dataset.armed){return true}b.dataset.armed='1';b.textContent='Staff: tap again to confirm';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Staff only: mark as used'}},4000);return false}
function rewEmail(){try{return localStorage.getItem('shArcade.rewEmail')||''}catch(e){return''}}
function setRewEmail(v){try{v?localStorage.setItem('shArcade.rewEmail',v):localStorage.removeItem('shArcade.rewEmail')}catch(e){}}
function ctDay(){return new Date().toLocaleDateString('en-CA',{timeZone:'America/Chicago'})}
function untilMidnightCT(){const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'numeric',minute:'numeric',second:'numeric',hour12:false}).formatToParts(new Date()),g=t=>+(p.find(q=>q.type===t)||{value:0}).value;const s=86400-((g('hour')%24)*3600+g('minute')*60+g('second'));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h+'h '+m+'m'}
function lastWin(){try{const w=JSON.parse(localStorage.getItem('shArcade.rewLast')||'null');return w&&w.day===ctDay()?w:null}catch(e){return null}}
function saveWin(res){try{localStorage.setItem('shArcade.rewLast',JSON.stringify({...res,day:ctDay()}))}catch(e){}}
function rewardCardHTML(res){const p=res.prize||{},exp=res.expires?new Date(res.expires).toLocaleDateString([], {month:'short',day:'numeric'}):'',
  how=p.where==='merch'?'Use this code at checkout in the Slice House merch store on slice.house.':p.where==='points'?'Banked on your email. Save them up for bigger rewards.':'Show this screen at any Slice House counter with your order and we\'ll take it off.';
  if(res.beta&&!betaClock)setTimeout(()=>{betaTick();betaClock=setInterval(betaTick,1000)},0);
  return `<div class="rcard${res.beta&&res.code&&betaUsed(res.code)?' used':''}"><span class="kick">${res.redeemed?"Cashed in":"You won"}</span><h2>${escH(p.label||'')}</h2><p>${escH(p.detail||'')}</p>${res.code?`<div class="code">${escH(res.code)}</div>`:''}
  <p class="how">${how}${exp?' Good through '+exp+'.':''}</p>${(res.points||res.redeemed)?`<p class="pts">${res.redeemed?"Used "+(-res.pointsWon)+" points":"+"+(res.pointsWon||0)+" Slice Points today"} · <b>${res.points||0}</b> ${res.redeemed?"left":"total"}</p>`:''}
  ${res.beta?`<div class="livebar"><span>LIVE</span><b data-live></b></div>`:''}<p class="help">${res.beta?'Show this live screen at the counter, not a screenshot. One prize per visit.':res.emailed?'We also emailed this to you.':'Screenshot this. Lost it? The crew can look it up by your email.'} Next spin in ${untilMidnightCT()}.</p>${res.beta&&res.code&&p.where==='store'&&!betaUsed(res.code)?`<button class="btn" type="button" data-used="${escH(res.code)}">Staff only: mark as used</button>`:''}</div>`}
function rulesHTML(cfg){return `<details class="rules"><summary>Rules and odds</summary><ul>${cfg.rules.map(r=>`<li>${escH(r)}</li>`).join('')}</ul><table><tbody>${cfg.prizes.map(p=>`<tr><td>${escH(p.label)}</td><td>${p.odds}%</td></tr>`).join('')}</tbody></table>${cfg.spinPoints?`<p class="help">Every spin also adds ${cfg.spinPoints} Slice Points.</p>`:''}</details>`}
/* Sign-ups go to the private ArcadeSignups list in Wix (visitors can add, only site admins can read).
   A failed save is retried the next time the player opens Spin or Scratch. */
const SIGNUP_TEXT='Sign me up for Slice Rewards emails and Slice House deals. Unsubscribe anytime.';
let signupBusy=false;
async function saveSignup(email,when){const K='shArcade.rewSaved';try{if(when)localStorage.setItem('shArcade.rewAt',when);else when=localStorage.getItem('shArcade.rewAt')||'before Dec 23, 2026 (saved on return visit)';if(signupBusy||!email||localStorage.getItem(K)===email||!WIX_CLIENT_ID)return;signupBusy=true;const t=await wixToken();
  const r=await fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',keepalive:true,headers:{Authorization:t,'Content-Type':'application/json'},body:JSON.stringify({dataCollectionId:'ArcadeSignups',dataItem:{data:{email,consent:true,consentText:SIGNUP_TEXT,signedUpAt:when,game:pageFile().replace('.html',''),playerId:playerId()}}})});
  if(r.ok)localStorage.setItem(K,email)}catch(e){}finally{signupBusy=false}}
/* email gate: calls onGo(email) when the player is ready */
function rewardGate(el,{cta,onGo}){const saved=rewEmail();if(saved)saveSignup(saved);
  el.innerHTML=saved?`<p class="who">Playing as <b>${escH(saved)}</b> · <button class="linkb" type="button" data-chg>change</button></p><button class="btn pri big" type="button" data-go>${escH(cta)}</button><p class="revmsg" role="status"></p>`
   :`<form class="gate"><label>Your email<input type="email" name="e" required autocomplete="email" placeholder="you@example.com"></label>
     <label class="chk"><input type="checkbox" name="ok" required> ${SIGNUP_TEXT}</label>
     <button class="btn pri big" type="submit">${escH(cta)}</button><p class="revmsg" role="status"></p></form>`;
  const msg=el.querySelector('.revmsg');
  if(saved){el.querySelector('[data-chg]').onclick=()=>{setRewEmail('');rewardGate(el,{cta,onGo})};el.querySelector('[data-go]').onclick=e=>onGo(saved,e.currentTarget,msg)}
  else el.querySelector('form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,v=f.e.value.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){msg.textContent='That email does not look right.';return}if(!f.ok.checked){msg.textContent='Check the box to join Slice Rewards first.';return}setRewEmail(v);saveSignup(v,new Date().toLocaleString('en-US',{timeZone:'America/Chicago',dateStyle:'medium',timeStyle:'short'})+' Central');onGo(v,f.querySelector('[type=submit]'),msg)}}

/* ---------- shared scene backdrops (drawn once per size, then reused) ---------- */
const BDC={};
function backdrop(x,W,H,kind){const d=Math.min(2,window.devicePixelRatio||1),key=kind+W+'x'+H;let cv=BDC[key];
  if(!cv){cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(W*d));cv.height=Math.max(1,Math.round(H*d));const b=cv.getContext('2d');b.scale(d,d);const R=rng(7);let g;
    if(kind==='brick'||kind==='oven'){
      b.fillStyle=kind==='oven'?'#2a1710':'#4a2418';b.fillRect(0,0,W,H);
      const bh=kind==='oven'?18:22,bw=bh*2.3;for(let y=0,r=0;y<H;y+=bh,r++)for(let xx=-(r%2)*bw/2;xx<W;xx+=bw){const t=R();b.fillStyle=kind==='oven'?`rgb(${60+t*25|0},${32+t*14|0},${22+t*10|0})`:`rgb(${110+t*40|0},${48+t*20|0},${34+t*14|0})`;b.fillRect(xx+1.5,y+1.5,bw-3,bh-3)}
      b.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<40;i++)b.fillRect(R()*W,R()*H,2+R()*4,1+R()*2);
      if(kind==='oven'){g=b.createLinearGradient(0,H*.55,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');b.fillStyle=g;b.fillRect(0,0,W,H);
        // stone deck
        g=b.createLinearGradient(0,H*.62,0,H);g.addColorStop(0,'#8a6a4a');g.addColorStop(1,'#5a4230');b.fillStyle=g;b.fillRect(0,H*.62,W,H*.38);
        for(let i=0;i<220;i++){b.fillStyle=`rgba(${R()<.5?'30,20,10':'200,170,120'},${.08+R()*.12})`;b.beginPath();b.arc(R()*W,H*.62+R()*H*.38,.8+R()*2.2,0,7);b.fill()}
        b.fillStyle='rgba(20,10,5,.35)';for(let i=0;i<14;i++){b.beginPath();b.ellipse(R()*W,H*.65+R()*H*.33,8+R()*16,3+R()*5,0,0,7);b.fill()}
        g=b.createLinearGradient(0,0,0,H*.3);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,W,H*.3)}
      // warm glow
      g=b.createRadialGradient(W/2,H*1.05,10,W/2,H*1.05,Math.max(W,H)*.8);g.addColorStop(0,'rgba(255,150,50,.55)');g.addColorStop(.4,'rgba(255,110,30,.18)');g.addColorStop(1,'rgba(0,0,0,0)');b.fillStyle=g;b.fillRect(0,0,W,H);
      g=b.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');b.fillStyle=g;b.fillRect(0,0,W,H)}
    else if(kind==='beach'){g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3e8fcf');g.addColorStop(.55,'#9fd3ee');g.addColorStop(.72,'#ffe0b0');b.fillStyle=g;b.fillRect(0,0,W,H);
      b.fillStyle='rgba(255,245,210,.9)';b.beginPath();b.arc(W*.78,H*.2,Math.min(W,H)*.07,0,7);b.fill();g=b.createRadialGradient(W*.78,H*.2,2,W*.78,H*.2,Math.min(W,H)*.3);g.addColorStop(0,'rgba(255,240,190,.55)');g.addColorStop(1,'rgba(255,240,190,0)');b.fillStyle=g;b.fillRect(0,0,W,H);
      for(let i=0;i<5;i++){const cx=R()*W,cy=H*(.08+R()*.28),s=20+R()*30;b.fillStyle='rgba(255,255,255,.85)';[[0,0,1],[s*.7,s*.1,.8],[-s*.7,s*.15,.75],[s*.25,-s*.3,.7]].forEach(([dx,dy,k])=>{b.beginPath();b.arc(cx+dx,cy+dy,s*.5*k,0,7);b.fill()})}
      const sea=H*.62;g=b.createLinearGradient(0,sea,0,H*.78);g.addColorStop(0,'#2f86a8');g.addColorStop(1,'#5fb3c9');b.fillStyle=g;b.fillRect(0,sea,W,H*.16);
      b.strokeStyle='rgba(255,255,255,.35)';b.lineWidth=1.5;for(let i=0;i<30;i++){const xx=R()*W,yy=sea+4+R()*H*.14;b.beginPath();b.moveTo(xx,yy);b.lineTo(xx+8+R()*12,yy);b.stroke()}
      // pier and boats on the bay
      b.fillStyle='#7d6040';b.fillRect(W*.05,sea+H*.03,W*.28,4);for(let k=0;k<8;k++)b.fillRect(W*.06+k*W*.035,sea+H*.03,2,H*.04);
      [[.55,.04],[.7,.08],[.88,.03]].forEach(([fx,fy],i)=>{const bx=W*fx,by=sea+H*fy;b.fillStyle='#fff';b.beginPath();b.moveTo(bx-14,by);b.lineTo(bx+14,by);b.lineTo(bx+10,by+5);b.lineTo(bx-10,by+5);b.fill();b.beginPath();b.moveTo(bx,by-1);b.lineTo(bx,by-22);b.lineTo(bx+(i%2?12:-12),by-4);b.closePath();b.fillStyle=i===1?'#c8321c':'#f4ead6';b.fill()});
      // sand + palms
      g=b.createLinearGradient(0,H*.78,0,H);g.addColorStop(0,'#f0dfb4');g.addColorStop(1,'#e2c98f');b.fillStyle=g;b.fillRect(0,H*.78,W,H*.22);
      for(let i=0;i<120;i++){b.fillStyle='rgba(160,120,60,.18)';b.fillRect(R()*W,H*.78+R()*H*.22,1.5,1.5)}
      [[.06,1],[.94,-1]].forEach(([fx,dir])=>{const px=W*fx,py=H*.95,h=H*.5;b.strokeStyle='#7a5a34';b.lineWidth=6;b.beginPath();b.moveTo(px,py);b.quadraticCurveTo(px+dir*20,py-h*.6,px+dir*10,py-h);b.stroke();
        for(let f=0;f<7;f++){const a=f/7*Math.PI*2;b.strokeStyle=f%2?'#3f8a3a':'#2e6e2c';b.lineWidth=6;b.lineCap='round';b.beginPath();b.moveTo(px+dir*10,py-h);b.quadraticCurveTo(px+dir*10+Math.cos(a)*30,py-h+Math.sin(a)*14-10,px+dir*10+Math.cos(a)*55,py-h+Math.sin(a)*28+6);b.stroke()}b.lineCap='butt'})}
    else if(kind==='kitchen'||kind==='kitchenR'){const so=kind==='kitchenR'?W*.62:0;b.fillStyle='#f1ebe0';b.fillRect(0,0,W,H);b.strokeStyle='rgba(120,100,80,.16)';b.lineWidth=1;
      for(let y=0,r=0;y<H*.72;y+=16,r++){b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke();for(let xx=(r%2)*16;xx<W;xx+=32){b.beginPath();b.moveTo(xx,y);b.lineTo(xx,y+16);b.stroke()}}
      g=b.createRadialGradient(W*.5,H*.1,5,W*.5,H*.1,W*.6);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(1,'rgba(255,240,200,0)');b.fillStyle=g;b.fillRect(0,0,W,H);
      b.fillStyle='#7a4a2c';b.fillRect(so+W*.06,H*.2,W*.26,6);[['#c8321c',.08],['#e0a91f',.15],['#f4ead6',.22]].forEach(([c,fx])=>{const jx=so+W*fx;b.fillStyle=c;b.fillRect(jx,H*.2-26,W*.05,26);b.strokeStyle='rgba(70,40,20,.55)';b.lineWidth=1.5;b.strokeRect(jx+.75,H*.2-25.25,W*.05-1.5,24.5);b.fillStyle='rgba(70,40,20,.35)';b.fillRect(jx,H*.2-26,W*.05,4);b.fillStyle='rgba(255,255,255,.4)';b.fillRect(jx+3,H*.2-20,3,16)});
      g=b.createLinearGradient(0,H*.72,0,H*.76);g.addColorStop(0,'#e9edf1');g.addColorStop(1,'#9aa3ab');b.fillStyle=g;b.fillRect(0,H*.72,W,H*.04);
      g=b.createLinearGradient(0,H*.76,0,H);g.addColorStop(0,'#c99a62');g.addColorStop(1,'#a87645');b.fillStyle=g;b.fillRect(0,H*.76,W,H*.24);
      b.strokeStyle='rgba(90,55,25,.25)';for(let xx=0;xx<W;xx+=28){b.beginPath();b.moveTo(xx,H*.76);b.lineTo(xx,H);b.stroke()}
      for(let i=0;i<140;i++){b.fillStyle=`rgba(255,255,255,${.1+R()*.2})`;b.beginPath();b.arc(W*.5+(R()-.5)*W*.5,H*.76+R()*H*.22,.8+R()*2.4,0,7);b.fill()}}
    BDC[key]=cv}
  x.drawImage(cv,0,0,W,H)}

/* points ladder: status + cash in */
async function rewardPost(body){if(window.__REWARDS_MOCK&&window.__REWARDS_MOCK.post)return window.__REWARDS_MOCK.post(body);let r,j={};try{r=await fetch(REWARDS_URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({...body,consent:true,playerId:playerId()})});try{j=await r.json()}catch(e){}}catch(e){}if(!r||(!r.ok&&!j.error))j={ok:false,error:'Could not reach Slice Rewards right now.'};return j}
function ladderHTML(cfg,points){const L=cfg.ladder||REW_FALLBACK.ladder;if(points==null)return `<div class="ladder"><h3>Slice Points rewards</h3><p class="help">Every play banks points on your email. Cash them in for:</p><ul>${L.map(l=>`<li><b>${l.cost}</b> ${escH(l.label)}</li>`).join('')}</ul></div>`;
  const next=L.find(l=>l.cost>points),top=L[L.length-1].cost,pct=Math.min(100,points/(next?next.cost:top)*100);
  return `<div class="ladder"><h3>Your Slice Points: <span class="pts-n">${points}</span></h3>${next?`<div class="lbar"><div style="width:${pct}%"></div></div><p class="help">${next.cost-points} more for ${escH(next.label)}.</p>`:'<p class="help">You can cash in anything on the list.</p>'}
  <ul>${L.map(l=>`<li class="${points>=l.cost?'ok':''}"><b>${l.cost}</b> <span>${escH(l.label)}</span>${points>=l.cost?`<button class="btn pri sm" type="button" data-redeem="${l.key}">Cash in</button>`:''}</li>`).join('')}</ul><p class="revmsg" role="status"></p></div>`}
function mountLadder(el,cfg,points,onWin){if(!cfg.ladder||!cfg.ladder.length){el.innerHTML='';return}el.innerHTML=ladderHTML(cfg,points);el.querySelectorAll('[data-redeem]').forEach(b=>b.onclick=async()=>{const item=(cfg.ladder||REW_FALLBACK.ladder).find(l=>l.key===b.dataset.redeem),msg=el.querySelector('.revmsg');
  if(!confirmInline(b,`Use ${item.cost} points?`))return;b.disabled=true;msg.textContent='Cashing in…';const res=await rewardPost({action:'redeem',email:rewEmail(),key:item.key});
  if(!res.ok){msg.textContent=res.error||'Something went wrong.';b.disabled=false;return}mountLadder(el,cfg,res.points,onWin);onWin(res)})}
function confirmInline(b,txt){if(b.dataset.armed){return true}b.dataset.armed='1';const t=b.textContent;b.textContent=txt+' Tap again';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent=t}},3500);return false}
async function loadLadder(el,cfg,onWin){if(!cfg.ladder||!cfg.ladder.length){el.innerHTML='';return}const e=rewEmail();if(!e){mountLadder(el,cfg,null,onWin);return}const st=await rewardPost({action:'status',email:e});mountLadder(el,cfg,st&&st.ok&&st.mine?st.points:null,onWin)}

/* ---------- How to play: a guide for every game ---------- */
const HOWTO={
 rush:{goal:'Serve every customer the slice they ordered before they get tired of waiting.',steps:['Read the bubble over each customer: the base (Red Sauce or Oil & Garlic) and the toppings. Every base already has shredded mozzarella on it.','Tap that base on the rack to put a slice on the board.','Tap the topping bins to add toppings. Tap a bin again to take it back off.','Tap the board or Fire it to put the slice in the oven.','Pull it when the oven says PULL IT and the ring turns green. It goes to the customer who ordered it.'],phone:'Tap the rack, the bins, the board and the oven right in the picture, or use the buttons below it.',keys:'A picks Red Sauce, S picks Oil & Garlic, 1 to 9 add toppings (9 is extra cheese), Space fires, Q and E pull the ovens, X trashes the slice.',score:'Faster and perfectly baked slices score more and earn tips. A gold star order is a VIP worth double. Three customers walking out ends the rush.'},
 eighteen:{goal:'Top more 18-inch pies than the rival in 60 seconds.',steps:['Each pie comes with an order ticket: one topping, or a combo of 2 to 4.','Tap a topping bin (or press 1 to 6), then drag across your pie to load it up.','Fill every bar on the ticket and the pie goes out. The next ticket comes in right away.','Toppings that are not on the ticket do not count. Clean pies, fast pies and bigger combos score more.','The rival works the same tickets on the same 18-inch pie.'],phone:'Drag across the big pie.',keys:'Hold the mouse button and drag.',score:'About 30 pieces per pie does it. Spread is nice, but pieces that land on top of each other still count for half.'},
 stack:{goal:'Build whole pies by dropping falling slices into four tins.',steps:['A slice falls from the top. Move it over a tin and drop it.','Six slices of one topping make a full pie for 600 points.','Two toppings in a tin make a half and half for 225.','A third topping in the same tin ruins it and costs a strike. Plain cheese fits anywhere.','Hold a slice you do not want right now and swap it back later.'],phone:'Tap a tin to move there, tap it again to drop. Use the Hold button to save a slice.',keys:'Left and right arrows move. Down arrow or Space drops. H or Shift holds.',score:'Finish pies back to back for streak bonuses. Three strikes ends the game.'},
 dash:{goal:'Ride your scooter across Bay County, deliver pies and stay in one piece.',steps:['Switch lanes to dodge cars, cones and potholes. Cars with a blinking light are about to change lanes.','Houses with a pizza pin want a delivery: ride the lane right next to them to drop a pie.','You carry up to six pies. Grab pizza boxes on the road to reload.','Grab toppings in a row to raise your multiplier, and pass close to cars for close-call points.','Power-ups: lightning is turbo, the blue diamond is a shield, the U is a magnet, the heart gives a hit back.','Every shift has three missions in the corner for bonus points. Deliver while the bag is still hot (the little bar next to your pies) for bigger tips. Rain puddles make you slide for a moment.'],phone:'Tap the left or right side of the road, or swipe. The arrow buttons work too.',keys:'Left and right arrows or A and D switch lanes. P pauses.',score:'Each mission is worth 300. Each lap gets faster, then sunset, then the night shift. Three hits ends the shift.'},
 toss:{goal:'Stretch each dough ball from 8 inches to a full 18 without tearing it.',steps:['Watch the meter on the right sweep up and down.','Toss when it is in the green to stretch the dough.','Hit the thin white line for a perfect trick and a streak bonus.','Yellow stretches a little. Red tears the dough.','After 20 seconds each new dough ball is different, and the sweet spot slides down the meter.'],phone:'Tap anywhere on the game to toss.',keys:'Space or click to toss.',score:'Pies finished in fewer tosses score more. The meter speeds up every pie. Three tears ends your shift.'},
 peel:{goal:'Pull every pie out of the oven at a perfect golden bake.',steps:['Pies slide into the oven by themselves.','The ring around each pie fills as it bakes.','Tap a pie to pull it when its ring turns green.','Too early is doughy. If the ring goes black, it burned. Watch out for flare-ups.','After 20 seconds a table rushes one pie. Pull it perfect before its timer runs out for a big bonus.'],phone:'Tap the pie you want to pull.',keys:'Keys 1 to 6 pull the matching spot, left to right, top to bottom.',score:'Back-to-back perfect pulls multiply your points. Three burnt pies ends the game.'},
 prep:{goal:'Prep the fresh toppings for the prep list before they hit the floor.',steps:['Whole toppings get tossed up over the prep table: black olives, mushrooms, green peppers, yellow onions, pineapple, tomatoes and jalapeños.','Swipe across them to cut them. Cut several in one swipe for a combo.','Fill the prep list in the corner for a big bonus, then a bigger list comes in.','Pineapples are tough and take two cuts. Sparkly farm-fresh ones are worth five times as much.','Leave anything rotten or moldy alone. Cutting it, or letting fresh food hit the floor, costs a life.'],phone:'Swipe your finger across the toppings.',keys:'Drag the mouse across them while holding the button. With a controller, hold A and sweep the right stick.',score:'Each cut scores, and cutting several in one swipe multiplies it. A full prep list pays a big bonus. You have five lives.'},
 catch:{goal:'Catch only the toppings on the order in 60 seconds.',steps:['The order card above the game shows what this pie needs.','Slide the pie to catch those toppings and dodge the rest.','Fill the order for a bonus and a fresh order.','Gold coins are 50 points. Blue arrows make your pie wider for a bit.','After 20 seconds seagulls swoop in. Slide out of the way or they steal a topping.'],phone:'Drag anywhere on the game to slide the pie.',keys:'Left and right arrows.',score:'A wrong topping costs points. Keep a streak of good catches for extra points.'},
 wordle:{goal:'Guess the five-letter pizza word in six tries.',steps:['Type any five letters and press Enter.','Green means the right letter in the right spot.','Yellow means the letter is in the word but in a different spot.','Gray means the letter is not in the word.','A new word comes out every day at midnight. Practice word gives you extra rounds.'],phone:'Use the keyboard on the screen.',keys:'Type letters, Enter to guess, Backspace to delete.',score:'Copy result shares your grid without spoiling the word. Keep your streak going day after day.'},
 memory:{goal:'Match every pair of topping cards in as few flips as you can.',steps:['Pick Easy, Normal or Hard.','Flip two cards. If they match, they stay face up.','If they do not match, they flip back. Remember where they were.','Match every pair to finish.'],phone:'Tap a card to flip it.',keys:'Tab to a card and press Enter or Space.',score:'Fewer wasted flips and a faster time score higher.'},
 sudoku:{goal:'Fill the board so every row, column and outlined box has one of each topping.',steps:['Pick a board size and difficulty.','Tap an empty square, then tap a topping in the tray below.','Shaded squares are given and cannot change.','Use Undo to take a move back, Hint for help, and Check to see mistakes.'],phone:'Tap a square, then tap a topping.',keys:'Number keys pick a topping from the tray.',score:'Solve it with fewer hints for a better finish.'},
 trivia:{goal:'Answer ten pizza questions as fast as you can.',steps:['Tap Start the round.','Each question gives you 15 seconds.','Tap the answer you think is right.','Stuck? Use the 50/50 once a round to remove two wrong answers.'],phone:'Tap an answer.',keys:'Tab to an answer and press Enter.',score:'Faster answers and answer streaks earn more points.'},
 ferment:{goal:'Look at a cut dough ball and guess how many hours it fermented.',steps:['Study the bubbles and how tall the ball sits.','Slide to your guess in hours.','Tap Lock it in to see how close you were.','Show reference doughs anytime if you want a refresher.'],phone:'Drag the slider, then tap Lock it in.',keys:'Arrow keys move the slider. Enter locks it in.',score:'Closer guesses score more over five rounds.'},
 dough:{goal:'Get every batch of dough to a perfect rise before dinner service.',steps:['Set the walk-in temperature. Colder is slower and tastes better.','Let the hours tick by and watch the rise in the tub.','Pull and bake when it has about doubled, right on the target band.','The walk-in creeps warmer and the kitchen gets in the way. Fix the door, put the tub back, keep adjusting.','Go past the collapse line and the dough is ruined.'],phone:'Drag the temperature slider, tap Pull and bake.',keys:'Arrow keys move the slider. Enter pulls the dough.',score:'Rise and flavor multiply. Hit the target band as close to service time as you can.'},
 build:{goal:'Build your own perfect slice. No timer, no pressure.',steps:['Pick a crust, sauce and cheese.','Pick from the Slice House menu, then tap the slice to drop it where you want. Fresh basil goes on after the bake, so it always lands on top.','Sprinkle a handful or Chef’s pick to fill it fast.','Name your slice and hit Taste test for a verdict.','Save to gallery keeps up to eight slices on this device.'],phone:'Tap buttons, then tap the slice.',keys:'Tab through the buttons, Enter to choose.',score:'Just for fun. Copy recipe shares it as text.'},
 tycoon:{goal:'Run Slice House on a walking street for 30 days and finish with the most money.',steps:['Each morning, set prices, prep dough balls and choose your crew.','Base pies bake in the morning. Slices get topped to order and finished in the oven.','Tap Open the doors and watch the day play out.','Spend on upgrades and marketing between days. Pay back any loan.'],phone:'Tap the buttons and sliders in each panel.',keys:'Tab through controls, Enter to press.',score:'Your score is the money you have after 30 days. Your game saves in this browser every morning.'},
 season:{goal:'Open your own Slice House on a startup budget and run it for a 12-week season, January to the holidays.',steps:['Pick a location, ovens, vendors and crew. Every choice is a trade-off between cost and quality.','Each week, plan prep, prices and promos with the forecast in mind.','Run the week, then read the report: sales, costs and what customers thought.','Save your shop to a file or get a save code to keep playing on another device.'],phone:'Tap the buttons in each panel. Speed up or skip to the report while a week runs.',keys:'Tab through controls, Enter to press.',score:'Finish 12 weeks with the most money for the leaderboard.'},
 router:{goal:'Run delivery dispatch through the 6 to 9 PM rush and keep the pies on time.',steps:['Each night is 3 minutes. One game minute is one real second.','Orders pop up on the map and cook for a few minutes. When a pin turns colored, it is ready to go.','Tap ready orders (on the map or the order rail) to build a route. The ETA under each stop shows if it will make it.','Hit Send driver. Your driver drives it street by street and comes back for more.','Jams, roadwork, wrecks, train crossings, one-way streets and storms show up as the nights go on.','Hit the boss\'s on-time target to make it to the next night. Miss it and the shift is over.'],phone:'Tap pins on the map, then Send driver.',keys:'Enter sends the driver, Backspace removes the last stop, P pauses.',score:'On-time deliveries score more the earlier they land, late ones score a little. Later nights multiply everything, and each night you survive adds a bonus.'},
 spin:{goal:'Spin once a day for 5 to 20 percent off your order.',steps:['Type your email and check the box to join Slice Rewards.','Tap Spin the wheel.','Whatever it lands on is yours: 5, 10, 15 or 20 percent off.','Show the live prize screen at any Slice House counter with your order.'],phone:'Tap Spin the wheel.',keys:'Tab to the button and press Enter.',score:'One free spin a day. Prizes are good for 14 days, one discount per visit.'},
 scratch:{goal:'Scratch a Slice House box lid once a day for 5 to 20 percent off your order.',steps:['Type your email and check the box to join Slice Rewards.','Tap Get today’s card.','Rub the foil with your finger or mouse to reveal your prize.','Show the live prize screen at any Slice House counter with your order.'],phone:'Rub the foil with your finger.',keys:'Tab to the card and press Enter to reveal it.',score:'One free card a day. Prizes are good for 14 days, one discount per visit.'}};
(function(){const k=(pageFile()||'').replace('.html',''),h=HOWTO[k];if(!h)return;const top=document.querySelector('.top');if(!top)return;
  const b=document.createElement('button');b.type='button';b.className='snd howbtn';b.innerHTML='<span aria-hidden="true">?</span><em> How to play</em>';b.setAttribute('aria-label','How to play');
  const snd=top.querySelector('.snd');snd?top.insertBefore(b,snd):top.appendChild(b);
  function open(full){if(document.querySelector('.howto'))return;window.shHold&&shHold(true);const d=document.createElement('div');d.className='howto'+(full?'':' quick');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','How to play');
    const touch=matchMedia('(pointer:coarse)').matches,ctl=touch?h.phone:h.keys,rules=`<ol>${h.steps.map(s=>`<li>${escH(s)}</li>`).join('')}</ol>
      <div class="ctl2"><p><b>On a phone:</b> ${escH(h.phone)}</p><p><b>On a computer:</b> ${escH(h.keys)}</p></div><p class="sc"><b>Scoring:</b> ${escH(h.score)}</p>`;
    d.innerHTML=full?`<div class="hbox"><div class="hhead"><img src="logo-red.png" alt=""><h2>How to play</h2></div><p class="goal">${escH(h.goal)}</p>${rules}<button class="btn pri" type="button">Let's play</button></div>`
      :`<div class="hbox"><div class="hhead"><img src="logo-red.png" alt=""><h2>${escH((typeof GAME_NAMES!=='undefined'&&GAME_NAMES[k])||document.title.split('·')[0].trim())}</h2></div><p class="goal">${escH(h.goal)}</p>${ctl?`<p class="qctl"><span aria-hidden="true">${touch?'👆':'⌨️'}</span> ${escH(ctl)}</p>`:''}<button class="btn pri" type="button">Let's play</button><details class="qmore"><summary>Full rules</summary>${rules}</details></div>`;
    const close=()=>{d.remove();window.shHold&&shHold(false);document.removeEventListener('keydown',esc);b.focus()},esc=e=>{if(e.key==='Escape')close()};
    d.addEventListener('click',e=>{if(e.target===d)close()});d.querySelector('button').onclick=()=>{close();const ov=document.getElementById('ov'),go=document.getElementById('go');if(ov&&go&&!ov.hidden&&!document.getElementById('diff'))go.click()};document.addEventListener('keydown',esc);document.body.appendChild(d);const hb=d.querySelector('.hbox');hb.tabIndex=-1;hb.focus({preventScroll:true});hb.scrollTop=0}
  b.onclick=()=>open(true);let seen=false;try{seen=!!localStorage.getItem('shArcade.how.'+k);localStorage.setItem('shArcade.how.'+k,'1')}catch(e){seen=true}
  if(!seen)setTimeout(()=>open(false),350)})();

/* ---- Standalone site (arcade.slice.house): offline install, full screen, visit stats ---- */
(()=>{
const inFrame=(()=>{try{return self!==top}catch(e){return true}})();
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let installEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e});
function tip(html){let d=document.getElementById('shTip');if(!d){d=document.createElement('div');d.id='shTip';d.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;max-width:min(92vw,420px);background:#1c1208;color:#f6e3a8;border:2px solid #f6e3a8;border-radius:14px;padding:14px 16px;font:15px/1.4 var(--type,monospace);box-shadow:0 8px 30px rgba(0,0,0,.4)';d.onclick=()=>d.remove();document.body.appendChild(d)}d.innerHTML=html+'<div style="opacity:.7;font-size:12px;margin-top:6px">Tap to close</div>'}
/* Home screen app: one button everywhere, a sheet with steps for each phone, and the native prompt where the browser has one */
const APP_URL='https://arcade.slice.house/';
const android=/Android/i.test(navigator.userAgent),iosOther=iOS&&/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent),inApp=/FBAN|FBAV|Instagram|Line\/|TikTok|Snapchat/i.test(navigator.userAgent);
function appSheet(){let d=document.getElementById('shApp');if(d)d.remove();d=document.createElement('div');d.id='shApp';
  d.style.cssText='position:fixed;inset:0;z-index:9998;background:rgba(20,10,6,.66);display:grid;place-items:end center;padding:12px';
  const step=(n,t)=>`<li style="display:flex;gap:10px;align-items:flex-start;margin:8px 0"><b style="flex:none;width:26px;height:26px;border-radius:50%;background:#cf3a1c;color:#fff;display:grid;place-items:center;font:bold 14px Rubik,sans-serif">${n}</b><span>${t}</span></li>`;
  const shareIc='<svg width="18" height="20" viewBox="0 0 18 22" style="vertical-align:-4px" aria-label="Share"><path d="M9 1v13M4.5 5.5 9 1l4.5 4.5" fill="none" stroke="#2a7bff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 9H2v12h14V9h-3" fill="none" stroke="#2a7bff" stroke-width="2" stroke-linejoin="round"/></svg>';
  let body;
  if(installEvt)body=`<p style="margin:4px 0 14px">One tap and it lives on your home screen with the slice icon. Opens full screen, plays offline.</p><button class="btn pri" id="shAppGo" style="width:100%;font-size:17px;padding:12px">Add Slice House Arcade</button>`;
  else if(inApp)body=`<ol style="list-style:none;padding:0;margin:6px 0">${step(1,'Tap the <b>⋯</b> menu at the top of this screen.')}${step(2,`Choose <b>Open in ${iOS?'Safari':'browser'}</b>.`)}${step(3,'Then tap <b>Get the app</b> again on the arcade.')}</ol>`;
  else if(iOS)body=`<ol style="list-style:none;padding:0;margin:6px 0">${step(1,`Tap the Share button ${shareIc} ${iosOther?'next to the address bar':'at the bottom of Safari (top on iPad)'}.`)}${step(2,'Scroll down and tap <b>Add to Home Screen</b>.')}${step(3,'Tap <b>Add</b>. The slice icon shows up on your home screen.')}</ol>${iosOther?'<p class="help" style="margin:4px 0 0">Don\'t see it? Open arcade.slice.house in Safari and try there.</p>':''}`;
  else if(android)body=`<ol style="list-style:none;padding:0;margin:6px 0">${step(1,'Tap the <b>⋮</b> menu in the top corner of your browser.')}${step(2,'Tap <b>Add to Home screen</b> or <b>Install app</b>.')}${step(3,'Tap <b>Install</b>. The slice icon shows up on your home screen.')}</ol>`;
  else body=`<ol style="list-style:none;padding:0;margin:6px 0">${step(1,'In Chrome or Edge, click the install icon <b>⊕</b> at the right end of the address bar.')}${step(2,'Click <b>Install</b>. The arcade opens in its own window with the slice icon.')}${step(3,'On a phone it\'s even better: open <b>arcade.slice.house</b> and tap <b>Get the app</b>.')}</ol>`;
  d.innerHTML=`<div role="dialog" aria-modal="true" aria-label="Get the Slice House Arcade app" style="width:min(440px,100%);background:#fff8ec;color:#1e1612;border-radius:20px 20px 16px 16px;padding:18px 18px 16px;font:15px/1.45 Rubik,sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.35);margin-bottom:max(0px,env(safe-area-inset-bottom))">
   <div style="display:flex;gap:14px;align-items:center;margin-bottom:6px"><img src="icons/apple-touch-icon.png?v=2" alt="" width="64" height="64" style="border-radius:15px;box-shadow:0 4px 14px rgba(0,0,0,.25)"><div><b style="font:bold 19px 'American Typewriter','Courier Prime',ui-monospace,monospace">Slice House Arcade</b><div style="color:#7a6a5a;font-size:13px">All 20 games on your home screen. Free, no ads.</div></div></div>
   ${body}<button class="btn" id="shAppX" style="width:100%;margin-top:10px">Not now</button></div>`;
  document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.remove()});d.querySelector('#shAppX').onclick=()=>d.remove();
  const go=d.querySelector('#shAppGo');if(go)go.onclick=async()=>{const ev=installEvt;installEvt=null;d.remove();try{ev.prompt();await ev.userChoice}catch(e){}}}
function getApp(){if(inFrame){logVisitNow();window.open(APP_URL+(pageFile()==='index.html'?'':pageFile())+'?install=1','_blank','noopener');return}appSheet()}
window.shGetApp=getApp;
addEventListener('appinstalled',()=>{const d=document.getElementById('shApp');if(d)d.remove();tip('<b>Done.</b> Look for the slice icon on your home screen.')});
/* ---- One nav bar for the whole arcade: Games | Controller | Get the App (+ full screen on computers) ----
   It sits in the page flow under the game header (above the hero on the home page), so it never covers anything. */
function shNav(){let n=document.querySelector('.shnav');if(n)return n;if(pageFile()==='widget.html')return null;
  const top=document.querySelector('.top'),hero=document.querySelector('.hero');if(!top&&!hero)return null;const pg=pageFile();
  n=document.createElement('nav');n.className='shnav';n.setAttribute('aria-label','Arcade');
  const item=(tag,txt,short,href,cur)=>{const e=document.createElement(tag);if(href)e.href=href;else e.type='button';e.innerHTML='<span aria-hidden="true">'+txt[0]+'</span><b>'+txt[1]+'</b>'+(short?'<i>'+short+'</i>':'');if(cur)e.setAttribute('aria-current','page');n.appendChild(e);return e};
  item('a',['🍕','Games'],0,'index.html',pg==='index.html');
  if('getGamepads' in navigator)item('a',['🎮','Controller'],0,'controller.html',pg==='controller.html');
  if(!standalone){const a=item('button',['📲','Get the App'],'App');a.classList.add('shapp-nav');a.title='Put the arcade on your home screen';a.onclick=e=>{e.stopPropagation();getApp()}}
  const tools=document.createElement('span');tools.className='shnav-tools';n.appendChild(tools);
  if(!iOS&&!android){const b=document.createElement('button');b.type='button';b.className='shfs';b.innerHTML='<span aria-hidden="true">⛶</span><b>'+(inFrame?'Open full size':'Full screen')+'</b>';b.title=inFrame?'Open in its own tab':'Full screen';
    b.onclick=async()=>{if(inFrame){logVisitNow();window.open(location.href.split('#')[0],'_blank','noopener');return}try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch(e){tip('Full screen isn\'t available in this browser.')}};tools.appendChild(b)}
  (top||hero).before(n);document.documentElement.classList.add('shhasnav');return n}
window.shNav=shNav;
addEventListener('DOMContentLoaded',()=>{shNav();
  const hero=document.querySelector('.hero');
  if(hero&&!standalone&&pageFile()!=='widget.html'){const a=document.createElement('button');a.className='btn shapp';a.type='button';a.textContent='📲 Get the app';a.title='Put the arcade on your home screen';a.onclick=e=>{e.stopPropagation();getApp()};
    a.style.cssText='margin-top:12px;background:#fff8ec;color:#cf3a1c;border-color:#fff8ec;font-weight:700';const col=hero.querySelector(':scope>div:not(.rays):not(.dots)');(col||hero).appendChild(a)}
  if(/[?&]install=1/.test(location.search)){setTimeout(appSheet,installEvt?0:900);history.replaceState(null,'',location.pathname)}
  /* gentle nudge on phones, once every two weeks, after a game or two */
  else if((iOS||android)&&!inFrame){let n=0,last=0;try{n=+localStorage.getItem('shArcade.pages')||0;last=+localStorage.getItem('shArcade.appNudge')||0;localStorage.setItem('shArcade.pages',n+1)}catch(e){}
    if(n>=2&&Date.now()-last>14*864e5)setTimeout(()=>{try{localStorage.setItem('shArcade.appNudge',Date.now())}catch(e){}const t=document.createElement('div');t.id='shNudge';t.style.cssText='position:fixed;left:10px;right:10px;bottom:max(10px,env(safe-area-inset-bottom));z-index:9997;display:flex;gap:10px;align-items:center;background:#1c1208;color:#f6e3a8;border:2px solid #f6e3a8;border-radius:14px;padding:10px 12px;font:14px/1.3 Rubik,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)';
      t.innerHTML='<img src="icons/favicon-64.png?v=2" width="36" height="36" alt="" style="border-radius:9px"><span style="flex:1">Play faster. Put the arcade on your home screen.</span><button class="btn pri" type="button" style="padding:7px 12px">Add</button><button type="button" aria-label="Close" style="background:none;border:0;color:#f6e3a8;font-size:20px;cursor:pointer">×</button>';
      t.querySelector('.btn').onclick=()=>{t.remove();appSheet()};t.querySelector('[aria-label=Close]').onclick=()=>t.remove();document.body.appendChild(t);setTimeout(()=>t.remove(),15000)},4000)}
});
/* visit stats: one row per page view with seconds spent, sent when the page is hidden */
const page=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
const t0=Date.now();let active=0,lastShow=document.visibilityState==='visible'?Date.now():0,sent=false;
const src=standalone?'home-screen app':inFrame?'slice.house embed':'arcade.slice.house';
let ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
if(typeof WIX_CLIENT_ID!=='undefined'&&WIX_CLIENT_ID)wixToken().catch(()=>{});
function logVisitNow(){if(sent||page==='board')return;if(lastShow){active+=Date.now()-lastShow;lastShow=0}
  const secs=Math.round(active/1000);if(secs<2)return;sent=true;
  try{if(typeof WIX_CLIENT_ID==='undefined'||!WIX_CLIENT_ID||!tokP)return;
    tokP.then(t=>fetch('https://www.wixapis.com/wix-data/v2/items',{method:'POST',keepalive:true,headers:{Authorization:t,'Content-Type':'application/json'},
      body:JSON.stringify({dataCollectionId:'ArcadeVisits',dataItem:{data:{playerId:playerId(),page,pageName:page==='index'?'Arcade home':(GAME_NAMES[page]||page),seconds:Math.min(secs,4*3600),source:src,referrer:ref.slice(0,80),screen:innerWidth<700?'phone':'desktop'}}})})).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(!lastShow)lastShow=Date.now();sent=false;active=0}else logVisitNow()});
addEventListener('pagehide',logVisitNow);
})();

/* ---- Music and sound cues (tracks by Slice House, made in Suno) ---- */
(()=>{
const pg=(location.pathname.split('/').pop()||'index.html').replace('.html','')||'index';
/* newest songs first, earlier ones after them */
const TRACKS={index:['lobby-neon-marina','lobby-select-your-slice','lobby-high-score','lobby-insert-slice','lobby-after-hours','index'],
  dash:['dash-quest','dash','dash-night'],rush:['rush-dungeon','rush'],eighteen:['eighteen-duel','eighteen'],prep:['prep-revenge','prep','prep-2'],stack:['stack-tower','stack'],
  toss:['toss-mage','toss'],peel:['peel-temple','peel'],catch:['catch-shower','catch'],wordle:['wordle-spellbook','wordle'],sudoku:['sudoku-oracle','sudoku'],memory:['memory-mushrooms','memory'],
  trivia:['trivia-quest','trivia'],ferment:['ferment-sage','ferment'],dough:['dough-legends','dough'],router:['router-realm','router'],spin:['spin-wheel','spin'],scratch:['scratch-treasure','scratch'],
  tycoon:['tycoon-kingdom','tycoon'],season:['season-empire','season'],build:['build-destiny','build']};
const COUNTER=/^(rush|eighteen|dash|prep|tycoon|season|peel)$/.test(pg), PRIZE=/^(spin|scratch)$/.test(pg);
let musicOn=true;try{musicOn=localStorage.getItem('shArcade.music')!=='0'}catch(e){}
/* the lobby plays a random song from the whole collection: a new pick each visit and after each song */
TRACKS.index=['build','build-destiny','catch','catch-shower','dash','dash-night','dash-quest','dough','dough-legends','eighteen','eighteen-duel','ferment','ferment-sage','index','lobby-after-hours','lobby-high-score','lobby-insert-slice','lobby-neon-marina','lobby-select-your-slice','memory','memory-mushrooms','peel','peel-temple','prep','prep-2','prep-revenge','router','router-realm','rush','rush-dungeon','scratch','scratch-treasure','season','season-empire','spin','spin-wheel','stack','stack-tower','sudoku','sudoku-oracle','toss','toss-mage','trivia','trivia-quest','tycoon','tycoon-kingdom','wordle','wordle-spellbook','mix/850-delivery-dash-highway-98','mix/850-delivery-dash-night-shift','mix/850-delivery-dash-rain-on-the-route','mix/850-delivery-dash-red-clay-run','mix/850-delivery-dash-swamp-mud-shuffle','mix/850-delivery-dash-the-garage','mix/arcade-boss-night','mix/arcade-daily-challenge','mix/arcade-final-ten-seconds','mix/arcade-holiday-lobby','mix/counter-shift-the-regulars','mix/crust-bandit-raccoon-on-the-patio','mix/delivery-dash-quest-for-the-golden-pie','mix/delivery-rush-joyride','mix/delivery-rush-pies-over-panama-city','mix/delivery-rush-storm-chaser','mix/delivery-rush-sunset-on-the-bay','mix/franchise-simulator-five-years-later','mix/franchise-simulator-main-theme','mix/franchise-simulator-open-for-business','mix/franchise-simulator-the-big-decision','mix/guess-the-ferment-the-sourdough-sage','mix/lobby-after-hours-free-play','mix/lobby-high-score-hangout','mix/lobby-insert-slice','mix/lobby-select-your-slice','mix/oven-escape-run-it-back','mix/patio-defense-pigeon-patrol','mix/pizza-connections-four-of-a-kind','mix/pizza-pinball-extra-ball','mix/restaurant-simulator-burger-joint','mix/restaurant-simulator-dive-bar','mix/restaurant-simulator-main-theme','mix/restaurant-simulator-seafood-shack','mix/restaurant-simulator-sushi-bar','mix/restaurant-simulator-taco-stand','mix/runaway-pie-downhill','mix/scratch-the-lid-treasure-under-the-box','mix/slice-house-operator-the-little-pizzeria-kingdom','mix/slice-rush-the-dinner-rush-dungeon','mix/spin-the-slice-wheel-of-mozzarella','mix/the-18-inch-challenge-duel-of-the-dough','mix/topping-drop-merge-them-up','mix/topping-memory-memory-of-the-mushrooms','mix/topping-sort-every-pie-in-its-place','mix/toss-to-the-beat-full-spin','mix/toss-to-the-beat-warm-up','mix/two-oven-tag-kitchen-chaos'];
const SHUF=pg==='index';
const list=TRACKS[pg]||[];let idx=0,audio=null,started=false;
/* the first visit opens on the newest song; each visit after that opens on the next one */
const NEXT='shArcade.song.'+pg;try{idx=(parseInt(localStorage.getItem(NEXT),10)||0)%(list.length||1)}catch(e){}
const pick=()=>{let last='';try{last=localStorage.getItem('shArcade.lastLobby')||''}catch(e){}let i;do{i=Math.floor(Math.random()*list.length)}while(list.length>1&&list[i]===last);return i};
if(SHUF&&list.length)idx=pick();
const saveNext=()=>{try{if(SHUF)localStorage.setItem('shArcade.lastLobby',list[idx]);else localStorage.setItem(NEXT,(idx+1)%list.length)}catch(e){}};
function track(){if(!list.length)return null;if(!audio){audio=new Audio();audio.preload='none';audio.volume=VOL;audio.preservesPitch=audio.webkitPreservesPitch=false;
  audio.addEventListener('ended',()=>{if(SHUF){saveNext();idx=pick()}else idx=(idx+1)%list.length;saveNext();audio.src='music/'+list[idx]+'.mp3';audio.play().catch(()=>{})})}
  if(!audio.src)audio.src='music/'+list[idx]+'.mp3';audio.loop=list.length===1;return audio}
function startMusic(){if(!musicOn||document.hidden)return;const a=track();if(a)a.play().then(()=>{if(!started)saveNext();started=true}).catch(()=>{})}
function stopMusic(){if(audio)audio.pause()}
/* the games set the pace: faster near the end, softer on pause and big moments */
const VOL=.32;let duckTil=0;
window.shMusic=(rate,level)=>{if(!audio)return;if(Math.abs(audio.defaultPlaybackRate-rate)>.001||Math.abs(audio.playbackRate-rate)>.001){audio.defaultPlaybackRate=rate;audio.playbackRate=rate}
  const want=VOL*level*(Date.now()<duckTil?.35:1),v=audio.volume;audio.volume=Math.max(0,Math.min(1,v+(want-v)*.5))};
/* browsers only allow sound after a tap or key press */
const kick=()=>{if(!started)startMusic();};
let cueReady=false;['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,kick,{passive:true}));
document.addEventListener('visibilitychange',()=>{document.hidden?stopMusic():(started&&musicOn&&audio&&audio.play().catch(()=>{}))});
/* short cues; they follow the Sound on/off button */
const cache={};let lastCue=0;
/* the old recorded cues are retired; music stays, game sounds are the soft synth above */
function cue(){}
window.shCue=cue;
let celebratedAt=0;
const _celebrate=celebrate;celebrate=function(){celebratedAt=Date.now();duckTil=celebratedAt+1600;const five=()=>[392,494,587,740,988].forEach((f,i)=>setTimeout(()=>beep(f,.5,'sine',.045),i*110));PRIZE?playHit('prize',.3,five):playHit('highscore',.28,five);return _celebrate.apply(this,arguments)};
/* Music on/off button next to Sound */
addEventListener('DOMContentLoaded',()=>{if(!list.length)return;const bar=document.querySelector('.top')||document.querySelector('.hero');if(!bar)return;
  const b=document.createElement('button');b.className='snd shmus';const set=()=>{b.textContent=innerWidth<600?(musicOn?'♪ On':'♪ Off'):(musicOn?'♪ Music on':'♪ Music off');b.title=musicOn?'Music on':'Music off';b.setAttribute('aria-pressed',String(musicOn))};set();
  b.onclick=e=>{e.stopPropagation();musicOn=!musicOn;try{localStorage.setItem('shArcade.music',musicOn?'1':'0')}catch(err){}set();musicOn?startMusic():stopMusic()};
  const nav=bar.classList.contains('hero')&&window.shNav&&window.shNav();if(nav){b.className='shmus';nav.querySelector('.shnav-tools').prepend(b)}else bar.appendChild(b)});

})();

/* ---- Shared game clock: pause, 3-2-1 countdown, music that follows the game ----
   Timed games read performance.now(), requestAnimationFrame and setTimeout, so freezing those three
   freezes the whole game. Real time keeps running for the menus. */
(()=>{
const pg=(location.pathname.split('/').pop()||'').replace('.html','');
const PAUSE=/^(catch|peel|prep|rush|eighteen|stack|toss|dough)$/.test(pg), COUNT=/^(catch|peel|prep|rush|eighteen|stack|toss|dash)$/.test(pg);
const rNow=performance.now.bind(performance),rRaf=window.requestAnimationFrame.bind(window),rTo=window.setTimeout.bind(window),rInt=window.setInterval.bind(window);
window.__real={now:rNow,raf:rRaf,to:rTo};
let ov=null,off=0,frozen=null,raf=[],late=[],mode='',box=null,seq=0,pbtn=null;
const playing=()=>!!ov&&ov.hidden;
if(PAUSE||COUNT){
  performance.now=()=>(frozen===null?rNow():frozen)-off;
  window.requestAnimationFrame=cb=>{if(frozen!==null){raf.push(cb);return 0}return rRaf(ts=>frozen!==null?raf.push(cb):cb(ts-off))};
  window.setTimeout=(fn,ms,...a)=>typeof fn!=='function'?rTo(fn,ms):rTo(()=>frozen!==null?late.push(()=>fn(...a)):fn(...a),ms);
}
function freeze(){if(frozen===null)frozen=rNow()}
function thaw(){if(frozen===null)return;off+=rNow()-frozen;frozen=null;const r=raf,l=late;raf=[];late=[];l.forEach(f=>f());r.forEach(f=>window.requestAnimationFrame(f))}
function clear(){seq++;if(box){box.remove();box=null}mode=''}
function countdown(){clear();freeze();mode='count';const my=seq,bd=ov.closest('.board')||ov.parentElement;box=document.createElement('div');box.className='shcount';box.setAttribute('aria-live','assertive');bd.appendChild(box);
  let n=3;(function tick(){if(my!==seq)return;if(n>0){box.innerHTML=`<b>${n}</b>`;beep(523,.12,'triangle',.05);n--;rTo(tick,600)}
    else{const b=box;box=null;mode='';b.classList.add('go');b.innerHTML='<b>Go!</b>';beep(784,.22,'triangle',.06);thaw();rTo(()=>b.remove(),500)}})()}
function resume(){if(mode!=='pause')return;if(COUNT)countdown();else{clear();thaw()}}
function pause(){if(!PAUSE||!playing()||mode==='pause'||document.querySelector('.howto'))return;clear();freeze();mode='pause';box=document.createElement('div');box.className='howto shpause';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Paused');
  box.innerHTML='<div class="hbox"><h2>Paused</h2><p>Your pie will keep. Pick up right where you left off.</p><button class="btn pri" type="button">Keep playing</button><a class="btn" href="index.html">Back to the arcade</a></div>';
  box.querySelector('button').onclick=resume;document.body.appendChild(box);box.querySelector('button').focus()}
/* reading How to play in the middle of a game holds the game too */
let held='';
window.shHold=on=>{if(!playing())return;if(pg==='router'){const p=document.getElementById('pz');if(on&&p.textContent==='Pause'){p.click();held='pz'}else if(!on&&held){held='';if(p.textContent!=='Pause')p.click()}return}
  if(!PAUSE&&!COUNT)return;if(on){clear();freeze();held='c'}else if(held){held='';if(COUNT)countdown();else thaw()}};
/* while held, keys belong to the menu, not the game */
if(PAUSE||COUNT)addEventListener('keydown',e=>{if(frozen!==null){if(document.querySelector('.howto:not(.shpause)'))return;
    if(mode==='pause'&&(e.key==='p'||e.key==='P'||e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();resume();return}
    if(mode==='pause'&&/^(Tab|Enter| )$/.test(e.key)){e.stopImmediatePropagation();return}
    e.stopImmediatePropagation();if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault();return}
  if(PAUSE&&playing()&&!e.repeat&&(e.key==='p'||e.key==='P'||e.key==='Escape')&&!document.querySelector('.howto')&&!e.target.closest('input,textarea')){e.preventDefault();e.stopImmediatePropagation();pause()}},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;if(PAUSE)pause()});
const num=id=>{const e=document.getElementById(id);return e?e.textContent:''};
function mood(){if(!playing()||frozen!==null)return 1;
  if(/^(catch|peel|eighteen)$/.test(pg)){const t=parseFloat(num('time'));if(t>0&&t<=10)return 1.14}
  if(/^(prep|dash)$/.test(pg)){const h=(num('lives')||num('hp')||num('hearts')).split('♥').length-1;if(h===1)return 1.07}
  if(/^(rush|stack|toss|peel)$/.test(pg)){const s=num(pg==='toss'?'tears':pg==='peel'?'burnt':'strikes').split('●').length-1;if(s===2)return 1.07}
  return 1}
addEventListener('DOMContentLoaded',()=>{ov=document.getElementById('ov');if(!ov)return;
  if(PAUSE){pbtn=document.createElement('button');pbtn.type='button';pbtn.className='snd shpz';pbtn.textContent='❚❚';pbtn.title='Pause (P)';pbtn.setAttribute('aria-label','Pause');pbtn.hidden=ov.hidden!==true;pbtn.onclick=pause;const s=document.querySelector('.top .snd');s?s.before(pbtn):document.querySelector('.top')?.appendChild(pbtn)
    /* touch tablets scroll the header away during play, so the pause button rides in the score row instead */
    const hudEl=document.querySelector('.hud');if(hudEl&&innerWidth>600&&matchMedia('(pointer:coarse)').matches){pbtn.classList.add('hudpz');hudEl.appendChild(pbtn)}}
  let was=ov.hidden;new MutationObserver(()=>{const h=ov.hidden;if(h===was)return;was=h;if(pbtn)pbtn.hidden=!h;
    /* one frame first, so the fresh board is on screen behind the numbers */
    if(h&&COUNT){const my=++seq;rRaf(()=>rTo(()=>{if(my===seq&&playing()&&mode===''&&frozen===null)countdown()},0))}
    if(!h&&mode!=='pause')clear()}).observe(ov,{attributes:true,attributeFilter:['hidden']});
  if(window.shMusic)rInt(()=>window.shMusic(mood(),mode==='pause'||held?.3:1),250)});
window.__clock=()=>({frozen:frozen!==null,mode,rate:mood()});
})();


/* ---- Daily challenge: one game and one target a day, the same for everyone, streak kept on this device ----
   Targets sit near the middle of what players really score (checked December 2026). */
const DAILY=[['rush',5000],['toss',1000],['dash',2500],['prep',400],['stack',20000],['catch',550],['eighteen',240],['peel',8000],['memory',650],['trivia',500]];
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const DAILY_BADGE=[[30,'Pie Legend'],[14,'Oven Boss'],[7,'Regular'],[3,'Warming Up']];
function daily(){const n=dayNo(),[k,target]=DAILY[n%DAILY.length];let d={};try{d=JSON.parse(localStorage.getItem('shArcade.daily')||'{}')||{}}catch(e){}
  const alive=d.last===n||d.last===n-1,streak=alive?(d.streak||0):0,best=d.best||0;
  return{game:k,name:GAME_NAMES[k],target,done:d.last===n,streak,best,badge:(DAILY_BADGE.find(b=>best>=b[0])||[])[1]||'',next:DAILY_BADGE.slice().reverse().find(b=>b[0]>best)}}
function dailyScore(k,v){const d=daily();if(d.done||k!==d.game||!(v>=d.target))return;const streak=d.streak+1,best=Math.max(d.best,streak);
  try{localStorage.setItem('shArcade.daily',JSON.stringify({last:dayNo(),streak,best}))}catch(e){return}
  const earned=DAILY_BADGE.find(b=>b[0]===streak&&d.best<streak);const t=document.createElement('div');t.className='dtoast';t.setAttribute('role','status');
  t.textContent=`Daily challenge done! ${streak} day${streak>1?'s':''} in a row.${earned?' New badge: '+earned[1]+'.':''}`;document.body.appendChild(t);setTimeout(()=>t.remove(),5200)}
/* ---------- Controllers: shared gamepad.js + per-game button layouts ---------- */
window.PAD_SETUP_URL='controller.html';
window.PAD_PROFILE=window.PAD_PROFILE||({
  catch:{name:'Topping Catch',arrows:true,help:{left:'Move the pie',right:'Move the pie'}},
  stack:{name:'Slice Stack',arrows:true,keys:{a:' ',b:'h',x:'h'},help:{left:'Move',right:'Move',down:'Drop fast',a:'Slam',b:'Hold',x:'Hold',rt:'Tap at cursor'}},
  dash:{name:'Delivery Dash',arrows:true,keys:{start:'p'},help:{left:'Change lane',right:'Change lane',start:'Pause'}},
  rush:{name:'Slice Rush',keys:{x:'a',y:'s',b:'x',l:'q',r:'e',rt:' '},help:{x:'Red Sauce base',y:'Oil & Garlic base',b:'Trash',l:'Pull oven 1',r:'Pull oven 2',rt:'Fire it',a:'Tap toppings and customers'}},
  router:{name:'Rush Hour Router',keys:{x:'Enter',y:'z'},help:{x:'Send driver',y:'Undo last stop',a:'Tap orders and drivers',start:'Pause'}},
  toss:{name:'Dough Toss',keys:{a:' '},help:{a:'Toss',rt:'Tap at cursor'}}
}[(location.pathname.split('/').pop()||'index.html').replace('.html','')]||{});
(function(){const s=document.createElement('script');s.src='gamepad.js?v=4';s.defer=true;document.head.appendChild(s)})();
/* controller setup lives in the nav bar (shNav) */

/* ---- Phone play mode: while a round runs, slim the header and bring the game into view ---- */
addEventListener('DOMContentLoaded',()=>{const ov=document.getElementById('ov');if(!ov)return;const root=document.documentElement;
  const upd=()=>{const on=ov.hidden;root.classList.toggle('shplaying',on);if(on&&innerWidth<=600){const t=document.querySelector('.hud')||ov.closest('.board');if(t)requestAnimationFrame(()=>t.scrollIntoView({block:'start',behavior:'instant'}))}};
  new MutationObserver(upd).observe(ov,{attributes:true,attributeFilter:['hidden']});upd()});
/* ---- Tablet and computer fit: size the playfield so the whole game, from the score row to the last
   control, fits the visible screen. On touch screens the page scrolls the header away during play, so the
   header isn't counted; on computers it is, so nothing needs scrolling. Phones (600 px and under) keep
   their own layouts. shFit(el,{end:'.pad',min,max,mode:'width'}) — mode 'width' shrinks a grid's width
   instead of setting a height. ---- */
(function(){const FITS=[];let busy=false,tmr=0;const coarse=matchMedia('(pointer:coarse)').matches;
  const T=(f,ms)=>(window.__real&&window.__real.to||setTimeout)(f,ms);
  const vis=e=>e&&e.offsetParent!==null&&e.getBoundingClientRect().height>0;
  function run(){if(busy)return;busy=true;let changed=false;const vh=window.visualViewport?visualViewport.height:innerHeight,big=innerWidth>600;
    for(const f of FITS){const {el,o}=f;if(!el.isConnected)continue;
      if(!big){if(el.dataset.fit){delete el.dataset.fit;el.style.height=f.h0;el.style.maxWidth=f.w0;changed=true}continue}
      const main=el.closest('main')||document.body,hud=main.querySelector('.hud');
      const ends=[el,...(o.end?[...document.querySelectorAll(o.end)]:[])].filter(vis);
      const sc=coarse&&!!document.getElementById('ov'),top=sc?(hud&&vis(hud)?hud:el).getBoundingClientRect().top+scrollY:0,bot=Math.max(...ends.map(e=>e.getBoundingClientRect().bottom))+scrollY;
      const r=el.getBoundingClientRect(),extra=(bot-top)-r.height,head=0;
      let t=vh-extra-head-(o.pad==null?14:o.pad);
      /* short computer windows: let the title bar scroll away instead of squashing the playfield */
      if(!sc&&hud&&vis(hud)&&t<380){const t2=t+(hud.getBoundingClientRect().top+scrollY);if(t2>t)t=Math.min(t2,380)}
      /* never smaller than the start card (title, mode buttons, start button), so it can't get cut off */
      const ovc=el.parentElement&&el.parentElement.querySelector('.overlay:not([hidden])>div');if(ovc)f.need=Math.max(f.need||0,ovc.scrollHeight+40);
      t=Math.max(o.min||260,f.need||0,Math.min(o.max||1e4,t));
      if(!el.dataset.fit){f.h0=el.style.height;f.w0=el.style.maxWidth;el.dataset.fit='1'}
      if(o.mode==='width'){const ratio=r.width/Math.max(1,r.height),pw=el.parentElement.clientWidth,w=Math.min(pw,Math.round(t*ratio));
        if(Math.abs((parseFloat(el.style.maxWidth)||pw)-w)>2){el.style.maxWidth=w+'px';el.style.marginLeft=el.style.marginRight='auto';changed=true}}
      else if(Math.abs(r.height-t)>2){el.style.height=Math.round(t)+'px';changed=true}}
    if(changed){dispatchEvent(new Event('resize'));o_cb()}busy=false}
  function o_cb(){FITS.forEach(f=>f.o.onfit&&f.o.onfit())}
  const sched=()=>{if(busy)return;clearTimeout(tmr);tmr=T(run,60)};
  const ro=window.ResizeObserver?new ResizeObserver(sched):null;
  window.shFit=function(el,o){if(!el)return;o=o||{};FITS.push({el,o});sched();T(run,400);T(run,1200);
    if(ro){const main=el.closest('main')||document.body;[main.querySelector('.hud'),...(o.end?document.querySelectorAll(o.end):[]),...[...main.children].filter(c=>c.contains(el)?false:c.getBoundingClientRect().top<el.getBoundingClientRect().top)].filter(Boolean).forEach(e=>ro.observe(e))}};
  addEventListener('resize',sched);window.visualViewport&&visualViewport.addEventListener('resize',sched);addEventListener('orientationchange',()=>T(run,250));
  document.fonts&&document.fonts.ready.then(sched);
  /* touch tablets: while a round runs, bring the score row to the top of the screen */
  addEventListener('DOMContentLoaded',()=>{const ov=document.getElementById('ov');if(!ov||!coarse)return;
    const go=()=>{if(!ov.hidden||innerWidth<=600)return;const t=document.querySelector('.hud');if(t)T(()=>t.scrollIntoView({block:'start',behavior:'instant'}),30)};
    new MutationObserver(go).observe(ov,{attributes:true,attributeFilter:['hidden']});addEventListener('resize',()=>T(go,120))})})();

/* start card: tap anywhere on it, or press Space or Enter, when it holds just one button (the Start or Play again button).
   Waits 0.7 s after the card appears so a last tap in a game doesn't restart it, and only clicks if the game hasn't already started. */
addEventListener('DOMContentLoaded',()=>{const ov=document.getElementById('ov');if(!ov)return;let at=performance.now();
  new MutationObserver(()=>{if(!ov.hidden)at=performance.now()}).observe(ov,{attributes:true,attributeFilter:['hidden']});
  const one=()=>{if(ov.hidden||performance.now()-at<700)return null;const bs=[...ov.querySelectorAll('button')].filter(b=>b.offsetParent);return bs.length===1&&!ov.querySelector('input,select,textarea,a[href]')?bs[0]:null};
  ov.addEventListener('click',e=>{if(e.target.closest('a,button,input,label,select'))return;const b=one();if(b)b.click()});
  addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='Enter')return;if(e.target.closest&&e.target.closest('input,textarea,button,a,select,[contenteditable]'))return;const b=one();if(!b)return;e.preventDefault();setTimeout(()=>{if(!ov.hidden&&one()===b)b.click()},0)})});
