/* Slice House test kitchen kit. Drawing, sound and juice copied from the live arcade so games port over unchanged.
   There is deliberately no network code here: nothing in the test kitchen can reach the live scores. */
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

const SAUCE={red:'#c23a22',og:'#e6c26a'};
function wedge(x,cx,cy,r,a0,a1){x.beginPath();if(a1-a0<6.28)x.moveTo(cx,cy);x.arc(cx,cy,r,a0,a1);x.closePath()}
function drawSlice(x,cx,cy,r,a0,a1,o){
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
    for(let i=0;i<n;i++){const a=a0+R()*span,d=ir*Math.sqrt(.01+R()*.97),px=cx+Math.cos(a)*d,py=cy+Math.sin(a)*d,t=R()*6.28,l=r*(.025+R()*.03),c2=Math.cos(t)*l/2,s2=Math.sin(t)*l/2,b=(R()-.5)*l*.5;P.moveTo(px-c2,py-s2);P.quadraticCurveTo(px-s2*b/l*2+0,py+c2*b/l*2,px+c2,py+s2)}
    x.lineCap='round';x.strokeStyle='rgba(150,120,70,.45)';x.lineWidth=Math.max(1.2,r*.016);x.stroke(P);x.strokeStyle='#fbf6e6';x.lineWidth=Math.max(.8,r*.01);x.stroke(P)}
  else if(ch>0){wedge(x,cx,cy,ir*.985,a0,a1);const cg=x.createRadialGradient(cx,cy,0,cx,cy,ir);cg.addColorStop(0,ch===1?'rgba(250,224,150,.85)':'#f8db8a');cg.addColorStop(1,ch===1?'rgba(240,200,110,.85)':'#efc160');x.fillStyle=cg;x.fill();
    if(o.sauce==='red'){x.fillStyle='rgba(194,58,34,.55)';for(let i=0;i<span*r*.05;i++){const a=a0+R()*span,d=ir*(.3+R()*.66);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.02+R()*r*.03,r*.015+R()*r*.02,R()*3,0,7);x.fill()}}
    x.fillStyle='rgba(196,120,40,.45)';const ns=span*r*(ch>=3?.16:.09);for(let i=0;i<ns;i++){const a=a0+R()*span,d=ir*(.15+R()*.8);x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.01+R()*r*.025,r*.008+R()*r*.018,R()*3,0,7);x.fill()}
    x.fillStyle='rgba(255,250,225,.5)';for(let i=0;i<ns*.6;i++){const a=a0+R()*span,d=ir*(.1+R()*.85);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.008+R()*r*.012,0,7);x.fill()}
    x.fillStyle='rgba(60,80,30,.55)';for(let i=0;i<ns*.4;i++){const a=a0+R()*span,d=ir*(.1+R()*.85);x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,Math.max(1,r*.008),Math.max(1,r*.008))}}
  else if(o.sauce==='red'){x.fillStyle='rgba(120,20,10,.25)';for(let i=0;i<span*r*.05;i++){const a=a0+R()*span,d=ir*(.2+R()*.75);x.beginPath();x.arc(cx+Math.cos(a)*d,cy+Math.sin(a)*d,r*.012,0,7);x.fill()}}
  x.restore();
  wedge(x,cx,cy,r,a0,a1);x.strokeStyle='rgba(90,45,10,.35)';x.lineWidth=Math.max(1,r*.008);x.stroke();
}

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
function fit(c){const r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);return{x,W:r.width,H:r.height}}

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
  const d=devicePixelRatio||1,W=innerWidth,H=innerHeight;cv.width=W*d;cv.height=H*d;const x=cv.getContext('2d');x.scale(d,d);
  const cols=['#c8321c','#ffc23a','#3f8a3a','#fff','#f6d27a'],ps=[...Array(140)].map(()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*900,vy:-300-Math.random()*700,r:Math.random()*6,c:cols[(Math.random()*5)|0],w:6+Math.random()*6}));
  const t0=performance.now();let last=t0;(function f(now){const dt=Math.min(.05,(now-last)/1000);last=now;x.clearRect(0,0,W,H);
    ps.forEach(p=>{p.vy+=900*dt;p.vx*=.99;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*10;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.w/2,-p.w/4,p.w,p.w/2);x.restore()});
    if(now-t0<2200)requestAnimationFrame(f);else cv.remove()})(t0)}
