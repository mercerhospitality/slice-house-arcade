/* Slice Quest art: every sprite is drawn here in code, pixel by pixel. No image files. */
'use strict';
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const h2=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1442695041);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const shade=(c,k)=>{const[r,g,b]=hex(c),f=v=>clamp(Math.round(k<0?v*(1+k):v+(255-v)*k),0,255).toString(16).padStart(2,'0');return'#'+f(r)+f(g)+f(b)};
const INK='#2a1a22';
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
/* pen: tiny pixel drawing helpers on one canvas */
function pen(w,h){const c=cv(w,h),x=c.getContext('2d',{willReadFrequently:true});const p={c,x,
  r(a,b,w,h,f){x.fillStyle=f;x.fillRect(a,b,w,h);return p},
  e(cx,cy,rx,ry,f){x.fillStyle=f;for(let j=Math.floor(cy-ry);j<=cy+ry;j++){const k=1-((j+.5-cy)/ry)**2;if(k<=0)continue;const q=rx*Math.sqrt(k),a=Math.round(cx-q),b=Math.round(cx+q);x.fillRect(a,j,b-a,1)}return p},
  l(a,b,c2,d,f,t=1){x.fillStyle=f;const n=Math.max(Math.abs(c2-a),Math.abs(d-b),1);for(let i=0;i<=n;i++)x.fillRect(Math.round(a+(c2-a)*i/n),Math.round(b+(d-b)*i/n),t,t);return p},
  /* rows of characters, one per pixel, colours from a key */
  m(a,b,rows,key){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const f=key[r[i]];if(f){x.fillStyle=f;x.fillRect(a+i,b+j,1,1)}}});return p},
  out(col=INK){const w=c.width,h=c.height,s=x.getImageData(0,0,w,h),d=s.data,a=new Uint8Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[i*4+3]>40?1:0;const[r,g,b]=hex(col);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;if(a[k])continue;if((i&&a[k-1])||(i<w-1&&a[k+1])||(j&&a[k-w])||(j<h-1&&a[k+w])){d[k*4]=r;d[k*4+1]=g;d[k*4+2]=b;d[k*4+3]=255}}x.putImageData(s,0,0);return p}};return p}
const flip=c=>{const o=cv(c.width,c.height),x=o.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(c,0,0);return o};
const white=c=>{const o=cv(c.width,c.height),x=o.getContext('2d');x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return o};
const memo={};const once=(k,f)=>memo[k]||(memo[k]=f());

/* ---------- pixel letters for shop signs ---------- */
const FONT={A:'.X.|X.X|XXX|X.X|X.X',B:'XX.|X.X|XX.|X.X|XX.',C:'.XX|X..|X..|X..|.XX',D:'XX.|X.X|X.X|X.X|XX.',E:'XXX|X..|XX.|X..|XXX',F:'XXX|X..|XX.|X..|X..',G:'.XX|X..|X.X|X.X|.XX',H:'X.X|X.X|XXX|X.X|X.X',I:'X|X|X|X|X',J:'..X|..X|..X|X.X|.X.',K:'X.X|X.X|XX.|X.X|X.X',L:'X..|X..|X..|X..|XXX',M:'X...X|XX.XX|X.X.X|X...X|X...X',N:'X..X|XX.X|X.XX|X..X|X..X',O:'.X.|X.X|X.X|X.X|.X.',P:'XX.|X.X|XX.|X..|X..',Q:'.X.|X.X|X.X|.X.|..X',R:'XX.|X.X|XX.|X.X|X.X',S:'.XX|X..|.X.|..X|XX.',T:'XXX|.X.|.X.|.X.|.X.',U:'X.X|X.X|X.X|X.X|XXX',V:'X.X|X.X|X.X|X.X|.X.',W:'X...X|X...X|X.X.X|XX.XX|X...X',X:'X.X|X.X|.X.|X.X|X.X',Y:'X.X|X.X|.X.|.X.|.X.',Z:'XXX|..X|.X.|X..|XXX',"'":'X|X|.|.|.','&':'.X..|X.X.|.X..|X.XX|.XX.','.':'.|.|.|.|X',' ':'..|..|..|..|..','1':'.X|XX|.X|.X|.X','5':'XXX|X..|XX.|..X|XX.','9':'XXX|X.X|XXX|..X|XX.','8':'XXX|X.X|XXX|X.X|XXX','0':'XXX|X.X|X.X|X.X|XXX','3':'XX.|..X|.X.|..X|XX.','4':'X.X|X.X|XXX|..X|..X','2':'XX.|..X|.X.|X..|XXX','6':'.XX|X..|XXX|X.X|XXX','7':'XXX|..X|.X.|.X.|.X.','!':'X|X|X|.|X',',':'.|.|.|X|X','+':'...|.X.|XXX|.X.|...',':':'.|X|.|X|.','-':'..|..|XX|..|..','?':'XX.|..X|.X.|...|.X.','Ñ':'XXXX|X..X|XX.X|X.XX|X..X','É':'XXX|X..|XX.|X..|XXX'};
const textW=s=>[...s].reduce((n,c)=>n+((FONT[c]||FONT[' ']).indexOf('|')<0?1:(FONT[c]||FONT[' ']).indexOf('|'))+1,-1);
function ptext(x,s,a,b,col){x.fillStyle=col;for(const c of s){const g=(FONT[c]||FONT[' ']).split('|');g.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='X')x.fillRect(a+i,b+j,1,1)});a+=g[0].length+1}}

