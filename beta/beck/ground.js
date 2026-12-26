/* Paints the ground in 16 x 16 tile blocks. Soft ground (grass, sand, water) blends pixel by pixel, paved ground keeps straight edges. */
'use strict';
const PAL={'.':['#5cab4e','#66b655','#4f9c47'],y:['#86c25c','#90cc64','#78b454'],p:['#6cbf58','#78ca60','#5eb050'],v:['#cdbd84','#d6c890','#c0b078'],s:['#f2dfa6','#f8e8b8','#e6cf90'],w:['#3f7c48','#478650','#366e40'],h:['#dcbf8c','#e4ca98','#cfae7a'],
 '~':['#3f8ec4','#4798cc','#3a86bc'],r:['#7c7c8a','#83838f','#757583'],R:['#6c6c7c','#737382','#656575'],b:['#d49a74','#dca680','#c48860'],k:['#96969e','#9e9ea6','#8e8e96'],c:['#c8c4b8','#d0ccc0','#beb9ac'],C:['#d8d4c8','#e0dcd0','#ccc8ba'],d:['#b4804c','#c08c58','#a07040']};
const PRGB={};for(const k in PAL)PRGB[k]=PAL[k].map(c=>{const[r,g,b]=hex(c);return 255<<24|b<<16|g<<8|r});
const rgb=(c)=>{const[r,g,b]=hex(c);return(255<<24|b<<16|g<<8|r)};
const K_CURB=rgb('#d8d4cc'),K_GUT=rgb('#585868'),K_BANK=[rgb('#c09c68'),rgb('#94703f'),rgb('#6c5030')],K_WALL=[rgb('#b0aca0'),rgb('#8c887e'),rgb('#686660')],K_FOAM=rgb('#d8f0f8'),K_FOAM2=rgb('#7cc0e0'),K_DEEP=rgb('#357cb4'),K_TUFT=rgb('#3f8a3e'),K_TUFTL=rgb('#84cc68'),K_MORT=rgb('#b07858'),K_PLANK=rgb('#80562e'),K_LINE=rgb('#eceae0'),K_JOINT=rgb('#b4b0a4'),K_WETS=rgb('#d8bc80');
const soft={'.':1,y:1,p:1,v:1,s:1,w:1,h:1,'~':1};
const vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,a=h2(i,j,s),b=h2(i+1,j,s),c=h2(i,j+1,s),d=h2(i+1,j+1,s);return(a+(b-a)*f)*(1-g)+(c+(d-c)*f)*g};
function groundClass(px,py){const tx=Math.floor(px/T),ty=Math.floor(py/T),c=at(clamp(tx,0,WW-1),clamp(ty,0,WH-1));if(!soft[c])return c;
  const n=vn(px/5,py/5,7)-.5,u=px/T-.5+n*.5,v=py/T-.5+(vn(px/5+40,py/5,8)-.5)*.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j;
  const q=(a,b)=>{const e=at(clamp(a,0,WW-1),clamp(b,0,WH-1));return soft[e]?e:c};
  const a=q(i,j),b=q(i+1,j),d=q(i,j+1),e=q(i+1,j+1);if(a===b&&b===d&&d===e)return a;
  const W=[(1-f)*(1-g),f*(1-g),(1-f)*g,f*g],C=[a,b,d,e];let bk=c,bw=-1;for(let k=0;k<4;k++){let s=0;for(let m=0;m<4;m++)if(C[m]===C[k])s+=W[m];if(s>bw+1e-6){bw=s;bk=C[k]}}return bk}