function jingle(){[523,659,784,988].forEach((f,i)=>setTimeout(()=>beep(f,.22,'sine',.05),i*85))}
function bump(el){if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}
const BDC={};
function backdrop(x,W,H,kind){const d=window.devicePixelRatio||1,key=kind+W+'x'+H;let cv=BDC[key];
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
    else if(kind==='kitchen'){b.fillStyle='#f1ebe0';b.fillRect(0,0,W,H);b.strokeStyle='rgba(120,100,80,.16)';b.lineWidth=1;
      for(let y=0,r=0;y<H*.72;y+=16,r++){b.beginPath();b.moveTo(0,y);b.lineTo(W,y);b.stroke();for(let xx=(r%2)*16;xx<W;xx+=32){b.beginPath();b.moveTo(xx,y);b.lineTo(xx,y+16);b.stroke()}}
      g=b.createRadialGradient(W*.5,H*.1,5,W*.5,H*.1,W*.6);g.addColorStop(0,'rgba(255,240,200,.5)');g.addColorStop(1,'rgba(255,240,200,0)');b.fillStyle=g;b.fillRect(0,0,W,H);
      b.fillStyle='#7a4a2c';b.fillRect(W*.06,H*.2,W*.26,6);[['#c8321c',.08],['#e0a91f',.15],['#f4ead6',.22]].forEach(([c,fx])=>{b.fillStyle=c;b.fillRect(W*fx,H*.2-26,W*.05,26);b.fillStyle='rgba(255,255,255,.4)';b.fillRect(W*fx+3,H*.2-22,3,18)});
      g=b.createLinearGradient(0,H*.72,0,H*.76);g.addColorStop(0,'#e9edf1');g.addColorStop(1,'#9aa3ab');b.fillStyle=g;b.fillRect(0,H*.72,W,H*.04);
      g=b.createLinearGradient(0,H*.76,0,H);g.addColorStop(0,'#c99a62');g.addColorStop(1,'#a87645');b.fillStyle=g;b.fillRect(0,H*.76,W,H*.24);
      b.strokeStyle='rgba(90,55,25,.25)';for(let xx=0;xx<W;xx+=28){b.beginPath();b.moveTo(xx,H*.76);b.lineTo(xx,H);b.stroke()}
      for(let i=0;i<140;i++){b.fillStyle=`rgba(255,255,255,${.1+R()*.2})`;b.beginPath();b.arc(W*.5+(R()-.5)*W*.5,H*.76+R()*H*.22,.8+R()*2.4,0,7);b.fill()}}
    BDC[key]=cv}
  x.drawImage(cv,0,0,W,H)}

const BS={};const BV=6;
function bsCanvas(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);return[c,x]}
function strand(x,R,len,w,col,edge,hi,curl){const a=R()*6.28,b=(R()-.5)*(curl||1.2),x0=Math.cos(a)*-len/2,y0=Math.sin(a)*-len/2,x1=Math.cos(a)*len/2,y1=Math.sin(a)*len/2,mx=(x0+x1)/2+Math.cos(a+1.57)*len*b*.4,my=(y0+y1)/2+Math.sin(a+1.57)*len*b*.4;
  const p=()=>{x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx,my,x1,y1)};x.lineCap='round';
  x.save();x.translate(2.5,3.5);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=w;p();x.stroke();x.restore();
  if(edge){x.strokeStyle=edge;x.lineWidth=w+2;p();x.stroke()}x.strokeStyle=col;x.lineWidth=w;p();x.stroke();if(hi){x.strokeStyle=hi;x.lineWidth=Math.max(1,w*.3);x.save();x.translate(-w*.15,-w*.2);p();x.stroke();x.restore()}}