/* ---------- people: 16 x 24, big heads, four directions ---------- */
/* look: sk skin, hr hair, top shirt, pt trousers, hat, hc hat colour, long, beard, apron, dress */
function person(L,dir,fr,pose){return once('p'+JSON.stringify(L)+dir+fr+(pose||''),()=>{
  if(dir==='l')return flip(person(L,'r',fr,pose));
  const p=pen(18,26),sk=L.sk||'#e8b088',sd=shade(sk,-.18),hr=L.hr||'#5a3420',hd=shade(hr,-.3),hl=shade(hr,.2),t=L.top||'#d8402c',td=shade(t,-.28),tl=shade(t,.22),pt=L.pt||'#3c4c80',pd=shade(pt,-.3),sh=L.sh||'#5a3020';
  const bob=fr===1||fr===3?1:0,o=1+bob,s=fr===1?1:fr===3?-1:0;const r=(a,b,w,h,f)=>p.r(a+1,b,w,h,f);
  /* legs */
  if(L.dress){r(4,17+bob,8,4,t);r(3,19+bob,10,3,t);r(3,21+bob,10,1,td);r(5,22,2,2,sh);r(9,22,2,2,sh)}
  else if(dir==='r'){if(s){r(3,19,3,3,pd);r(3,21,3,2,sh);r(9,19,3,3,pt);r(9,22,4,2,sh)}else{r(6,18,4,4,pt);r(6,22,5,2,sh)}}
  else{r(4,18,3,s>0?3:4,pt);r(9,18,3,s<0?3:4,pt);r(4,s>0?21:22,3,2,sh);r(9,s<0?21:22,3,2,sh);r(7,18,2,2,pd)}
  /* body */
  if(!L.dress||1){if(dir==='r'){r(5,13+o-1,6,6,t);r(5,13+o-1,2,6,td);r(9,13+o-1,2,3,tl)}else{r(4,13+o-1,8,6,t);r(4,17+o-1,8,1,td);r(5,13+o-1,2,2,tl)}}
  if(L.apron&&dir!=='u'){dir==='r'?r(8,13+o-1,3,7,'#f4ecd8'):(r(5,14+o-1,6,6,'#f4ecd8'),r(5,19+o-1,6,1,'#cdbf9e'))}
  /* arms */
  const ay=13+o-1;
  if(pose==='swing'){if(dir==='r'){r(9,ay+1,5,2,t);r(13,ay+1,2,2,sk)}else if(dir==='d'){r(2,ay,2,3,t);r(12,ay+1,2,4,t);r(11,ay+5,2,2,sk)}else{r(2,ay,2,3,t);r(12,ay-2,2,3,t);r(12,ay-4,2,2,sk)}}
  else if(pose==='hold'){r(3,ay-5,2,6,t);r(11,ay-5,2,6,t);r(3,ay-7,2,2,sk);r(11,ay-7,2,2,sk)}
  else if(dir==='r'){r(7+s*2,ay+1,2,3,td);r(7+s*2,ay+4,2,2,sk)}
  else{r(2,ay+(s>0?1:0),2,4,t);r(2,ay+4+(s>0?1:0),2,1,sk);r(12,ay+(s<0?1:0),2,4,t);r(12,ay+4+(s<0?1:0),2,1,sk)}
  /* head */
  const y=o;
  if(dir==='d'){r(3,y+2,10,10,sk);r(2,y+4,12,6,sk);r(3,y+10,10,1,sd);r(4,y+11,8,1,sd);
    r(3,y+1,10,3,hr);r(2,y+2,12,2,hr);r(2,y+4,2,3,hr);r(12,y+4,2,3,hr);r(5,y+1,4,1,hl);r(4,y+4,3,1,hr);r(9,y+4,2,1,hr);
    if(L.long){r(1,y+4,2,9,hr);r(13,y+4,2,9,hr)}
    r(5,y+6,2,3,'#241820');r(9,y+6,2,3,'#241820');r(5,y+6,1,1,'#fff');r(9,y+6,1,1,'#fff');r(3,y+9,2,1,'#e88870');r(11,y+9,2,1,'#e88870');
    if(L.beard){r(3,y+9,10,3,hr);r(5,y+12,6,1,hd);r(6,y+9,4,1,'#a04838')}else r(7,y+10,2,1,'#a04838');
    if(L.glass){r(4,y+6,4,3,'#241820');r(8,y+6,4,3,'#241820');r(5,y+6,1,1,'#88a8c8');r(9,y+6,1,1,'#88a8c8')}}
  else if(dir==='u'){r(3,y+2,10,10,hr);r(2,y+3,12,7,hr);r(4,y+11,8,1,hd);r(5,y+2,4,2,hl);r(2,y+7,1,2,sk);r(13,y+7,1,2,sk);if(L.long){r(2,y+9,12,5,hr);r(3,y+13,10,1,hd)}}
  else{r(4,y+2,9,10,sk);r(3,y+4,11,6,sk);r(5,y+11,7,1,sd);r(3,y+1,9,3,hr);r(2,y+3,6,6,hr);r(3,y+9,3,2,hd);r(5,y+1,4,1,hl);r(8,y+4,4,1,hr);r(13,y+7,2,2,sk);
    r(10,y+6,2,3,'#241820');r(10,y+6,1,1,'#fff');r(9,y+9,2,1,'#e88870');if(L.long)r(2,y+8,4,6,hr);if(L.beard)r(7,y+9,7,3,hr);else r(11,y+10,2,1,'#a04838');if(L.glass)r(9,y+6,4,3,'#241820')}
  const hc=L.hc||'#d8301c',hk=shade(hc,-.3);
  if(L.hat==='cap'){if(dir==='d'){r(3,y,10,4,hc);r(2,y+2,12,2,hc);r(3,y+4,10,1,hk);r(6,y+1,4,2,'#fff4d8');r(4,y,4,1,shade(hc,.25))}else if(dir==='u'){r(3,y,10,5,hc);r(2,y+2,12,3,hc);r(3,y+5,10,1,hk);r(6,y+4,4,1,hk)}else{r(3,y,9,4,hc);r(2,y+2,10,3,hc);r(11,y+4,5,1,hk);r(11,y+3,4,1,hc);r(8,y+1,3,2,'#fff4d8')}}
  if(L.hat==='chef'){r(3,y-1,10,4,'#fffaf0');r(2,y-1,12,2,'#fffaf0');r(3,y+3,10,1,'#d8ccb8');r(5,y,1,3,'#e4d8c4');r(9,y,1,3,'#e4d8c4')}
  if(L.hat==='capt'){r(2,y-1,12,3,'#f8f4ec');r(3,y+2,10,1,'#28304c');if(dir!=='u')r(dir==='r'?9:3,y+3,dir==='r'?6:10,1,'#141828');r(7,y,2,1,'#f0c040')}
  if(L.hat==='sun'){r(4,y-1,8,3,'#f0d890');r(0,y+2,16,2,'#f0d890');r(4,y+1,8,1,hc);r(0,y+3,16,1,'#c8a858')}
  if(L.hat==='fedora'){r(4,y-1,8,3,hc);r(1,y+2,14,2,hc);r(4,y+1,8,1,hk);r(1,y+3,14,1,hk)}
  if(L.hat==='beanie'){r(3,y-1,10,4,hc);r(2,y+2,12,2,hk);r(7,y-1,2,1,'#fff')}
  if(L.hat==='bow'){r(2,y,3,3,hc);r(6,y,3,3,hc);r(5,y+1,1,1,hk)}
  return p.out().c})}

