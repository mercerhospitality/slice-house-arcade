/* Gulf Coast storefronts: original, made-up shops drawn in code (no real business names).
   Storefronts.pick() gives a shop type; Storefronts.roof(type,w,d) gives a cached roof
   picture (canvas) of a w x d footprint, with the shop's sign and a little rooftop prop.
   Used by Delivery Dash; safe to reuse in other top-down games. */
(function(){
const T=[
 {n:'BAIT & TACKLE',c:'#d9e6e8',roof:'#2f6f8f',awn:'#2f6f8f',sign:'#f4ead6',ink:'#1e3a4f',icon:'fish'},
 {n:'SURF SHOP',c:'#f7e7a8',roof:'#e07a5f',awn:'#3fa7b5',sign:'#3fa7b5',ink:'#fff',icon:'board'},
 {n:'TACOS',c:'#f3c9a0',roof:'#3f7f4f',awn:'#c8321c',sign:'#e0a91f',ink:'#5a1f12',icon:'taco'},
 {n:'SNO-BALLS',c:'#f3c9de',roof:'#7fc8e8',awn:'#e85d9a',sign:'#fff',ink:'#c2306f',icon:'cone'},
 {n:'OYSTER BAR',c:'#e9e2d0',roof:'#5d4630',awn:'#264a78',sign:'#264a78',ink:'#fff',icon:'shell'},
 {n:'LAUNDRY',c:'#dfe8f0',roof:'#9aa3a8',awn:'#2f6fb0',sign:'#fff',ink:'#2f6fb0',icon:'bubbles'},
 {n:'HARDWARE',c:'#e2d6bd',roof:'#b33a2a',awn:'#e0a91f',sign:'#e0a91f',ink:'#3b2a10',icon:'wrench'},
 {n:'BARBER',c:'#ffffff',roof:'#4a4f58',awn:'#c8321c',sign:'#fff',ink:'#c8321c',icon:'pole'},
 {n:'THRIFT',c:'#d7e8c4',roof:'#6a2c8f',awn:'#6a2c8f',sign:'#f7e7a8',ink:'#4a1d66',icon:'tag'},
 {n:'COFFEE',c:'#e7dcc3',roof:'#6b4a2a',awn:'#2f5a3a',sign:'#2f5a3a',ink:'#f4ead6',icon:'cup'},
 {n:'FISH MARKET',c:'#bfe3e0',roof:'#f2f2f0',awn:'#2f6fb0',sign:'#2f6fb0',ink:'#fff',icon:'fish'},
 {n:'MOTEL',c:'#f6d3c6',roof:'#3fa7b5',awn:'#e0a91f',sign:'#c8321c',ink:'#fff',icon:'pool',big:1},
 {n:'BIKES',c:'#cdd9c0',roof:'#2b3036',awn:'#f08a24',sign:'#f08a24',ink:'#2b3036',icon:'wheel'},
 {n:'BOOKS',c:'#efe6d6',roof:'#7a3f30',awn:'#3f7f4f',sign:'#f4ead6',ink:'#7a3f30',icon:'book'},
 {n:'SHELLS & GIFTS',c:'#fff3d6',roof:'#f08a24',awn:'#3fa7b5',sign:'#fff',ink:'#e07a5f',icon:'shell'},
 {n:'DONUTS',c:'#f7e1ec',roof:'#e85d9a',awn:'#7b4a2c',sign:'#fff',ink:'#e85d9a',icon:'donut'}];
let bag=[];
function pick(){if(!bag.length)bag=T.map((_,i)=>i).sort(()=>Math.random()-.5);return T[bag.pop()]}
const C=new Map();
function icon(x,k,s){x.save();x.lineWidth=Math.max(1.5,s*.12);x.lineJoin='round';
  const F=(c)=>{x.fillStyle=c},S=(c)=>{x.strokeStyle=c};
  if(k==='fish'){F('#f2b134');x.beginPath();x.ellipse(0,0,s*.55,s*.28,0,0,7);x.fill();x.beginPath();x.moveTo(s*.45,0);x.lineTo(s*.8,-s*.25);x.lineTo(s*.8,s*.25);x.fill();F('#1e1612');x.beginPath();x.arc(-s*.32,-s*.06,s*.06,0,7);x.fill()}
  else if(k==='board'){F('#fff');x.beginPath();x.ellipse(0,0,s*.22,s*.75,0,0,7);x.fill();S('#e07a5f');x.beginPath();x.moveTo(0,-s*.7);x.lineTo(0,s*.7);x.stroke()}
  else if(k==='taco'){F('#e8b04a');x.beginPath();x.arc(0,s*.15,s*.55,Math.PI,0);x.fill();F('#6aa84f');x.fillRect(-s*.45,s*.05,s*.9,s*.12);F('#c8321c');x.fillRect(-s*.3,0,s*.15,s*.08);x.fillRect(s*.1,0,s*.15,s*.08)}
  else if(k==='cone'){F('#d9a066');x.beginPath();x.moveTo(-s*.3,0);x.lineTo(s*.3,0);x.lineTo(0,s*.7);x.fill();F('#e85d9a');x.beginPath();x.arc(0,-s*.1,s*.36,0,7);x.fill();F('#7fc8e8');x.beginPath();x.arc(s*.12,-s*.28,s*.16,0,7);x.fill()}
  else if(k==='shell'){F('#f6d3c6');x.beginPath();x.moveTo(0,s*.5);x.arc(0,s*.1,s*.6,Math.PI*1.1,Math.PI*1.9);x.closePath();x.fill();S('#e07a5f');for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(0,s*.45);x.lineTo(i*s*.2,-s*.4);x.stroke()}}
  else if(k==='bubbles'){S('#2f6fb0');F('rgba(255,255,255,.9)');[[0,0,.35],[.4,-.3,.2],[-.35,.35,.18]].forEach(([a,b,r])=>{x.beginPath();x.arc(a*s,b*s,r*s,0,7);x.fill();x.stroke()})}
  else if(k==='wrench'){S('#6b6f75');x.lineWidth=s*.2;x.lineCap='round';x.beginPath();x.moveTo(-s*.45,s*.45);x.lineTo(s*.3,-s*.3);x.stroke();x.lineWidth=s*.14;x.beginPath();x.arc(s*.38,-s*.38,s*.22,Math.PI*.2,Math.PI*1.6);x.stroke()}
  else if(k==='pole'){F('#fff');x.fillRect(-s*.18,-s*.7,s*.36,s*1.4);F('#c8321c');for(let i=0;i<4;i++){x.beginPath();x.moveTo(-s*.18,-s*.7+i*s*.35);x.lineTo(s*.18,-s*.55+i*s*.35);x.lineTo(s*.18,-s*.45+i*s*.35);x.lineTo(-s*.18,-s*.6+i*s*.35);x.fill()}F('#2f6fb0');x.fillRect(-s*.22,-s*.78,s*.44,s*.1);x.fillRect(-s*.22,s*.68,s*.44,s*.1)}
  else if(k==='tag'){F('#f7e7a8');x.beginPath();x.moveTo(-s*.5,-s*.3);x.lineTo(s*.25,-s*.3);x.lineTo(s*.55,0);x.lineTo(s*.25,s*.3);x.lineTo(-s*.5,s*.3);x.fill();F('#6a2c8f');x.beginPath();x.arc(s*.25,0,s*.08,0,7);x.fill()}
  else if(k==='cup'){F('#fff');x.fillRect(-s*.3,-s*.3,s*.6,s*.65);S('#fff');x.beginPath();x.arc(s*.38,0,s*.15,-1.4,1.4);x.stroke();F('#6b4a2a');x.fillRect(-s*.25,-s*.25,s*.5,s*.12);S('rgba(255,255,255,.8)');x.lineWidth=s*.07;x.beginPath();x.moveTo(-s*.1,-s*.45);x.quadraticCurveTo(0,-s*.6,-s*.1,-s*.75);x.stroke()}
  else if(k==='pool'){F('#7fd3ea');x.beginPath();x.roundRect?x.roundRect(-s*.6,-s*.45,s*1.2,s*.9,s*.2):x.rect(-s*.6,-s*.45,s*1.2,s*.9);x.fill();S('#fff');x.stroke()}
  else if(k==='wheel'){S('#2b3036');x.beginPath();x.arc(-s*.32,s*.1,s*.28,0,7);x.stroke();x.beginPath();x.arc(s*.32,s*.1,s*.28,0,7);x.stroke();x.beginPath();x.moveTo(-s*.32,s*.1);x.lineTo(-s*.05,-s*.25);x.lineTo(s*.32,s*.1);x.stroke()}
  else if(k==='book'){F('#3f7f4f');x.fillRect(-s*.5,-s*.35,s*.48,s*.7);F('#c8321c');x.fillRect(s*.02,-s*.35,s*.48,s*.7);F('#f4ead6');x.fillRect(-s*.04,-s*.35,s*.08,s*.7)}
  else if(k==='donut'){F('#d9a066');x.beginPath();x.arc(0,0,s*.5,0,7);x.fill();F('#e85d9a');x.beginPath();x.arc(0,0,s*.42,0,7);x.fill();F('#f7e1ec');x.beginPath();x.arc(0,0,s*.16,0,7);x.fill();['#fff','#7fc8e8','#e0a91f'].forEach((c,i)=>{F(c);x.fillRect(Math.cos(i*2)*s*.28,Math.sin(i*2)*s*.28,s*.08,s*.04)})}
  x.restore()}
function fitFont(x,t,maxW,maxH){let f=Math.min(maxH,18);x.font='900 '+f+'px Rubik,sans-serif';const w=x.measureText(t).width;if(w>maxW){f=Math.max(6,f*maxW/w);x.font='900 '+f+'px Rubik,sans-serif'}return f}
/* street: 'R' if the street is to the right of the building, 'L' if to the left */
function roof(t,w,d,street){w=Math.round(w);d=Math.round(d);const dpr=Math.min(2,window.devicePixelRatio||1),key=t.n+'|'+w+'|'+d+'|'+street+'|'+dpr;let c=C.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(d*dpr);const x=c.getContext('2d');x.scale(dpr,dpr);
  x.fillStyle=t.roof;x.fillRect(0,0,w,d);x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=2;x.strokeRect(2,2,w-4,d-4);
  x.fillStyle='rgba(255,255,255,.08)';for(let yy=6;yy<d;yy+=9)x.fillRect(3,yy,w-6,2);
  /* sign board along the street edge, text reads along the building */
  const bw=Math.min(22,w*.34),bx=street==='R'?w-bw-3:3;
  x.fillStyle='rgba(0,0,0,.3)';x.fillRect(bx+2,6,bw,d-12);x.fillStyle=t.sign;x.fillRect(bx,4,bw,d-12);x.strokeStyle=t.ink;x.lineWidth=1.5;x.strokeRect(bx+1.5,5.5,bw-3,d-15);
  x.save();x.translate(bx+bw/2,4+(d-12)/2);x.rotate(street==='R'?Math.PI/2:-Math.PI/2);x.fillStyle=t.ink;x.textAlign='center';x.textBaseline='middle';fitFont(x,t.n,d-22,bw*.62);x.fillText(t.n,0,1);x.restore();
  /* rooftop prop in the free part of the roof */
  const fw=w-bw-8,s=Math.min(fw*.42,d*.22,26);if(t.icon&&s>5){x.save();x.translate(street==='R'?4+fw/2:bw+6+fw/2,d*.5);icon(x,t.icon,s);x.restore()}
  if(C.size>80)C.delete(C.keys().next().value);C.set(key,c);return c}
window.Storefronts={types:T,pick,roof,icon};
})();