function blob(x,R,rad,n,j){x.beginPath();for(let k=0;k<=n;k++){const a=k/n*6.28,r=rad*(1-j/2+R()*j);k?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()}
function shadowed(x,draw){x.save();x.translate(3,4);x.globalAlpha=.25;x.fillStyle='#000';draw(true);x.restore()}
const ART={
 pep(x,R){shadowed(x,()=>{x.beginPath();x.arc(0,0,42,0,7);x.fill()});const g=x.createRadialGradient(-10,-10,4,0,0,44);g.addColorStop(0,'#d8442a');g.addColorStop(.75,'#b52c18');g.addColorStop(1,'#7e1a0c');x.fillStyle=g;x.beginPath();x.arc(0,0,42,0,7);x.fill();
  x.strokeStyle='rgba(255,140,100,.55)';x.lineWidth=3;x.beginPath();x.arc(0,0,36,0,7);x.stroke();x.fillStyle='rgba(120,20,8,.35)';x.beginPath();x.arc(2,3,26,0,7);x.fill();
  x.fillStyle='rgba(250,200,170,.75)';for(let i=0;i<9;i++){const a=R()*6.28,d=R()*30;x.beginPath();x.ellipse(Math.cos(a)*d,Math.sin(a)*d,2+R()*3,1.5+R()*2,R()*3,0,7);x.fill()}
  x.strokeStyle='rgba(50,8,2,.7)';x.lineWidth=3;for(let i=0;i<3;i++){const a=R()*6.28;x.beginPath();x.arc(0,0,41,a,a+.4+R()*.5);x.stroke()}
  x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.ellipse(-14,-16,12,6,-.6,0,7);x.fill()},
 ham(x,R){const n=1+(R()<.5?1:0);for(let i=0;i<n;i++){x.save();x.translate((R()-.5)*30,(R()-.5)*30);x.rotate(R()*3);const w=26+R()*12,h=20+R()*10;
  shadowed(x,()=>{x.fillRect(-w/2,-h/2,w,h)});const g=x.createLinearGradient(-w/2,-h/2,w/2,h/2);g.addColorStop(0,'#f7b6a6');g.addColorStop(1,'#de8576');x.fillStyle=g;x.fillRect(-w/2,-h/2,w,h);
  x.fillStyle='rgba(180,80,70,.55)';x.fillRect(-w/2,h/2-5,w,5);x.fillStyle='rgba(255,230,220,.55)';x.fillRect(-w/2+3,-h/2+3,w*.5,3);x.restore()}},
 bacon(x,R){const n=2+((R()*2)|0);for(let i=0;i<n;i++){x.save();x.translate((R()-.5)*44,(R()-.5)*44);x.rotate(R()*6);const rad=13+R()*9;
  shadowed(x,()=>{blob(x,R,rad,9,.7);x.fill()});blob(x,R,rad,9,.7);const g=x.createLinearGradient(-rad,-rad,rad,rad);g.addColorStop(0,'#a8361d');g.addColorStop(1,'#6a1a0b');x.fillStyle=g;x.fill();x.strokeStyle='#3e0e04';x.lineWidth=2;x.stroke();
  x.strokeStyle='rgba(245,200,160,.85)';x.lineWidth=3+R()*2;x.lineCap='round';x.beginPath();x.moveTo(-rad*.7,(R()-.5)*6);x.quadraticCurveTo(0,(R()-.5)*14,rad*.7,(R()-.5)*6);x.stroke();
  x.fillStyle='rgba(30,5,0,.55)';for(let k=0;k<4;k++){x.beginPath();x.arc((R()-.5)*rad,(R()-.5)*rad,1.5,0,7);x.fill()}x.restore()}},
 chik(x,R){for(let i=0;i<7;i++){x.save();x.translate((R()-.5)*40,(R()-.5)*40);strand(x,R,26+R()*30,6+R()*4,i%3?'#efd6a6':'#e6c48c','#b98648','rgba(255,248,230,.8)',1.4);x.restore()}},
 ched(x,R){for(let i=0;i<12;i++){x.save();x.translate((R()-.5)*46,(R()-.5)*46);strand(x,R,22+R()*26,4+R()*1.5,i%2?'#f39b1d':'#f7ad34','#c86f0a','rgba(255,220,140,.8)',1.6);x.restore()}},
 shmozz(x,R){for(let i=0;i<12;i++){x.save();x.translate((R()-.5)*46,(R()-.5)*46);strand(x,R,22+R()*26,4+R()*1.5,i%2?'#fbf6e8':'#f4ecd2','#d9c79a','rgba(255,255,255,.9)',1.6);x.restore()}},
 mozz(x,R){shadowed(x,()=>{blob(x,R,44,18,.14);x.fill()});blob(x,R,44,18,.14);const g=x.createRadialGradient(-10,-10,4,0,0,46);g.addColorStop(0,'#ffffff');g.addColorStop(.65,'#fbf4e0');g.addColorStop(1,'#ecd9a8');x.fillStyle=g;x.fill();
  x.strokeStyle='rgba(200,160,90,.55)';x.lineWidth=2;x.stroke();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.ellipse(-12,-14,16,8,-.5,0,7);x.fill();
  x.fillStyle='rgba(210,150,70,.35)';for(let i=0;i<3;i++){x.beginPath();x.arc((R()-.5)*50,(R()-.5)*50,3+R()*4,0,7);x.fill()}},
 pepr(x,R){const n=1+(R()<.6?1:0);for(let i=0;i<n;i++){x.save();x.translate((R()-.5)*26,(R()-.5)*26);x.rotate(R()*6);const rr=30+R()*12,a0=R()*.6,a1=a0+1.3+R()*.8;x.lineCap='round';
  x.save();x.translate(3,4);x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=11;x.beginPath();x.arc(0,rr*.6,rr,a0+Math.PI,a1+Math.PI);x.stroke();x.restore();
  x.strokeStyle='#1f5e1c';x.lineWidth=11;x.beginPath();x.arc(0,rr*.6,rr,a0+Math.PI,a1+Math.PI);x.stroke();x.strokeStyle='#4f9e3a';x.lineWidth=6;x.beginPath();x.arc(0,rr*.6,rr-1,a0+Math.PI+.05,a1+Math.PI-.05);x.stroke();
  x.strokeStyle='rgba(220,255,200,.6)';x.lineWidth=2;x.beginPath();x.arc(0,rr*.6,rr+3,a0+Math.PI+.15,a1+Math.PI-.3);x.stroke();x.restore()}},
 yonion(x,R){const n=2;for(let i=0;i<n;i++){x.save();x.translate((R()-.5)*28,(R()-.5)*28);x.rotate(R()*6);const rr=24+R()*12;x.lineCap='round';
  x.save();x.translate(2,3);x.strokeStyle='rgba(0,0,0,.16)';x.lineWidth=7;x.beginPath();x.arc(0,rr*.5,rr,Math.PI*1.15,Math.PI*1.85);x.stroke();x.restore();
  x.strokeStyle='rgba(238,224,170,.95)';x.lineWidth=7;x.beginPath();x.arc(0,rr*.5,rr,Math.PI*1.15,Math.PI*1.85);x.stroke();x.strokeStyle='rgba(210,180,90,.8)';x.lineWidth=1.5;x.beginPath();x.arc(0,rr*.5,rr+3.5,Math.PI*1.17,Math.PI*1.83);x.stroke();x.restore()}},
 olive(x,R){x.save();x.translate((R()-.5)*8,(R()-.5)*8);shadowed(x,()=>{x.beginPath();x.ellipse(0,0,24,21,0,0,7);x.fill()});x.fillStyle='#1c1a1f';x.beginPath();x.ellipse(0,0,24,21,0,0,7);x.ellipse(0,0,10,9,0,0,7,true);x.fill('evenodd');
  x.strokeStyle='rgba(160,150,175,.7)';x.lineWidth=3;x.beginPath();x.ellipse(0,0,18,15,0,3.6,5.2);x.stroke();x.restore()},
 mush(x,R){shadowed(x,()=>{x.beginPath();x.ellipse(0,-6,36,24,0,Math.PI,0);x.lineTo(10,30);x.lineTo(-10,30);x.closePath();x.fill()});
  const p=()=>{x.beginPath();x.ellipse(0,-6,36,24,0,Math.PI,0);x.quadraticCurveTo(28,2,12,4);x.lineTo(11,30);x.quadraticCurveTo(0,34,-11,30);x.lineTo(-12,4);x.quadraticCurveTo(-28,2,-36,-6);x.closePath()};
  x.fillStyle='#efe4d0';p();x.fill();x.strokeStyle='#9c7d5a';x.lineWidth=3;p();x.stroke();x.strokeStyle='rgba(150,120,85,.55)';x.lineWidth=1.5;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*4,2);x.lineTo(i*9,-20);x.stroke()}
  x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.ellipse(-12,-16,10,4,-.3,0,7);x.fill()},
 jal(x,R){x.save();x.translate((R()-.5)*10,(R()-.5)*10);shadowed(x,()=>{x.beginPath();x.arc(0,0,24,0,7);x.fill()});x.fillStyle='#24661f';x.beginPath();x.arc(0,0,24,0,7);x.fill();x.fillStyle="#8fbf5e";x.beginPath();x.arc(0,0,18,0,7);x.fill();
  x.fillStyle='#e6efcf';x.beginPath();x.arc(0,0,7,0,7);x.fill();x.fillStyle='#f5eecb';for(let i=0;i<7;i++){const a=i/7*6.28+R();x.beginPath();x.ellipse(Math.cos(a)*11,Math.sin(a)*11,3,2,a,0,7);x.fill()}x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();x.arc(0,0,22,3.6,4.6);x.stroke();x.restore()},
 tom(x,R){shadowed(x,()=>{x.beginPath();x.arc(0,0,40,0,7);x.fill()});const g=x.createRadialGradient(-8,-8,4,0,0,42);g.addColorStop(0,'#f45e44');g.addColorStop(1,'#c2261a');x.fillStyle=g;x.beginPath();x.arc(0,0,40,0,7);x.fill();
  x.fillStyle='rgba(250,140,110,.85)';for(let i=0;i<5;i++){const a=i/5*6.28+.3;x.beginPath();x.ellipse(Math.cos(a)*19,Math.sin(a)*19,11,7,a,0,7);x.fill()}x.fillStyle='#f7e3a0';for(let i=0;i<5;i++){const a=i/5*6.28+.3;for(let k=0;k<2;k++){x.beginPath();x.arc(Math.cos(a)*(16+k*6),Math.sin(a)*(16+k*6),2,0,7);x.fill()}}
  x.strokeStyle='#a5180d';x.lineWidth=4;x.beginPath();x.arc(0,0,38,0,7);x.stroke();x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(-14,-16,10,5,-.6,0,7);x.fill()},
 pine(x,R){const n=2+(R()<.5?1:0);for(let i=0;i<n;i++){x.save();x.translate((R()-.5)*36,(R()-.5)*36);x.rotate(R()*6);const p=()=>{x.beginPath();x.moveTo(-14,-10);x.lineTo(14,-14);x.lineTo(10,12);x.lineTo(-10,14);x.closePath()};
  shadowed(x,()=>{p();x.fill()});const g=x.createLinearGradient(-14,-14,14,14);g.addColorStop(0,'#fff0a0');g.addColorStop(1,'#f1bf2e');x.fillStyle=g;p();x.fill();x.strokeStyle='#d39a14';x.lineWidth=2;x.stroke();x.strokeStyle='rgba(205,150,20,.55)';x.lineWidth=1.2;for(let k=-1;k<=1;k++){x.beginPath();x.moveTo(-10,k*7);x.lineTo(10,k*7+2);x.stroke()}x.restore()}},
 basil(x,R){const leaf=(a,s,dx,dy)=>{x.save();x.translate(dx,dy);x.rotate(a);const L=()=>{x.beginPath();x.moveTo(0,0);x.bezierCurveTo(s*.62,-s*.25,s*.5,-s*.95,0,-s*1.15);x.bezierCurveTo(-s*.5,-s*.95,-s*.62,-s*.25,0,0)};
  x.save();x.translate(3,4);x.fillStyle='rgba(0,0,0,.22)';L();x.fill();x.restore();const g=x.createLinearGradient(-s*.5,-s,s*.5,0);g.addColorStop(0,'#6cc04a');g.addColorStop(1,'#2a7426');x.fillStyle=g;L();x.fill();
  x.strokeStyle='rgba(20,70,20,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,-2);x.quadraticCurveTo(s*.05,-s*.6,0,-s*1.08);x.stroke();x.lineWidth=1;for(let k=1;k<=4;k++){const yy=-s*.2*k;x.beginPath();x.moveTo(0,yy);x.quadraticCurveTo(s*.2,yy-s*.08,s*.38,yy-s*.2);x.moveTo(0,yy);x.quadraticCurveTo(-s*.2,yy-s*.08,-s*.38,yy-s*.2);x.stroke()}
  x.fillStyle='rgba(255,255,255,.22)';x.beginPath();x.ellipse(-s*.15,-s*.6,s*.1,s*.3,.2,0,7);x.fill();x.restore()};
  const two=R()<.55;leaf(-.4+R()*.3,two?34:44,0,20);if(two)leaf(.7+R()*.3,30,4,16)}
};
const BSZ={pep:.17,ham:.12,bacon:.15,chik:.21,ched:.2,mozz:.22,pepr:.19,yonion:.19,olive:.1,mush:.16,jal:.11,tom:.19,pine:.13,basil:.2,shmozz:.13};
function buildArt(){if(BS.ok)return;BS.ok=1;Object.keys(ART).forEach(k=>{BS[k]=[];const R=rng(k.length*977+k.charCodeAt(0)*31);for(let v=0;v<BV;v++){const [c,x]=bsCanvas();ART[k](x,R,v);BS[k].push(c)}})}
/* ---- smooth on any phone: draw at 2x at most, and step the canvas resolution down if frames run long ---- */
const QUAL={real:window.devicePixelRatio||1,cap:2,min:1,fits:0};try{Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>Math.min(QUAL.real,QUAL.cap)})}catch(e){}
{const fk=fit,f0=c=>{QUAL.fits++;return fk(c)},L=new Map();fit=function(c){const g=f0(c);L.set(c,g);return g};
/* big screens start below full sharpness: at most about 3.2 million pixels a frame, which older iPads can fill */
const room=()=>{QUAL.big=Math.max(1.25,Math.sqrt(3.2e6/(innerWidth*innerHeight||1)));QUAL.cap=Math.min(QUAL.low||2,QUAL.big)};room();addEventListener('resize',room);
QUAL.step=v=>{QUAL.cap=QUAL.low=Math.max(QUAL.min,v);for(const[c,g]of L)if(c.isConnected)Object.assign(g,f0(c))};
let last=0,slow=0,sum=0,n=0;const watch=t=>{const d=t-last;last=t;if(d>0&&d<400&&!document.hidden){n++;sum+=d;if(d>24)slow++;if(n>=90||n>=30&&sum>n*40){const now=Math.min(QUAL.real,QUAL.cap);if(slow>n/2&&now>QUAL.min)QUAL.step(sum>n*55?1:now-.5);n=slow=sum=0}}requestAnimationFrame(watch)};requestAnimationFrame(watch)}