/* ---------- critters ---------- */
const CR={
 bug(f){const p=pen(16,14);p.e(8,8,5,4,'#7a3c18').e(8,7,4,3,'#a85c28').e(4,8,2,2,'#5a2810').r(8,5,1,6,'#5a2810').r(6,6,2,1,'#d08848');for(const i of[0,1,2])p.r(5+i*3+(f&1),11+((i+f)&1),1,2,'#3a1808');p.l(3,6,0,3+(f&1),'#3a1808').l(3,9,0,11-(f&1),'#3a1808');return p.out().c},
 crab(f){const p=pen(22,16),c='#e0502c';p.e(11,9,6,4,c).e(11,8,5,3,'#f47848').r(8,3,1,3,c).r(13,3,1,3,c).r(7,2,3,2,'#fff').r(12,2,3,2,'#fff').r(8,2,1,2,INK).r(13,2,1,2,INK);const u=f&1;p.e(3,6-u,3,3,c).e(19,5+u,3,3,c).r(3,3-u,1,2,'#fff0').r(2,5-u,1,2,'#8a2410').r(19,4+u,1,2,'#8a2410');for(const i of[0,1,2]){p.r(5-i%2+(u),12+(i&1),2,2,'#b83818').r(14+i*2-1-u,12+(i&1),2,2,'#b83818')}p.r(9,10,4,1,'#8a2410');return p.out().c},
 gull(f){const p=pen(28,22),w='#f8f8f4',g='#a8b0c0',u=[0,1,2,1][f&3];
   if(u===0)p.l(2,3,10,9,w,3).l(17,9,24,3,w,3).l(1,3,5,5,g,2).l(23,5,25,3,g,2);else if(u===1)p.l(1,9,10,10,w,3).l(17,10,25,9,w,3).r(1,9,4,2,g).r(23,9,4,2,g);else p.l(3,16,10,10,w,3).l(17,10,23,16,w,3).r(3,16,3,2,g).r(22,16,3,2,g);
   p.e(14,11,5,4,w).e(14,13,4,2,g).e(14,6,4,4,w).r(12,5,1,2,INK).r(15,5,1,2,INK).r(12,8,4,2,'#f0a020').r(13,10,2,1,'#d06818').r(12,15,1,2,'#f0a020').r(15,15,1,2,'#f0a020');return p.out().c},
 coon(f,boss){const p=pen(22,24),g='#7c7c88',d='#4a4a56',l='#b8b8c0';const s=f&1;p.e(17,17,4,3,d).r(15,15,2,5,l).r(19,15,2,4,l);p.e(11,16,5,5,g).e(11,17,3,4,l).r(7,20,3,2+(s?0:1),d).r(12,20,3,2+(s?1:0),d);
   p.e(11,8,6,5,g).r(5,2,3,4,g).r(14,2,3,4,g).r(6,3,1,2,'#e8a8a0').r(15,3,1,2,'#e8a8a0').r(5,7,12,3,'#2c2c38').r(7,7,2,2,'#fff').r(13,7,2,2,'#fff').r(8,8,1,1,INK).r(13,8,1,1,INK).e(11,11,3,2,l).r(10,10,2,1,INK).r(4,14+s,3,3,d).r(15,14-s+1,3,3,d);if(boss)p.r(5,0,12,2,'#c83020').r(4,2,14,1,'#8a1c10');return p.out().c},
 gator(f,open){const p=pen(46,24),g='#4c8a3c',d='#2f6030',l='#98c060';const s=f&1;p.e(22,14,14,6,g).e(22,17,12,3,l).l(33,13,43,10+s*2,g,4).l(40,12+s,45,9+s*3,d,2);for(let i=0;i<6;i++)p.r(12+i*5,7+(i==0||i==5?2:0),3,3,d);
   if(open)p.r(1,5,13,4,g).r(1,14,13,4,g).r(2,9,11,5,'#a83030').r(2,9,1,2,'#fff').r(5,9,1,2,'#fff').r(8,9,1,2,'#fff').r(3,12,1,2,'#fff').r(6,12,1,2,'#fff').r(9,12,1,2,'#fff');else p.r(1,10,13,6,g).r(1,14,13,2,l).r(1,13,13,1,d).r(3,14,1,1,'#fff').r(6,14,1,1,'#fff').r(9,14,1,1,'#fff').r(2,9,2,1,d);
   p.e(13,8,3,3,g).r(12,6,3,3,'#f8e060').r(13,6,1,3,INK);p.r(14+s,19,4,3,d).r(28-s,19,4,3,d);return p.out().c},
 ghost(f){const p=pen(30,34),a='#9c3860',b='#c85c80',c='#e890a8';p.e(15,13,10,11,a).r(5,13,20,12,a).e(14,12,8,9,b).r(6,14,15,8,b).e(11,8,4,3,c);for(let i=0;i<4;i++)p.e(7+i*5,26+((i+f)&1)*2,3,4,a);p.r(9,11,4,5,'#fff').r(17,11,4,5,'#fff').r(11,13,2,3,INK).r(17,13,2,3,INK).l(8,9,13,11,INK).l(17,11,22,9,INK).e(15,20,3,2,INK).r(12,0,6,4,'#c89860').r(12,3,6,1,'#805828');return p.out().c},
 bigcrab(f,shut){const p=pen(58,44),c='#d84828',l='#f47848',d='#8a2410',u=f&1;p.r(17,2,24,20,'#8898a8').r(15,1,28,3,'#b8c8d4').r(19,5,4,16,'#b0c0cc').r(36,5,4,17,'#607080').r(24,9,10,6,'#d8b030').r(26,11,6,1,'#805810');p.e(29,27,16,9,c).e(29,25,13,6,l).r(16,34,26,2,d);p.e(8,24-u*2,7,7,c).e(50,24+u*2-2,7,7,c).e(7,22-u*2,4,3,l).e(50,22+u*2-2,4,3,l).l(6,16-u*2,8,24-u*2,d,2).l(50,14+u*2,49,22+u*2,d,2);for(let i=0;i<3;i++)p.l(17+i*3,34,12+i*4-u,41,c,2).l(39-i*3,34,45-i*4+u,41,c,2);
   if(shut)p.r(22,25,5,2,d).r(32,25,5,2,d);else p.r(22,18,2,5,c).r(34,18,2,5,c).e(23,18,3,3,'#fff').e(35,18,3,3,'#fff').r(23,17,2,3,INK).r(34,17,2,3,INK);p.r(25,30,8,2,d);return p.out().c},
 king(f,ground){const p=pen(68,52),w='#f8f8f4',g='#a0a8bc',d='#687088',u=ground?1:[0,1,2,1][f&3];
   const wing=(s)=>{const X=v=>s<0?v:67-v;const L=(a,b,c,d2,f2,t)=>{const x0=X(a),x1=X(c);p.l(x0-(s<0?0:t-1),b,x1-(s<0?0:t-1),d2,f2,t)};if(ground){L(22,24,16,38,w,8);L(18,30,14,42,g,5);return}if(u===0){L(4,6,24,24,w,8);L(2,4,14,14,g,5);L(1,3,5,7,d,4)}else if(u===1){L(2,22,24,24,w,8);L(1,21,12,24,g,5);L(0,21,4,23,d,4)}else{L(6,40,24,26,w,8);L(5,42,14,34,g,5);L(4,43,7,40,d,4)}};wing(-1);wing(1);
   p.e(34,28,13,12,w).e(34,34,10,6,g).e(34,14,9,9,w).r(28,11,4,4,'#fff').r(36,11,4,4,'#fff').r(30,12,2,3,INK).r(36,12,2,3,INK).l(26,8,31,11,INK,2).l(36,11,41,8,INK,2).r(29,17,10,4,'#f0a020').r(31,21,6,3,'#d06818').r(34,17,3,2,'#c83020');p.r(26,1,17,5,'#f0c030').r(26,-2,3,4,'#f0c030').r(33,-2,3,4,'#f0c030').r(40,-2,3,4,'#f0c030').r(26,5,17,1,'#a87818').r(33,2,3,2,'#d83020');p.r(28,40,3,6,'#f0a020').r(37,40,3,6,'#f0a020').r(25,45,7,2,'#f0a020').r(36,45,7,2,'#f0a020');return p.out().c}
};
const crit=(k,f,o)=>once('c'+k+f+(o?1:0),()=>CR[k](f,o));