const CH_N=16,CH_P=CH_N*T,chunks=new Map();
/* road shape: how wide is the paved run across and down from here */
const run1=(x,y,dx,dy)=>{let n=0;while(n<9&&ROAD.includes(at(x+dx*(n+1),y+dy*(n+1))))n++;return n};
function chunk(cx,cy){const key=cx+cy*1000;let c=chunks.get(key);if(c){chunks.delete(key);chunks.set(key,c);return c}
  c=cv(CH_P,CH_P);const x=c.getContext('2d'),M=8,N=CH_P+M*2,cl=new Array(N*N),ox=cx*CH_P,oy=cy*CH_P;
  /* whole tiles that match all their neighbours skip the blend */
  for(let ty=-1;ty<=CH_N;ty++)for(let tx=-1;tx<=CH_N;tx++){const X=cx*CH_N+tx,Y=cy*CH_N+ty,a=at(clamp(X,0,WW-1),clamp(Y,0,WH-1));let same=1;if(soft[a])for(let j=-1;j<2&&same;j++)for(let i=-1;i<2;i++){const e=at(clamp(X+i,0,WW-1),clamp(Y+j,0,WH-1));if(e!==a&&soft[e]){same=0;break}}
    for(let j=Math.max(0,ty*T+M);j<Math.min(N,ty*T+M+T);j++)for(let i=Math.max(0,tx*T+M);i<Math.min(N,tx*T+M+T);i++)cl[j*N+i]=same?a:groundClass(ox+i-M,oy+j-M)}
  const im=x.createImageData(CH_P,CH_P),d=new Uint32Array(im.data.buffer);
  for(let j=0;j<CH_P;j++)for(let i=0;i<CH_P;i++){const k=(j+M)*N+i+M,a=cl[k],px=ox+i,py=oy+j,P=PRGB[a];let o;
    if(a==='~'){let l=0;for(let q=1;q<=6;q++)if(cl[k-q*N]!=='~'){l=q;break}
      const hard=l&&!soft[cl[k-l*N]]&&cl[k-l*N]!=='d';
      if(l&&cl[k-l*N]==='d')o=l<=2?rgb('#5c3c20'):l<=5?K_DEEP:P[0];
      else if(hard)o=l<=1?K_WALL[0]:l<=3?K_WALL[1]:l<=5?K_WALL[2]:K_FOAM;
      else if(l&&cl[k-l*N]==='s')o=l<=2?K_WETS:l<=4?K_FOAM:K_FOAM2;
      else if(l)o=l<=1?K_BANK[0]:l<=2?K_BANK[1]:l<=3?K_BANK[2]:l<=5?K_FOAM:K_FOAM2;
      else{const e=cl[k-1]!=='~'||cl[k+1]!=='~'||cl[k+N]!=='~',e2=cl[k-3]!=='~'||cl[k+3]!=='~'||cl[k+3*N]!=='~';o=e?K_FOAM:e2?K_FOAM2:P[0];if(!e&&!e2){const w=(py+Math.round(Math.sin(px/9+(py>>3))*1.6))%12;const z=h2(px>>4,py/12|0,3);if(w===0&&z>.62&&(px&15)>2&&(px&15)<12)o=P[1];else if(vn(px/60,py/60,4)>.62)o=P[2]}}}
    else if(a==='r'||a==='R'){const e=!ROAD.includes(cl[k-N])||!ROAD.includes(cl[k-1])||!ROAD.includes(cl[k+1])||!ROAD.includes(cl[k+N]);o=e?K_GUT:h2(px,py,2)>.93?P[1]:h2(px,py,3)>.94?P[2]:P[0]}
    else{const near=ROAD.includes(cl[k-N])||ROAD.includes(cl[k+N])||ROAD.includes(cl[k-1])||ROAD.includes(cl[k+1])||ROAD.includes(cl[k-2*N])||ROAD.includes(cl[k+2*N])||ROAD.includes(cl[k-2])||ROAD.includes(cl[k+2]);
      if(near&&a!=='k'&&a!=='b')o=K_CURB;
      else if(a==='b'){const r=py>>2,q=(px+(r&1?4:0))&7;o=(py&3)===3||q===7?K_MORT:P[h2((px+(r&1?4:0))>>3,r,5)*3|0]}
      else if(a==='C'||a==='c')o=(px&15)===15||(py&15)===15?K_JOINT:h2(px,py,2)>.95?P[2]:h2(px>>2,py>>2,5)>.8?P[1]:P[0];
      else if(a==='d')o=(py&7)===7?K_PLANK:(px&31)===((py>>3)&1?15:31)?K_PLANK:(py&7)===0?P[1]:h2(px>>3,py,5)>.88?P[2]:P[0];
      else if(a==='k')o=h2(px,py,2)>.92?P[1]:h2(px,py,3)>.93?P[2]:P[0];
      else{const n=vn(px/22,py/22,11);o=P[n>.62?1:n<.36?2:0];
        if(a!=='s'&&a!=='h'&&a!=='v'){const g=h2(px>>3,py>>3,6),u=px&7,w=py&7;if(g>.78){if((u===2&&w>2&&w<6)||(u===4&&w>1&&w<6)||(u===6&&w>3&&w<6))o=a==='w'?PRGB.w[2]:g>.92?K_TUFTL:K_TUFT}}
        else if(h2(px,py,9)>.985)o=P[2];
        /* a soft lip where grass meets sand or dirt */
        const up=cl[k-N];if(up!==a&&soft[up]&&up!=='~'&&(a==='s'||a==='h'||a==='v'))o=PRGB[up][2]}}
    d[j*CH_P+i]=o}
  x.putImageData(im,0,0);
  /* paint on the roads and lots */
  for(let ty=0;ty<CH_N;ty++)for(let tx=0;tx<CH_N;tx++){const X=cx*CH_N+tx,Y=cy*CH_N+ty,a=at(X,Y),q=tx*T,w=ty*T;
    if(ROAD.includes(a)){const l=run1(X,Y,-1,0),r=run1(X,Y,1,0),u=run1(X,Y,0,-1),b=run1(X,Y,0,1),wide=l+r+1,tall=u+b+1;
      if(wide<=4&&tall>4){const near=[-1,1].some(s=>{const L=run1(X,Y+s,-1,0)+run1(X,Y+s,1,0)+1;return L>5&&ROAD.includes(at(X,Y+s))});
        if(near){x.fillStyle='#e4e2d8';x.fillRect(q+2,w+3,5,10);x.fillRect(q+10,w+3,5,10)}
        else if(wide===4&&l===1){x.fillStyle='#e8b830';x.fillRect(q+13,w,1,16);x.fillRect(q+15,w,1,16)}else if(wide===3&&l===1&&Y%2){x.fillStyle='#d8d4c4';x.fillRect(q+7,w+2,2,12)}}
      else if(tall<=4&&wide>4){const near=[-1,1].some(s=>{const L=run1(X+s,Y,0,-1)+run1(X+s,Y,0,1)+1;return L>5&&ROAD.includes(at(X+s,Y))});
        if(near){x.fillStyle='#e4e2d8';x.fillRect(q+3,w+2,10,5);x.fillRect(q+3,w+10,10,5)}
        else if(tall===4&&u===1){x.fillStyle='#e8b830';x.fillRect(q,w+13,16,1);x.fillRect(q,w+15,16,1)}else if(tall===3&&u===1&&X%2){x.fillStyle='#d8d4c4';x.fillRect(q+2,w+7,12,2)}}}
    else if(a==='k'){x.fillStyle='#dcdcd8';if(X%3===0&&Y%6<3&&at(X+1,Y)==='k')x.fillRect(q,w,1,16)}}
  chunks.set(key,c);if(chunks.size>26)chunks.delete(chunks.keys().next().value);return c}