/* ---------- test kitchen additions ---------- */
/* Italian sausage: rough browned crumbles with fennel flecks */
ART.saus=(x,R)=>{for(let i=0;i<3;i++){x.save();x.translate((R()-.5)*46,(R()-.5)*46);x.rotate(R()*6);const rad=14+R()*8;
  shadowed(x,()=>{blob(x,R,rad,11,.45);x.fill()});blob(x,R,rad,11,.45);const g=x.createRadialGradient(-5,-6,1,0,0,rad*1.1);g.addColorStop(0,'#c48a5c');g.addColorStop(.6,'#96592f');g.addColorStop(1,'#5f3216');x.fillStyle=g;x.fill();x.strokeStyle='rgba(60,28,10,.7)';x.lineWidth=1.8;x.stroke();
  x.fillStyle='rgba(240,205,165,.7)';for(let k=0;k<4;k++){x.beginPath();x.arc((R()-.5)*rad*1.2,(R()-.5)*rad*1.2,1.2+R()*1.6,0,7);x.fill()}x.fillStyle='rgba(50,70,25,.7)';for(let k=0;k<3;k++)x.fillRect((R()-.5)*rad,(R()-.5)*rad,3,1.4);x.restore()}};
BSZ.saus=.16;
const MENU={pep:['Pepperoni','#c5301c'],saus:['Sausage','#96592f'],ham:['Ham','#f0a090'],bacon:['Bacon','#8a2814'],chik:['Chicken','#e6c48c'],ched:['Cheddar','#f39b1d'],mozz:['Fresh mozzarella','#fbf4e0'],pepr:['Green pepper','#4f9e3a'],yonion:['Yellow onion','#eee0aa'],olive:['Black olive','#2a2630'],mush:['Mushroom','#d9c5a2'],jal:['Jalapeño','#8fbf5e'],tom:['Tomato','#ee4a34'],pine:['Pineapple','#f6cf4a'],basil:['Basil','#4aa038']};
/* one topping sprite centred at px,py; size is the drawn box */
function art(x,k,px,py,size,rot,v){buildArt();const a=BS[k];x.save();x.translate(px,py);if(rot)x.rotate(rot);x.drawImage(a[(v||0)%BV],-size/2,-size/2,size,size);x.restore()}
/* scatter toppings over a unit disc, evenly */
function spread(keys,n,seed){const R=rng(seed||5),out=[];keys.forEach((k,ki)=>{for(let i=0;i<n;i++)out.push({t:k,a:(i*2.39996+ki*1.31+R()*.35),f:Math.sqrt((i+.55)/n)*.88,rot:R()*6.28,v:(R()*BV)|0})});
  out.sort((p,q)=>(p.t==='basil')-(q.t==='basil'));return out}