/* ---------- plants and street furniture ---------- */
const PR={
 oak(v){const p=pen(72,72);p.r(31,50,10,18,'#6a4830').r(31,50,3,18,'#4a3020').r(38,52,2,14,'#8a6444').r(27,65,18,3,'#5a3c28');const A=['#2c6434','#3f8440','#58a04a','#7cbc58'];
   const bl=[[20,34,17,14],[52,34,17,14],[36,22,22,17],[36,40,20,13],[24,20,14,11],[50,20,14,11]];for(const[a,b,c,d]of bl)p.e(a,b,c,d,A[0]);for(const[a,b,c,d]of bl)p.e(a-1,b-3,c-3,d-3,A[1]);for(const[a,b,c,d]of bl)p.e(a-3,b-6,c*.55,d*.5,A[2]);
   for(let i=0;i<120;i++){const a=h2(i,v,5)*72|0,b=h2(i,v,6)*50|0;const px=p.x.getImageData(a,b,1,1).data;if(px[3]&&px[1]>90)p.r(a,b,2,1,h2(i,v,7)>.45?A[3]:A[0])}
   /* spanish moss */for(let i=0;i<9;i++){const a=6+i*7+(h2(i,v)*3|0),l=4+h2(i,v,2)*8|0;p.r(a,42+(i%3)*2-(i<2||i>6?4:0),2,l,'#a8b498').r(a+2,42+(i%3)*2,1,l-3,'#88987c')}return p.out('#1c3424').c},
 pine(v){const p=pen(36,60);p.r(16,48,4,10,'#6a4830').r(16,48,1,10,'#4a3020');const A=['#245040','#347050','#4c9060'];for(let i=0;i<5;i++){const y=6+i*10,w=7+i*2.4;for(let j=0;j<13;j++){const q=w*j/12+2;p.r(Math.round(18-q),y+j-4,Math.round(q*2),1,j>9?A[0]:A[1]);if(j<10)p.r(Math.round(18-q),y+j-4,Math.round(q*.6),1,A[2])}}return p.out('#14302c').c},
 palm(v){const p=pen(56,62);for(let i=0;i<34;i++)p.r(26+Math.round(Math.sin(i/14)*2),26+i,5,1,i%4===0?'#7a5838':'#a8835a');p.r(24,58,9,2,'#7a5838');const f=(dx,dy,c)=>{for(let i=0;i<22;i++){const t=i/21,x=28+dx*t,y=22+dy*t+t*t*16-8*t;p.r(Math.round(x)-1,Math.round(y),3,2,c);if(i>3)p.r(Math.round(x),Math.round(y)+2,1,3+(i%3),shade(c,-.18))}};for(const[a,b,c]of[[-24,-2,'#2f7a44'],[24,-2,'#2f7a44'],[-20,-14,'#48984c'],[20,-14,'#48984c'],[-13,8,'#2f7a44'],[13,8,'#2f7a44'],[-7,-20,'#64b458'],[8,-20,'#64b458']])f(a,b,c);p.e(27,24,2,2,'#8a5a28').e(31,25,2,2,'#8a5a28');return p.out('#1c3424').c},
 bush(){const p=pen(18,18);p.e(9,10,7,6,'#2f7038').e(6,8,4,4,'#48984a').e(12,8,4,4,'#48984a').e(9,6,4,3,'#6cb858').r(5,6,2,1,'#a0d870').r(10,5,2,1,'#a0d870').r(12,11,2,1,'#1f5030').r(6,12,2,1,'#1f5030');return p.out('#1c3424').c},
 hedge(){const p=pen(16,22);p.r(0,4,16,17,'#2f7038').r(0,2,16,9,'#48984a').r(0,2,16,2,'#7cc060');for(let i=0;i<14;i++)p.r(h2(i,1)*15|0,4+h2(i,2)*15|0,2,1,i&1?'#6cb858':'#225430');p.r(0,20,16,1,'#1c3424');return p.c},
 fence(){const p=pen(16,18);p.r(0,7,16,2,'#d8d0c0').r(0,12,16,2,'#c8bca8');for(const a of[1,6,11])p.r(a,3,4,13,'#fcf8f0').r(a+3,4,1,12,'#c8bca8').r(a+1,2,2,1,'#fcf8f0').r(a,16,4,1,'#8a8070');return p.c},
 fencev(){const p=pen(16,18);p.r(6,0,4,18,'#e4dccc').r(9,0,1,18,'#b0a490').r(6,3,4,1,'#b0a490').r(6,11,4,1,'#b0a490');return p.c},
 rock(){const p=pen(18,18);p.e(9,10,8,7,'#78788c').e(8,9,6,5,'#a0a0b0').e(7,7,3,2,'#ccccd8').r(10,12,4,1,'#585868');return p.out().c},
 crack(){const p=pen(18,20);p.e(9,11,8,8,'#8c7c74').e(8,9,6,5,'#b8a89c').e(7,7,3,2,'#dcd0c4').l(9,4,7,9,INK).l(7,9,11,12,INK).l(11,12,9,17,INK).l(11,12,15,11,INK);return p.out().c},
 crate(){const p=pen(16,20);p.r(1,3,14,16,'#c08848').r(1,3,14,5,'#dcac68').r(1,8,14,1,'#7a5028').r(2,10,12,2,'#a87038').r(2,14,12,2,'#a87038').r(1,9,2,10,'#94602c').r(13,9,2,10,'#94602c').l(6,10,10,17,INK).l(10,12,8,14,INK);return p.out().c},
 pot(){const p=pen(16,18);p.r(3,5,10,11,'#c89858').r(4,3,8,3,'#e0b878').r(4,4,8,1,'#7a5028').r(3,9,10,1,'#7a5028').r(3,13,10,1,'#7a5028').r(4,6,2,9,'#e0b878').r(11,6,1,9,'#94602c');return p.out().c},
 barrel(){const p=pen(16,22);p.e(8,6,6,4,'#a86c3c').e(8,5,5,3,'#c88c54').r(2,6,12,12,'#a05c30').e(8,18,6,2,'#80441f').r(4,7,2,11,'#c07c48').r(9,8,1,11,'#7a4020').r(2,9,12,2,'#707884').r(2,15,12,2,'#707884').r(4,9,3,2,'#b0bcc8').r(4,15,3,2,'#b0bcc8');return p.out().c},
 chest(o){const p=pen(18,18);if(o){p.r(1,7,16,9,'#b03020').r(1,3,16,5,'#5a1810').r(2,4,14,3,'#2a0c0c').r(1,12,16,1,'#f0c040')}else{p.r(1,7,16,9,'#b03020').r(1,3,16,6,'#d84830').r(2,3,14,1,'#f07858').r(1,8,16,1,'#f0c040').r(1,3,1,13,'#f0c040').r(16,3,1,13,'#f0c040').r(7,7,4,5,'#f8dc70').r(8,9,2,2,INK)}return p.out().c},
 sign(){const p=pen(18,20);p.r(7,11,4,8,'#7a5030').r(1,3,16,9,'#d8ac68').r(1,3,16,1,'#f0d090').r(1,11,16,1,'#94602c').r(4,6,10,1,'#5a3418').r(4,8,7,1,'#5a3418');return p.out().c},
 barr(){const p=pen(18,20);p.r(2,8,2,11,'#d8d8d8').r(14,8,2,11,'#d8d8d8').r(0,4,18,5,'#f8f8f0').r(0,12,18,4,'#f8f8f0');for(let i=0;i<4;i++)p.r(i*5,4,3,5,'#f07020').r(i*5+1,12,3,4,'#f07020');p.r(2,1,3,3,'#f8d030').r(13,1,3,3,'#f8d030');return p.out().c},
 lamp(){const p=pen(14,46);p.r(6,10,2,32,'#304048').r(5,10,1,32,'#48606c').r(4,40,6,4,'#304048').e(7,7,4,5,'#fff0b0').r(4,3,6,2,'#304048').r(5,1,4,2,'#304048').r(4,11,6,1,'#304048').r(5,5,2,3,'#fff');return p.out().c},
 bench(){const p=pen(32,16);p.r(1,2,30,3,'#b87840').r(1,2,30,1,'#d8a060').r(1,7,30,4,'#a0642c').r(1,7,30,1,'#c88848').r(3,11,2,4,'#384048').r(27,11,2,4,'#384048').r(3,5,2,2,'#384048').r(27,5,2,2,'#384048');return p.out().c},
 table(){const p=pen(34,22);p.r(4,4,26,8,'#b87840').r(4,4,26,2,'#d8a060').r(4,8,26,1,'#8a5428').r(1,13,32,3,'#a0642c').r(6,12,2,8,'#6a4020').r(26,12,2,8,'#6a4020');return p.out().c},
 umb(v){const p=pen(36,40);const c=['#d8402c','#2c8c98','#e0a020'][v%3];p.r(17,14,2,24,'#c8c0b0').e(18,30,11,4,'#f0e8d8').e(18,31,11,3,'#c8bca8').e(18,11,16,8,c);for(const a of[-10,0,10])p.r(18+a-2,5+Math.abs(a)/4|0,5,13-Math.abs(a)/4|0,'#fff4e0');p.r(2,14,32,1,shade(c,-.3)).r(17,1,2,3,'#c8c0b0');return p.out().c},
 mail(){const p=pen(12,18);p.r(5,8,2,9,'#7a5030').r(1,3,10,6,'#4468a8').r(1,3,10,1,'#7898d0').r(1,5,4,4,'#304c84').r(10,1,1,4,'#d83020');return p.out().c},
 car(v){const p=pen(40,28),c=['#c83c30','#3868a8','#e8e4d8','#48906c','#e0a030','#585868'][v%6],d=shade(c,-.3),l=shade(c,.3);p.r(2,11,36,10,c).r(4,10,32,2,l).r(2,18,36,3,d).r(9,3,21,9,d).r(10,3,19,2,c).r(11,5,8,6,'#98c4d8').r(21,5,7,6,'#98c4d8').r(11,5,3,2,'#d8f0f8').r(1,13,2,3,'#f8e890').r(37,13,2,3,'#e04030').e(10,21,4,4,'#282830').e(30,21,4,4,'#282830').e(10,21,2,2,'#a0a0a8').e(30,21,2,2,'#a0a0a8');return p.out().c},
 boat(v){const p=pen(76,64);const c=['#f4f0e4','#3c70a0','#d8d0b8'][v%3],t=['#2c6c98','#f0e8d8','#a83828'][v%3];p.l(38,4,38,34,'#8a6844',2).l(24,8,12,34,'#8a6844').l(52,8,64,34,'#8a6844').l(24,8,38,16,'#605040').l(52,8,38,16,'#605040');for(let i=0;i<16;i++){const q=36-Math.max(0,i-4)*1.6;p.r(Math.round(38-q),36+i,Math.round(q*2),1,i<3?t:i<10?c:shade(c,-.2))}p.r(26,24,22,13,'#f8f4e8').r(26,24,22,2,t).r(29,28,6,5,'#7cb0c8').r(38,28,6,5,'#7cb0c8').r(6,34,64,2,t);for(let i=0;i<5;i++)p.e(12+i*13,42,2,2,'#e08030');return p.out().c},
 schooner(){const p=pen(150,120);const w='#f8f0dc',s='#d8ccb0';p.r(48,6,3,88,'#8a6038').r(94,2,3,92,'#8a6038');for(let i=0;i<66;i++){p.r(52,20+i,Math.round(8+i*.48),1,i%11===10?s:w);p.r(98,16+i,Math.round(10+i*.52),1,i%11===10?s:w)}for(let i=0;i<56;i++)p.r(47-Math.round(i*.55),34+i,Math.round(i*.55),1,i%11===10?s:w);p.l(48,30,4,92,'#605040').l(4,90,30,92,'#8a6038',2);for(let i=0;i<20;i++){const a=22+i*.9,b=138-i*1.3;p.r(Math.round(a),92+i,Math.round(b-a),1,i<3?'#c8a058':i<14?'#fcf8ec':'#a03828')}p.r(60,88,18,5,'#b88848').r(104,87,20,6,'#b88848');ptext(p.x,'GOVERNOR STONE',46,99,'#304058');return p.out().c},
 pelican(){const p=pen(48,76);const w='#a88860',l='#ccac80',d='#745838';p.r(20,28,10,44,w).r(20,28,3,44,l).r(27,30,3,42,d).r(15,68,20,5,w).l(22,40,8,26,w,5).l(27,38,40,24,w,5);const pel=(x,y,f)=>{p.e(x,y,6,5,l).e(x+f*2,y+1,4,3,w).l(x-f*3,y-3,x-f*4,y-9,l,3).e(x-f*4,y-10,3,3,l).l(x-f*6,y-10,x-f*9,y-3,'#d8a048',2).r(x-f*4,y-11,1,1,INK)};pel(12,20,1);pel(38,18,-1);pel(26,26,1);return p.out().c},
 lion(){const p=pen(48,44);p.e(24,33,22,9,'#a8a8b4').e(24,31,20,7,'#58a8cc').e(24,30,14,4,'#90d0e4').r(16,8,16,22,'#c8c4bc').r(16,8,4,22,'#e4e0d8').e(24,14,10,9,'#b8a888').e(24,14,6,6,'#d8c8a4').r(21,12,2,2,INK).r(26,12,2,2,INK).r(23,15,3,2,'#7a5838').r(23,18,3,12,'#90d0e4');return p.out().c},
 kettle(){const p=pen(30,24);p.e(15,13,13,9,'#484850').e(15,8,12,5,'#707078').e(15,8,9,3,'#d8d8d0').r(5,20,3,3,'#303038').r(22,20,3,3,'#303038');return p.out().c},
 flower(v){const p=pen(16,12),c=['#f05848','#f8d048','#e888c0','#fff'][v%4];for(const[a,b]of[[3,4],[9,2],[12,7],[6,8]])p.r(a,b+1,1,3,'#2f7038').r(a-1,b-1,3,2,c).r(a,b-1,1,1,'#fff8c0');return p.c},
 reed(){const p=pen(16,20);for(let i=0;i<6;i++)p.l(2+i*2.4,19,1+i*2.6+(i%2),4+(i*5%7),i&1?'#5c9048':'#7cb058').r(1+i*2.6|0,3+(i*5%7),2,4,'#8a5a30');return p.c},
 slide(){const p=pen(52,48);p.r(6,6,16,3,'#d83828').r(7,9,2,36,'#e0a020').r(19,9,2,36,'#e0a020').r(7,20,14,3,'#3870b0');for(let i=0;i<24;i++)p.r(22+i,20+i,7,4,i%6?'#3870b0':'#5890d0');for(let i=0;i<5;i++)p.r(9,26+i*4,10,1,'#c0c8d0');return p.out().c},
 tarp(v){const p=pen(54,46),c=['#d83c2c','#f0a828','#2c88a0'][v%3];p.r(4,14,2,30,'#d8d8d8').r(48,14,2,30,'#d8d8d8');for(let i=0;i<14;i++)p.r(26-i*1.7|0,2+i,4+i*3.4|0,1,i%2?c:shade(c,-.08));for(let i=0;i<6;i++)p.r(2+i*8.4|0,16,8,5,i&1?'#fff4e0':c);p.r(8,32,38,4,'#c08848').r(8,36,38,7,'#94602c');for(let i=0;i<8;i++)p.e(12+i*4.5,31,2,2,['#e04830','#f0c030','#5ca840','#e88830'][i%4]);return p.out().c}
};
const prop=(k,v=0)=>once('o'+k+v,()=>PR[k](v));