/* whole-town picture for the map screen, one pixel a tile */
function townMap(){return once('town',()=>{const c=cv(WW,WH),x=c.getContext('2d');for(let y=0;y<WH;y++)for(let i=0;i<WW;i++){x.fillStyle=PAL[at(i,y)]?PAL[at(i,y)][0]:'#888';x.fillRect(i,y,1,1)}
  for(const b of BLD){x.fillStyle=b.home?'#a87860':'#b83c2c';x.fillRect(b.x,b.y+1,b.w,b.h-1);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(b.x,b.y+1,b.w,1)}
  for(const o of OB.values())if(['oak','pine','palm'].includes(o.k)){x.fillStyle='#2f7038';x.fillRect(o.x-1,o.y-1,3,2)}return c})}

/* ---- rooms ---- */
function buildRoom(id){const R=ROOMS[id],m=R.m,w=m[0].length,h=m.length,s=new Uint8Array(w*h),c=cv(w*T,h*T),x=c.getContext('2d'),obs=[],late=[],r=(a,b,q,e,f)=>{x.fillStyle=f;x.fillRect(a,b,q,e)};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=m[j][i],X=i*T,Y=j*T;
    if(k==='#'){r(X,Y,16,16,shade(R.wall,-.55));const below=j+1<h&&m[j+1][i]!=='#';if(below||(j===0)){r(X,Y,16,16,R.wall);r(X,Y,16,3,shade(R.wall,.3));r(X,Y+11,16,5,shade(R.wall,-.3));r(X,Y+11,16,1,shade(R.wall,-.5));if(R.floor==='stone')for(let q=0;q<4;q++){r(X,Y+q*4+2,16,1,shade(R.wall,-.3));r(X+(q%2?4:12),Y+q*4,1,3,shade(R.wall,-.3))}}s[j*w+i]=1;continue}
    if(R.floor==='wood'){r(X,Y,16,16,'#b07c4c');for(let q=0;q<4;q++){r(X,Y+q*4+3,16,1,'#8c5c34');r(X+((i*7+q*5+j*3)%16),Y+q*4,1,3,'#8c5c34')}}
    else if(R.floor==='stone'){r(X,Y,16,16,'#686078');r(X,Y+7,16,1,'#504860');r(X,Y+15,16,1,'#504860');r(X+7,Y,1,7,'#504860');r(X+(j%2?3:12),Y+8,1,7,'#504860');r(X+1,Y,5,1,'#7c7490')}
    else{const A=R.floor==='check2'?['#e8f0f8','#a8cce8']:['#f4e8d0','#c83828'];for(let b=0;b<2;b++)for(let a=0;a<2;a++){const f=A[(i*2+a+j*2+b)&1];r(X+a*8,Y+b*8,8,8,f);r(X+a*8,Y+b*8+7,8,1,shade(f,-.12))}}
    if(j&&m[j-1][i]==='#')r(X,Y,16,4,'rgba(30,10,20,.3)');
    const solid=()=>{s[j*w+i]=1};
    if(k===','||k==='R'){r(X,Y,16,16,'#a03040');if(m[j][i-1]!==k)r(X,Y,2,16,'#e0b050');if(m[j][i+1]!==k)r(X+14,Y,2,16,'#e0b050');if(m[j-1][i]!==k)r(X,Y,16,2,'#e0b050');if(m[j+1][i]!==k)r(X,Y+14,16,2,'#e0b050');if((i+j)&1)r(X+6,Y+6,4,4,'#c85058')}
    if(k==='D'){r(X,Y,16,16,'#604030');r(X+1,Y+2,14,12,'#c8a060');for(let q=0;q<4;q++)r(X+1,Y+3+q*3,14,1,'#a07c40')}
    if(k==='C'){solid();r(X,Y,16,10,'#d8a468');r(X,Y,16,2,'#f0c890');r(X,Y+10,16,6,'#8c5430');r(X,Y+10,16,1,'#5c3420');if(i%3===0)r(X+5,Y+2,5,4,'#f8f4e8')}
    if(k==='S'){solid();r(X,Y-8,16,22,'#7c4c2c');for(let q=0;q<3;q++){r(X+1,Y-6+q*7,14,5,'#4c2c1c');for(let a=0;a<4;a++)r(X+2+a*3,Y-5+q*7+(h2(i+a,q)*2|0),2,4,['#d84030','#f0c040','#48a060','#4888c8','#f0e8d8'][h2(i*4+a,q+j)*5|0])}}
    if(k==='W'){solid();r(X,Y-10,16,25,'#5c3420');for(let q=0;q<4;q++)for(let a=0;a<3;a++){r(X+1+a*5,Y-9+q*6,4,5,'#2c1810');r(X+2+a*5,Y-7+q*6,2,2,['#7c1c38','#285038','#a83848','#c8a040'][h2(i*3+a,q)*4|0])}}
    if(k==='O'){solid();r(X,Y-10,16,25,'#a84c38');for(let q=0;q<5;q++){r(X,Y-10+q*5+4,16,1,'#7c3024');r(X+(q%2?4:11),Y-10+q*5,1,4,'#7c3024')}const L=m[j][i-1]!=='O';r(X+(L?5:0),Y-1,11,10,'#201018');r(X+(L?7:0),Y+4,9,4,'#f08028');r(X+(L?9:1),Y+5,5,3,'#f8d858')}
    if(k==='M'){solid();if(m[j][i-1]!=='M'&&m[j-1][i]!=='M')late.push(()=>{r(X+2,Y-4,28,32,'#2c3038');r(X+4,Y-2,24,8,'#50606c');r(X+4,Y+8,24,3,'#a8b4bc');r(X+6,Y+12,20,6,'#f8f0d8');for(let q=0;q<3;q++)r(X+8,Y+13+q*2,16,1,'#605848');r(X+4,Y+20,24,6,'#50606c');r(X,Y+2,3,12,'#c84030')})}
    if(k==='K'){solid();r(X+2,Y-12,5,26,'#e87828');r(X+3,Y-12,1,26,'#f8b060');r(X+9,Y-12,5,26,'#28a0a8');r(X+10,Y-12,1,26,'#80d8d8')}
    if('TsPLBoJGH'.includes(k))obs.push({k,x:i,y:j});if('TPJBH'.includes(k))solid();if(k==='G')solid()}
  for(const f of late)f();return{id,w,h,s,c,obs,def:R}}