function paintTops(x,cx,cy,ir,r,tops,k){tops.forEach(p=>{const d=r*BSZ[p.t]*(k||1.25);art(x,p.t,cx+Math.cos(p.a)*ir*p.f,cy+Math.sin(p.a)*ir*p.f,d,p.rot,p.v)})}
/* whole pie: base (Red Sauce or Oil & Garlic), shredded mozzarella, then toppings, basil last. Cached. */
const PIEC={};
function pie(r,o){o=o||{};const d=Math.min(3,devicePixelRatio||1),key=Math.round(r)+JSON.stringify(o)+d;if(PIEC[key])return PIEC[key];buildArt();
  const s=Math.ceil(r*2+6),cv=document.createElement('canvas');cv.width=cv.height=Math.ceil(s*d);const x=cv.getContext('2d');x.scale(d,d);const c=s/2,ir=r*.87;
  drawSlice(x,c,c,r,0,Math.PI*2,{sauce:o.sauce||'red',cheese:o.raw?0:2,shred:o.raw?.55:0,crust:1});
  if(o.tops)paintTops(x,c,c,ir*.95,r,spread(o.tops,o.n||9,o.seed||5),o.k);
  cv._s=s;return PIEC[key]=cv}
function drawPie(x,cx,cy,r,o,rot){const cv=pie(r,o);x.save();x.translate(cx,cy);if(rot)x.rotate(rot);x.drawImage(cv,-cv._s/2,-cv._s/2,cv._s,cv._s);x.restore()}