/* ---------- item icons, 16 x 16 ---------- */
const IC={
 peel:p=>p.l(2,14,8,8,'#a86c3c',2).e(11,5,4,4,'#d8a868').e(10,4,2,2,'#f0cc94'),
 cutter:p=>p.l(1,14,6,9,'#c83020',3).e(10,6,5,5,'#a8b8c8').e(9,5,3,3,'#e0ecf4').e(10,6,1,1,INK),
 bomb:p=>p.e(8,10,6,5,'#f8f0e0').e(6,8,2,2,'#fff').r(6,3,4,3,'#d8c8a8').r(5,11,6,1,'#d83020').l(9,3,12,1,'#8a5a30'),
 kayak:p=>p.l(1,12,13,3,'#e87828',3).l(3,12,12,5,'#f8b060').e(8,8,2,2,INK).l(3,3,12,13,'#8a5a30'),
 lantern:p=>p.r(5,4,6,10,'#f8d050').r(6,6,3,5,'#fff8c8').r(4,3,8,2,'#605040').r(4,13,8,2,'#605040').r(6,1,4,1,'#605040'),
 bike:p=>p.e(4,11,3.4,3.4,'#303038').e(4,11,2,2,'#d0d8dc').e(12,11,3.4,3.4,'#303038').e(12,11,2,2,'#d0d8dc').l(4,10,7,5,'#28a0a8').l(7,5,12,10,'#28a0a8').l(7,9,11,5,'#28a0a8').r(5,4,4,1,INK).r(10,3,3,1,INK),
 paddle:p=>p.l(4,12,11,4,'#c89858',2).e(3,13,2,2,'#f0c030').e(13,3,2,2,'#f0c030'),
 coffee:p=>p.r(4,4,8,11,'#f8f4e8').r(3,2,10,3,'#7a5030').r(4,8,8,4,'#c08848'),
 oyster:p=>p.r(1,6,14,9,'#c08848').r(1,10,14,1,'#7a5028').e(5,5,3,3,'#a8a8b8').e(10,5,3,3,'#c8c8d4').e(10,5,1,1,'#fff'),
 sauce:p=>p.r(5,5,6,10,'#d83020').r(6,1,4,4,'#48983c').r(5,8,6,4,'#fff4e0').r(7,9,2,2,'#d83020'),
 coin:p=>p.e(8,8,5,6,'#e0a020').e(8,8,3.5,5,'#f8d850').r(7,5,2,6,'#c08010').r(6,4,1,2,'#fff'),
 bill:p=>p.r(1,4,14,9,'#5ca858').r(2,5,12,7,'#88c878').e(8,8.5,3,3,'#3c7c40').r(7,7,2,3,'#c8f0b0'),
 pep:p=>p.e(5,6,4,4,'#d02c20').e(11,6,4,4,'#d02c20').m(1,6,['.XXXXXXXXXXXX.','.XXXXXXXXXXXX.','..XXXXXXXXXX..','...XXXXXXXX...','....XXXXXX....','.....XXXX.....','......XX......'],{X:'#d02c20'}).e(5,5,2,2,'#f07058').r(10,7,2,1,'#8a1810').r(7,9,1,1,'#8a1810'),
 slice:p=>{for(let i=0;i<13;i++){const q=(12-i)*.55;p.r(Math.round(8-q),3+i-1,Math.max(1,Math.round(q*2)),1,'#f8d048')}p.r(1,1,14,2,'#d89030').r(1,0,14,1,'#f8b858').e(5,5,1.6,1.6,'#e05028').e(10,5,1.6,1.6,'#e05028').e(8,9,1.4,1.4,'#e05028').r(3,3,2,1,'#fff8c0')},
 togo:p=>p.r(1,5,14,9,'#f8f0e0').r(1,3,14,3,'#fffaf0').r(1,13,14,1,'#c8b898').e(8,9,3,3,'#d83020').r(6,8,4,1,'#fff'),
 cone:p=>{p.e(8,5,4,4,'#88c0f0').e(7,4,2,2,'#c8e4ff');for(let i=0;i<7;i++)p.r(5+i/2|0,8+i,6-i,1,i&1?'#e0a858':'#c88838')},
 key:p=>p.e(5,5,4,4,'#f0c030').e(5,5,2,2,'#806010').l(7,7,13,13,'#f0c030',2).r(12,10,3,2,'#f0c030'),
 note:p=>p.r(3,1,10,14,'#f8f0d8').r(5,4,6,1,'#806848').r(5,7,6,1,'#806848').r(5,10,4,1,'#806848'),
 /* the fifteen Slice House toppings */
 pepperoni:p=>p.e(8,8,6,6,'#c83424').e(7,7,4,4,'#e05840').r(5,9,2,1,'#8a1c10').r(9,5,2,1,'#8a1c10').r(10,10,1,2,'#8a1c10'),
 sausage:p=>p.e(5,6,4,3,'#a0603c').e(11,9,4,4,'#8a4c2c').e(6,11,3,3,'#b07048').r(4,5,2,1,'#d09868').r(10,7,2,1,'#c08058'),
 ham:p=>p.r(2,3,5,5,'#f0a0a0').r(9,5,5,5,'#e88c90').r(4,10,5,5,'#f4b0ac').r(2,3,5,1,'#ffd0cc').r(9,5,5,1,'#ffc4c0').r(4,10,5,1,'#ffd8d4'),
 bacon:p=>{for(const[a,b]of[[2,3],[8,2],[5,7],[11,8],[2,11],[8,12]])p.r(a,b,4,3,'#a83828').r(a,b+1,4,1,'#f0b898')},
 chicken:p=>p.l(2,5,8,3,'#f0d8a8',2).l(7,7,14,5,'#e8cc94',2).l(2,10,9,12,'#f8e4bc',2).l(8,13,14,10,'#e0c088',2),
 cheddar:p=>p.l(2,3,8,6,'#f0a020',2).l(9,2,13,7,'#f8b838',2).l(2,9,6,13,'#f8b838',2).l(8,10,14,12,'#f0a020',2).l(5,7,11,9,'#ffc858'),
 freshmozz:p=>p.e(8,8,6,5,'#f8f4ec').e(7,7,4,3,'#fff').r(6,11,6,1,'#d0c8bc'),
 gpepper:p=>p.e(8,8,6,6,'#48983c').e(8,8,4,4,'#a8d880').e(8,8,3,3,'#48983c').e(8,8,2,2,'#c8e8a0'),
 onion:p=>p.e(8,8,6,6,'#f0e0a0').e(8,8,4.5,4.5,'#c8b068').e(8,8,3.6,3.6,'#f8f0c8').e(8,8,2,2,'#c8b068'),
 olive:p=>p.e(8,8,5.5,5.5,'#38303c').e(7,6,2,2,'#706878').e(8,8,2,2,'#e8d8b0'),
 mushroom:p=>p.e(8,6,6,4,'#f0e4d0').r(6,8,4,6,'#e4d4bc').e(8,7,4,2,'#b89878').r(6,8,1,6,'#fff8ec'),
 jalapeno:p=>p.e(8,8,5.5,5.5,'#3c8830').e(8,8,4,4,'#90cc68').r(6,6,1,1,'#f8f0c0').r(9,6,1,1,'#f8f0c0').r(6,9,1,1,'#f8f0c0').r(9,9,1,1,'#f8f0c0'),
 tomato:p=>p.e(8,8,6,6,'#d83424').e(8,8,4.6,4.6,'#f06848').r(5,6,2,2,'#f8c070').r(9,6,2,2,'#f8c070').r(7,10,2,2,'#f8c070'),
 pineapple:p=>p.m(1,3,['..XXXXXXXXXX..','.XOXXXXXXXXOX.','XXXOXXOXXOXXXX','.XXXXXXXXXXXX.','..XXOXXXXOXX..','...XXXXXXXX...','....XXXXXX....','......XX......'],{X:'#f8d040',O:'#c89020'}),
 basil:p=>p.e(6,9,5,3.4,'#3c8c3c').e(10,6,4.4,3.4,'#58a848').l(2,11,9,8,'#a0d078').l(8,8,13,4,'#a0d078')
};
const icon=k=>once('i'+k,()=>{const p=pen(18,18);p.x.translate(1,1);IC[k](p);p.x.setTransform(1,0,0,1,0,0);return p.out().c});
const iconURL=k=>once('u'+k,()=>icon(k).toDataURL());