const RP={
 T(){const p=pen(18,20);p.e(9,8,8,6,'#c88850').e(9,7,7,4,'#e0a870').r(8,13,3,6,'#7c4c2c').e(9,6,3,2,'#f8f4e8');return p.out().c},
 s(){const p=pen(12,14);p.e(6,5,5,3,'#c83828').e(6,4,4,2,'#e86050').r(3,7,1,6,'#707880').r(8,7,1,6,'#707880');return p.out().c},
 P(){const p=pen(18,28);p.r(5,17,8,9,'#c86c40').r(4,16,10,3,'#e08858');for(let i=0;i<7;i++)p.l(9,17,2+i*2.4,4+Math.abs(i-3)*2,i&1?'#2f7a40':'#58a850',2);return p.out().c},
 o(){const p=pen(16,16);p.r(1,1,14,14,'#8c8498').r(3,3,10,10,'#c8a848').r(5,5,6,6,'#e8d078');return p.c},
 G(){const p=pen(16,26);for(let i=0;i<4;i++)p.r(1+i*4,2,2,22,'#98a0a8').r(1+i*4,1,2,2,'#e0e8ec');p.r(0,6,16,2,'#606870').r(0,17,16,2,'#606870');return p.out().c}
};
const rprop=k=>k==='J'?prop('pot'):k==='B'?prop('barrel'):once('rp'+k,()=>RP[k]());