const $=id=>document.getElementById(id);
const DISP='"American Typewriter","Courier Prime",ui-monospace,monospace';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),pickOf=a=>a[(Math.random()*a.length)|0];
/* test scores stay in this browser under their own prefix, never the live 'shArcade.' keys */
function best(k,v){let b=0;try{b=+localStorage.getItem('shTest.'+k)||0;if(v>b)localStorage.setItem('shTest.'+k,b=v)}catch(e){}return b}
function keep(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem('shTest.'+k));localStorage.setItem('shTest.'+k,JSON.stringify(v))}catch(e){return null}}
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
try{muted=localStorage.getItem('shTest.mute')==='1'}catch(e){}

/* background track, one per game, starts on the first tap */
const Music={a:null,play(src,vol){if(!this.a){this.a=new Audio(src);this.a.loop=true}else if(!this.a.src.endsWith(src))this.a.src=src;this.a.volume=vol||.35;this.a.muted=muted;this.a.play().catch(()=>{})},stop(){this.a&&this.a.pause()},rate(r){if(this.a)this.a.playbackRate=r}};
document.addEventListener('visibilitychange',()=>{if(!Music.a)return;if(document.hidden){Music.was=!Music.a.paused;Music.a.pause()}else if(Music.was)Music.a.play().catch(()=>{})});