/* ---------- buildings ---------- */
/* b: w,h in tiles; kind cottage|gable|shop|flat|big; roof, wall, trim, sign, sc (sign colour), door (tile), awn */
function building(b){return once('b'+JSON.stringify([b.w,b.h,b.kind,b.roof,b.wall,b.sign,b.sc,b.door,b.awn,b.v,b.two,b.brick,b.st]),()=>{
  const W=b.w*16,F=b.two?46:30,H=b.h*16+10,p=pen(W+4,H+2),x=p.x,r=(a,c,w,h,f)=>p.r(a+2,c,w,h,f),v=b.v||0;
  const wall=b.wall||'#f0e4c8',wd=shade(wall,-.14),wk=shade(wall,-.35),roof=b.roof||'#a84838',rd=shade(roof,-.25),rk=shade(roof,-.45),rl=shade(roof,.18),trim=b.trim||'#fcf8f0';
  const fy=H-F;const flat=b.kind==='flat'||b.kind==='shop'||b.kind==='big';
  /* wall */
  r(1,fy,W-2,F,wall);
  if(b.brick){for(let j=0;j<F;j+=4)for(let i=0;i<W-2;i+=8){r(1+i,fy+j+3,8,1,wd);r(1+((i+(j%8?4:0))%(W-2)),fy+j,1,3,wd)}}else for(let j=3;j<F;j+=4)r(1,fy+j,W-2,1,wd);
  r(1,H-3,W-2,3,shade(wk,-.1));r(1,fy,2,F,trim);r(W-3,fy,2,F,trim);
  const door=(b.door??(b.w>>1))*16,win=(a,y,lit)=>{r(a,y,12,12,trim);r(a+1,y+1,10,10,'#486888');r(a+1,y+1,10,4,'#78a8c4');r(a+2,y+2,3,2,'#d8f0f8');r(a+6,y+1,1,10,trim);r(a+1,y+6,10,1,trim);r(a-1,y+12,14,2,shade(trim,-.2))};
  for(let i=0;i<b.w;i++){const a=i*16;if(b.two)if(!(b.w>5&&i%2&&0))win(a+2,fy+7);if(Math.abs(a-door)<12)continue;if(flat&&b.kind!=='big'&&b.w>5){r(a+1,H-20,15,14,shade(wall,-.4));r(a+2,H-19,13,12,'#5888a4');r(a+2,H-19,13,4,'#90bcd0');p.l(a+5,H-10,a+11,H-18,'#c8e8f0')}else if(i%2===(v&1)||b.kind==='big')win(a+2,H-19)}
  /* door */
  const dc=b.dc||['#8a4828','#2c6c70','#a83828','#48684c'][v%4];r(door,H-22,16,22,trim);r(door+2,H-20,12,20,dc);r(door+4,H-18,8,7,flat?'#a8d4e4':shade(dc,.2));r(door+11,H-9,2,2,'#f0c040');r(door,H-2,16,2,'#b8b0a4');
  /* roof */
  if(b.kind==='gable'){for(let j=0;j<fy+4;j++){const w=W+4;p.r(0,j,w/2,1,j%4===3?rd:roof);p.r(w/2,j,w/2,1,j%4===3?rk:rd)}for(let j=0;j<fy;j+=4)for(let i=(j%8?0:4);i<W+4;i+=8)p.r(i,j,1,3,i<W/2?rd:rk);p.r(W/2+1,0,2,fy+2,rl);const gh=Math.min(16,W/4|0);for(let j=0;j<gh;j++){const q=W/2*(j/gh);p.r(Math.round(W/2+2-q),fy-gh+j+5,Math.round(q*2),1,wall)}for(let j=0;j<gh;j++){const q=W/2*(j/gh);p.r(Math.round(W/2+1-q)-1,fy-gh+j+4,4,2,trim);p.r(Math.round(W/2+q)-1,fy-gh+j+4,4,2,trim)}p.e(W/2+2,fy-1,3,3,trim).e(W/2+2,fy-1,2,2,'#486888')}
  else if(flat){const R=b.roof||'#b8b4a8';p.r(0,0,W+4,fy+2,shade(R,-.35)).r(3,3,W-2,fy-5,R);for(let i=0;i<W*fy/50;i++)p.r(4+h2(i,v,1)*(W-4)|0,4+h2(i,v,2)*(fy-8)|0,2,1,shade(R,i&1?-.1:.12));p.r(0,0,W+4,3,shade(R,.35)).r(0,0,3,fy,shade(R,.25)).r(W+1,0,3,fy,shade(R,-.2)).r(0,fy-2,W+4,3,shade(R,.3)).r(0,fy+1,W+4,1,INK);
    for(let i=0;i<Math.max(1,b.w/6|0);i++){const a=10+i*70+(v*7%14),y=6;if(fy>24&&a<W-22){p.r(a,y,18,12,'#98a0a8').r(a,y,18,3,'#c8d0d4').r(a+3,y+5,12,5,'#606870').r(a,y+12,18,2,shade(R,-.35))}}}
  else{const mid=Math.round(fy*.42);for(let j=0;j<fy+3;j++){const c=j<mid?rd:roof;p.r(0,j,W+4,1,j%4===3?shade(c,-.16):c)}for(let j=0;j<fy;j+=4)for(let i=(j%8?0:5);i<W+4;i+=10)p.r(i,j,1,3,j<mid?rk:rd);p.r(0,mid-1,W+4,2,rl).r(0,0,2,fy+3,rk).r(W+2,0,2,fy+3,rk).r(0,fy+1,W+4,2,rk);if(v%3===0&&W>50)p.r(W-22,mid-10,9,14,'#a86850').r(W-22,mid-10,9,2,'#d8a080').r(W-20,mid-10,5,1,INK)}
  p.r(3,fy+3,W-2,3,shade(wall,-.4));
  if(b.st==='porch'&&b.w>3){const y=H-24;p.r(1,y,W+2,5,rd).r(1,y,W+2,1,rl).r(1,y+5,W+2,1,INK);for(let i=0;i<=b.w;i+=2){const a=Math.min(W-1,i*16+1);if(Math.abs(a-door-8)>9)p.r(a,y+5,3,18,trim)}}
  if(b.awn)for(let i=0;i<W/6-1;i++)p.r(4+i*6,H-28,6,7,i&1?'#fff4e0':b.awn).r(4+i*6,H-21,6,2,i&1?'#d8ccb4':shade(b.awn,-.25));
  if(b.sign){const tw=textW(b.sign),big=tw*2+10<=W-4&&!b.small,k=big?2:1,sw=Math.max(tw*k+10,30),sh=big?18:12,a=Math.round((W-sw)/2)+2,y=Math.max(2,fy-sh+(b.two?0:2)),sc=b.sc||'#8a2418';p.r(a,y,sw,sh,sc).r(a,y,sw,1,shade(sc,.35)).r(a+1,y+1,sw-2,sh-2,sc).r(a,y+sh-1,sw,1,shade(sc,-.4));p.r(a-1,y,1,sh,INK).r(a+sw,y,1,sh,INK).r(a,y-1,sw,1,INK).r(a,y+sh,sw,1,INK);const t=cv(tw,5);ptext(t.getContext('2d'),b.sign,0,0,b.tc||'#fff4d8');x.imageSmoothingEnabled=false;x.drawImage(t,a+Math.round((sw-tw*k)/2),y+(big?4:4),tw*k,5*k)}
  return p.out().c})}