/* header: back to the test page, sound switch */
{const top=document.querySelector('.top');if(top){const inF=self!==parent;const a=top.querySelector('a');a.onclick=e=>{if(inF){e.preventDefault();parent.postMessage({tk:'home'},'*')}};
  const b=document.createElement('button');b.className='snd';const set=()=>{b.textContent=muted?'♪ Off':'♪ On';b.setAttribute('aria-label','Sound');b.setAttribute('aria-pressed',String(!muted))};set();
  b.onclick=()=>{muted=!muted;try{localStorage.setItem('shTest.mute',muted?'1':'0')}catch(e){}if(Music.a)Music.a.muted=muted;dispatchEvent(new Event('mutechange'));set();if(!muted)beep(660,.06)};top.appendChild(b)}}
/* phones: no pinch, no long-press menus, no page drag while playing */
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault());

/* overlay copy: show(title,text,button,extraHTML) */
function show(t,p,btn,extra){$('ovT').textContent=t;$('ovP').textContent=p;$('ovX').innerHTML=extra||'';$('go').textContent=btn;$('ov').hidden=false;/* Space or Enter starts the next round, after a beat so a mashed key cannot skip the result */clearTimeout(show.t);show.t=setTimeout(()=>{if(!$('ov').hidden&&$('go').offsetParent)$('go').focus({preventScroll:true})},900)}
/* keys go to the game the moment it starts, also inside a frame */
function hide(){$('ov').hidden=true;clearTimeout(show.t);const c=$('c');if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();window.focus();if(c)c.focus({preventScroll:true})}
{const c=$('c');if(c){c.tabIndex=0;c.style.outline='none'}const h=$('ovT');if(h){const i=new Image();i.src='logo.png';i.alt='Slice House';i.className='lg';h.before(i)}if($('go')&&$('go').offsetParent)$('go').focus({preventScroll:true})}
/* recorded cues (made in Suno, same files as the live arcade); silent if one is missing */
const SFXC={};function sfx(n,vol){if(muted)return;try{const p=SFXC[n]=SFXC[n]||[];let a=p.find(q=>q.paused||q.ended);if(!a){if(p.length>3)return;a=new Audio('sfx/'+n+'.mp3');p.push(a)}a.volume=vol||.5;a.currentTime=0;a.play().catch(()=>{})}catch(e){}}

/* ---- controllers: gamepad.js does the reading, this fits it to the test kitchen games ---- */
/* invisible buttons laid over a canvas so a D-pad can hop between the things on it; only there while a controller is */
function targets(fn){const cv=$('c');let box=null,sig='';setInterval(()=>{const on=window.Pad&&Pad.connected();if(!on){if(box){box.remove();box=null;sig=''}return}
  const L=fn(),k=JSON.stringify(L.map(q=>q.map(v=>typeof v==='number'?Math.round(v):v)));if(k===sig)return;sig=k;if(!box){box=document.createElement('div');box.style.cssText='position:absolute;inset:0;z-index:1;pointer-events:none';cv.after(box);
    for(const t of['pointerdown','pointermove','pointerup'])box.addEventListener(t,e=>{e.stopPropagation();cv.dispatchEvent(new PointerEvent(t,{pointerId:e.pointerId,pointerType:e.pointerType,isPrimary:true,button:e.button,buttons:e.buttons,clientX:e.clientX,clientY:e.clientY,bubbles:true,cancelable:true}))})}
  while(box.children.length>L.length)box.lastChild.remove();L.forEach(([x,y,w,h,n],i)=>{let b=box.children[i];if(!b){b=document.createElement('button');b.tabIndex=-1;b.type='button';box.append(b)}b.setAttribute('aria-label',n||'Spot');b.style.cssText=`all:unset;position:absolute;pointer-events:auto;touch-action:none;border-radius:10px;left:${x}px;top:${y}px;width:${w}px;height:${h}px`})},350)}
/* Escape, which is also Start on a controller, pauses any game that knows how to pause */
{let forced=false;const real=Object.getOwnPropertyDescriptor(Document.prototype,'hidden');Object.defineProperty(document,'hidden',{configurable:true,get:()=>forced||real.get.call(document)});
const flip=v=>{forced=v;document.dispatchEvent(new Event('visibilitychange'))};addEventListener('keydown',e=>{if(e.key!=='Escape'||e.repeat||!$('ov').hidden||forced)return;flip(true);if($('ov').hidden)flip(false)});$('go').addEventListener('click',()=>{if(forced)flip(false)})}
