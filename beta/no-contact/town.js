/* Gulf Coast props shared by both driving games. Every building faces +z in its own frame.
   A town context t holds: b (solid builder), g (glowing builder), s (signs), night, rnd, and boxes/circs it fills for collisions. */
(function(){
const K=window.K,T=K.town={};
T.make=(night,seed)=>({b:new K.Bld(),g:new K.Bld(),s:new K.Signs(),sl:new K.Signs(),night,rnd:K.rng(seed||5),boxes:[],circs:[]});
const GLASS='#34505f',WARM='#ffd58a';
const pk=(t,a)=>a[Math.floor(t.rnd()*a.length)];T.pick=pk;
T.solid=(t,x,z,w,d,tag)=>{const[X,Z]=t.b.at(x,z),q=Math.abs(t.b.m[0])>.7,hw=(q?w:d)/2,hd=(q?d:w)/2;const o={x:X,z:Z,hw,hd,tag};t.boxes.push(o);return o};
T.post=(t,x,z,r,tag)=>{const[X,Z]=t.b.at(x,z);const o={x:X,z:Z,r,tag};t.circs.push(o);return o};
const sync=t=>{t.g.m=t.b.m;t.g.y=t.b.y};
/* window on the front (+z) wall plane at depth z */
const win=(t,x,y,z,w,h,frame='#f7efe0',lit)=>{const b=t.b;sync(t);b.box(x,y-.12,z+.03,w+.3,h+.24,.1,frame,{ao:1});const on=lit==null?t.rnd()<.55:lit;(t.night&&on?t.g:b).box(x,y,z+.06,w,h,.1,t.night&&on?WARM:t.night?'#1d2c38':GLASS,{ao:t.night?1:.7,top:'#6f94a3'});b.box(x,y,z+.1,.09,h,.06,frame,{ao:1})};
const sideWin=(t,x,y,z,s,w,h)=>{t.b.push(x,z,s*Math.PI/2);win(t,0,y,0,w,h);t.b.pop()};
const ROOF=['#a8432f','#7c8a8f','#5d6d74','#c9bfae','#3f6f74','#8a5a3c'],WALL=['#f3cfc0','#bfe0da','#f7e3a0','#cfe0bd','#efbfd2','#fbf6ea','#a9cfe0','#f2c08c'];
/* raised Gulf cottage: stilts, porch, tin roof, gable */
T.house=(t,o={})=>{const b=t.b,w=o.w||10,d=o.d||8,c=o.c||pk(t,WALL),rf=o.roof||pk(t,ROOF),y=o.stilt?1.5:.5,h=3.1,z0=-1;sync(t);
  if(o.stilt)for(const x of[-w/2+.4,0,w/2-.4])for(const z of[-d/2+.4,d/2-.4])b.box(x,0,z+z0,.45,y,.45,'#8a7458');else b.box(0,0,z0,w+.3,y,d+.3,'#b9ab95');
  b.box(0,y,z0,w,h,d,c);for(let k=1;k<4;k++)b.box(0,y+k*.75,z0,w+.06,.05,d+.06,K.mul(c,.86),{ao:1});
  const hip=o.hip==null?t.rnd()<.4:o.hip;(hip?b.hip(0,y+h,z0,w+1.4,2.3,d+1.4,rf):b.gable(0,y+h,z0,w+1.4,2.7,d+1.2,rf,c));b.box(0,y+h-.12,z0,w+1.4,.14,d+1.2,'#f7efe0',{ao:1});
  const fz=d/2+z0;b.box(0,0,fz+1.3,w*.72,y,2.6,'#a98a63');for(const x of[-w*.33,w*.33])b.box(x,y,fz+2.4,.22,2.5,.22,'#fbf6ea');
  b.push(0,fz+1.3);b.quad([-w*.38,y+2.45,1.5],[w*.38,y+2.45,1.5],[w*.38,y+3.05,-1.3],[-w*.38,y+3.05,-1.3],K.C(rf),K.mul(rf,1.1));b.quad([-w*.38,y+3.03,-1.3],[w*.38,y+3.03,-1.3],[w*.38,y+2.43,1.5],[-w*.38,y+2.43,1.5],K.mul(rf,.6));b.pop();
  const dc=o.door||pk(t,['#c8321c','#1f7f86','#e08a17','#4a3f8f','#2f6b45','#e8c43a']);b.box(0,y,fz+.05,1.5,2.35,.12,'#f7efe0',{ao:1});b.box(0,y,fz+.1,1.15,2.15,.14,dc);b.box(.4,y+1,fz+.2,.12,.12,.06,'#ffd35c',{ao:1});
  win(t,-w*.3,y+1,fz,1.5,1.3);win(t,w*.3,y+1,fz,1.5,1.3);sideWin(t,w/2,y+1,z0,1,1.4,1.2);sideWin(t,-w/2,y+1,z0,-1,1.4,1.2);
  const n=Math.round(y/.4);for(let i=0;i<n;i++)b.box(0,0,fz+2.8+i*.38,2,y-i*.4-.1,.42,'#cdbd9f');
  if(t.night){t.g.blob(0,y+2.2,fz+2.1,.16,'#fff0bd',{rows:3,n:5})}T.solid(t,0,z0+1.1,w+.3,d+2.6);return{door:[0,fz+1.2],y,dc}};
/* shop with a parapet, awning and a big hand-painted sign */
T.shop=(t,o)=>{const b=t.b,w=o.w||13,d=o.d||10,h=o.h||5.4,c=o.c||pk(t,WALL);sync(t);b.box(0,0,0,w,h,d,c);b.box(0,h,0,w+.5,.5,d+.5,o.trim||'#fbf6ea',{ao:1,top:'#8d8375'});b.box(0,h+.02,0,w-.6,.5,d-.6,'#9a9184',{ao:1});b.box(w*.24,h+.4,-d*.15,1.8,1,1.5,'#c9ccca');b.box(-w*.2,h+.4,-d*.2,1.2,.8,1.2,'#b4b8b7');
  const z=d/2,n=Math.max(2,Math.round(w/4));for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w/n);if(i===(n>>1)){b.box(x,0,z+.05,1.9,2.7,.12,'#3b2c24');(t.night?t.g:b).box(x,.4,z+.1,1.3,2.1,.1,t.night?WARM:GLASS,{ao:.7})}else win(t,x,.7,z,w/n-1,1.9,'#fbf6ea',true)}
  const a=o.awn||'#c8321c',m=Math.round(w/1.1),aw=(w-.4)/m;for(let i=0;i<m;i++){const x=-w/2+.2+aw*(i+.5),k=i%2?K.C('#fff7e6'):K.C(a);b.push(x,z);b.quad([-aw/2,2.8,1.9],[aw/2,2.8,1.9],[aw/2,3.5,0],[-aw/2,3.5,0],k);b.quad([-aw/2,2.45,1.9],[aw/2,2.45,1.9],[aw/2,2.8,1.9],[-aw/2,2.8,1.9],K.mul(k,.85));b.quad([-aw/2,3.48,0],[aw/2,3.48,0],[aw/2,2.78,1.88],[-aw/2,2.78,1.88],K.mul(k,.5));b.pop()}
  if(o.sign){const sw=Math.min(w-1,9),sh=sw*o.sign.h/o.sign.w;b.box(0,h-1.0-sh/2+.3,z+.1,sw+.3,sh+.3,.2,o.trim||'#fbf6ea',{ao:1});(t.night?t.sl:t.s).add(b,o.sign,0,h-1.0+.45,z+.24,sw,sh)}
  T.shopTop(t,o.top==null?(t.shopN=(t.shopN||0)+1)%10:o.top,w,d,h,c,o);
  T.solid(t,0,0,w,d);return{door:[0,z+1]}};
/* what sits on top of a shop, one shape per sign in T.art().shops order, so each reads as a different place from down the road */
T.shopTop=(t,k,w,d,h,c,o)=>{const b=t.b,z=d/2,y=h+.5,tr=o.trim||'#fbf6ea',a=o.awn||'#c8321c',P=Math.PI;
  const ring=(x,Y,Z,R,r,col,n,skip)=>{for(let i=0;i<n;i++){const q=i/n*2*P;b.blob(x+Math.cos(q)*R,Y+Math.sin(q)*R,Z,r,skip&&i%3===0?skip:col,{rows:4,n:6})}};
  const front=(rf,H)=>{b.push(0,0,P/2);b.gable(0,y,0,d+1,H,w+.8,rf,c);b.pop()};
  if(k===0){front('#7c8a8f',3);b.cyl(0,y+3,0,.12,1.2,'#1e1612',{n:5});b.blob(0,y+4.8,0,.95,'#c8321c',{rows:6,n:9});b.cyl(0,y+4.7,0,.99,.3,'#fff7e6',{n:9})}
  else if(k===1){['#c8321c','#1f7f86','#ffc23a','#fbf6ea'].forEach((q,i)=>{const x=(i-1.5)*w*.2,H=3.4-(i%2)*.7;b.box(x,y,z-.5,1.15,H*.6,.25,q);b.box(x,y+H*.6,z-.5,1.15,H*.4,.25,q,{tx:.25,ao:1});b.box(x,y,z-.36,.14,H*.9,.06,'#1e1612',{ao:1})})}
  else if(k===2){const x=-w/2+1.9;b.box(x,y,z-1.9,3.6,3.6,3.6,a);b.hip(x,y+3.6,z-1.9,4.4,1.8,4.4,tr);for(let i=0;i<3;i++)b.blob(x-.9+i*.9,y+1.2+i*.7,z-.05,.42,'#e8f6fb',{rows:4,n:7})}
  else if(k===3){b.box(0,y,z-.3,w+.5,1.1,.7,c);b.box(0,y+1.1,z-.3,w*.66,1.1,.7,c);b.box(0,y+2.2,z-.3,w*.3,1,.7,c);for(const[q,v]of[[w+.7,1.1],[w*.66+.3,2.2],[w*.3+.3,3.2]])b.box(0,y+v-.02,z-.3,q,.2,.95,tr,{ao:1})}
  else if(k===4){b.box(0,y,0,.4,1,.4,'#1e1612');ring(0,y+2.9,0,1.55,.85,'#ef7fa4',12,'#fbd1de')}
  else if(k===5){const n=3,s=w/n;for(let i=0;i<n;i++){const x=-w/2+s*i,q=K.C('#5d6d74'),g=K.C('#9fc0c8');b.quad([x,y,z],[x+s,y,z],[x+s,y+2,z],[x+s,y+2,z],K.C(c));b.quad([x+s,y,-z],[x,y,-z],[x+s,y+2,-z],[x+s,y+2,-z],K.C(c));b.quad([x,y,z],[x+s,y+2,z],[x+s,y+2,-z],[x,y,-z],q);b.quad([x+s,y,z],[x+s,y,-z],[x+s,y+2,-z],[x+s,y+2,z],g)}}
  else if(k===6){b.hip(0,y,0,w+1.8,2.5,d+1.6,'#3f6f74');b.box(0,y+2,0,2.2,1.7,2.2,tr);b.hip(0,y+3.7,0,3,1.3,3,'#d8512f')}
  else if(k===7){b.cyl(w*.18,y,1,.14,3.2,'#fbf6ea',{n:6});b.cyl(w*.18,y+2.5,1,3.1,1.4,'#ffc23a',{n:10,r2:.1,ao:.75});b.cyl(w*.18,y+2.3,1,3.1,.22,'#d8512f',{n:10})}
  else if(k===8){const W=w*.55,x=w/2-W/2;b.box(x,y,-.6,W,3.2,d-1.2,c);b.box(x,y+3.2,-.6,W+.5,.4,d-.7,tr,{ao:1,top:'#8d8375'});for(const s of[-1,1])win(t,x+s*W*.23,y+.8,z-1.2,1.5,1.5,tr)}
  else if(k===9){front('#a8432f',2.4);b.box(0,y+1.6,z-1.4,1.9,1.7,1.9,'#fbf6ea');b.push(0,z-1.4,P/2);b.gable(0,y+3.3,0,2.5,1.1,2.4,a,'#fbf6ea');b.pop();b.box(0,y+1.6,z-.42,.8,1.1,.06,'#1e1612',{ao:1})}};
/* the Slice House: brick, black front, red awning, round slice logo on the wall and a turning-pie roof sign */
T.sliceHouse=(t,A,o={})=>{const b=t.b,w=17,d=12,h=6.2;sync(t);b.box(0,0,0,w,h,d,'#a5503c');for(let k=1;k<10;k++)b.box(0,k*.62,0,w+.05,.05,d+.05,'#8c4130',{ao:1});b.box(0,h,0,w+.7,.6,d+.7,'#1e1612',{ao:1});b.box(0,h+.02,0,w-.6,.62,d-.6,'#6b6058',{ao:1});
  const z=d/2;b.box(0,0,z+.08,w-1.4,3.7,.2,'#1e1612');for(let i=-2;i<=2;i++){if(i===0){(t.night?t.g:b).box(0,.15,z+.16,1.9,2.7,.12,'#ffd58a',{ao:.8});b.box(0,.15,z+.24,.1,2.7,.06,'#1e1612')}else(t.night?t.g:b).box(i*3.1,.7,z+.16,2.6,2.1,.12,'#ffd58a',{ao:.75})}
  for(let i=0;i<14;i++){const aw=(w-.6)/14,x=-w/2+.3+aw*(i+.5),k=K.C(i%2?'#fff7e6':'#c8321c');b.push(x,z);b.quad([-aw/2,3,2.4],[aw/2,3,2.4],[aw/2,3.9,.1],[-aw/2,3.9,.1],k);b.quad([-aw/2,2.6,2.4],[aw/2,2.6,2.4],[aw/2,3,2.4],[-aw/2,3,2.4],K.mul(k,.85));b.quad([-aw/2,3.88,.1],[aw/2,3.88,.1],[aw/2,2.98,2.38],[-aw/2,2.98,2.38],K.mul(k,.5));b.pop()}
  b.box(1.6,4.1,z+.1,11,1.7,.2,'#1e1612',{ao:1});const S=t.night?t.sl:t.s;S.add(b,A.name,1.6,4.95,z+.24,10.6,1.45);
  b.push(-6.2,z+.1);b.y+=4.95;b.log(0,0,0,.01,.01,'#fff');b.pop();S.add(b,A.logo,-6.1,5.05,z+.3,2.7,2.7*.925);
  // round board on the roof, seen from both ways
  b.box(0,h+.5,-1,.3,2.2,.3,'#1e1612');S.add(b,A.logo,0,h+4.2,-.8,5,4.62);S.add(b,A.logo,0,h+4.2,-1.2,5,4.62,Math.PI);
  for(const x of[-5.5,5.5]){b.cyl(x,0,z+3.6,.9,.08,'#fbf6ea',{n:10});b.cyl(x,.08,z+3.6,.1,.8,'#1e1612');b.cyl(x,.88,z+3.6,1,.08,'#c8321c',{n:10})}
  T.solid(t,0,0,w,d);return{door:[0,z+1]}};
T.palm=(t,x,z,s=1)=>{const b=t.b,l=(t.rnd()-.5)*1.6,l2=(t.rnd()-.5)*1.6,h=(6+t.rnd()*2.4)*s;b.cyl(x,0,z,.32*s,h*.55,'#9b7a55',{n:6,r2:.24*s,sx:l*.4,sz:l2*.4});b.cyl(x+l*.4,h*.55,z+l2*.4,.24*s,h*.45,'#a98862',{n:6,r2:.18*s,sx:l*.6,sz:l2*.6});const X=x+l,Z=z+l2,g=['#3f8a3a','#54a045','#2f7434'];
  for(let i=0;i<9;i++){const a=i/9*6.283+t.rnd()*.4,L=(2.6+t.rnd()*.7)*s,c=K.C(g[i%3]),dx=Math.cos(a),dz=Math.sin(a),px=-dz*.42*s,pz=dx*.42*s,m=[X+dx*L*.55,h+.75*s,Z+dz*L*.55],e=[X+dx*L,h-.75*s,Z+dz*L],o=[X,h+.1,Z];
    for(const f of[1,-1]){const A=[m[0]+px*f,m[1]-.25*s,m[2]+pz*f];f>0?(b.tri(o,A,m,c),b.tri(m,A,e,K.mul(c,.85)),b.tri(o,m,A,K.mul(c,.6)),b.tri(m,e,A,K.mul(c,.6))):(b.tri(o,m,A,K.mul(c,1.12)),b.tri(m,e,A,c),b.tri(o,A,m,K.mul(c,.6)),b.tri(m,A,e,K.mul(c,.6)))}}
  b.blob(X,h-.1,Z,.4*s,'#8a5a2c',{rows:3,n:5});T.post(t,x,z,.45*s,'tree')};
T.oak=(t,x,z,s=1)=>{const b=t.b;b.cyl(x,0,z,.6*s,2.6*s,'#6b5138',{n:6,r2:.42*s});const n=5;for(let i=0;i<n;i++){const a=i/n*6.28+x,r=1.7*s;b.blob(x+Math.cos(a)*r,3.4*s+(i%2)*.7,z+Math.sin(a)*r,1.75*s,i%2?'#4f8a3f':'#5f9a48',{j:.1})}b.blob(x,4.7*s,z,2*s,'#6da852',{j:.1});
  for(let i=0;i<6;i++){const a=i*1.05,r=2.3*s,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;b.box(X,1.6*s,Z,.16,1.5*s,.16,'#aebb9a',{ao:1,tx:2})}T.post(t,x,z,.75*s,'tree')};
T.pine=(t,x,z,s=1)=>{const b=t.b,h=(7+t.rnd()*4)*s;b.cyl(x,0,z,.3*s,h*.75,'#7a5a40',{n:5,r2:.2*s});for(let i=0;i<3;i++)b.cyl(x,h*(.45+i*.18),z,(2-i*.48)*s,h*.3,i%2?'#3d7a4a':'#2f6a42',{n:7,r2:0});T.post(t,x,z,.4*s,'tree')};
T.bush=(t,x,z,s=1,c)=>t.b.blob(x,.45*s,z,.85*s,c||'#5a9a48',{rows:3,n:6,sy:.8,j:.12});
T.lamp=(t,x,z,f=0)=>{const b=t.b;b.push(x,z,f);b.cyl(0,0,0,.12,5.2,'#3a4246',{n:5});b.box(0,5.1,.8,.12,.12,1.7,'#3a4246');sync(t);(t.night?t.g:b).box(0,4.95,1.5,.4,.14,.7,t.night?'#fff0bd':'#f7efe0');b.pop();T.post(t,x,z,.2,'pole')};
T.hedge=(t,x,z,w,d)=>{t.b.box(x,0,z,w,1.15,d,'#4f8a45',{top:'#67a855',ao:.6});T.solid(t,x,z,w,d,'hedge')};
T.fence=(t,x,z,w,r=0,c='#fbf6ea')=>{const b=t.b;b.push(x,z,r);const n=Math.max(2,Math.round(w/.62));for(let i=0;i<n;i++)b.box((i-(n-1)/2)*(w/n),0,0,.4,1.15,.08,c,{ao:.75});b.box(0,.4,-.08,w,.12,.08,c);b.box(0,.85,-.08,w,.12,.08,c);T.solid(t,0,0,w,.3,'fence');b.pop()};
/* a car body: kind = hatch | sedan | pickup | van | van9 (the delivery van). Nose at +z. */
T.car=(b,kind,c,g)=>{const dk='#22262b',gl='#2b414e';c=K.C(c);
  const wheels=(l,w,r=.36)=>{for(const z of[l,-l])for(const s of[1,-1])b.log(s*w,r,z,r,.28,'#1b1b1d','#b9bec2',9)};
  const lights=(w,z,y)=>{for(const s of[1,-1]){(g||b).box(s*w,y,z,.42,.24,.08,'#fff3c9',{ao:1});(g||b).box(s*w,y,-z,.42,.22,.08,'#e0301c',{ao:1})}};
  if(kind==='hatch'){b.box(0,.32,0,1.86,.62,4,c,{tx:.96,tz:.97,ao:.62});b.box(0,.94,-.35,1.72,.66,2.5,gl,{tx:.82,tz:.66,ao:.8,top:c});b.box(0,.3,2,1.9,.26,.24,dk);b.box(0,.3,-2,1.9,.26,.24,dk);b.box(0,.7,.0,1.92,.1,3.7,K.mul(c,.72),{ao:1});lights(.62,2.01,.62)}
  if(kind==='sedan'){b.box(0,.32,0,1.8,.6,4.3,c,{tx:.95,tz:.97,ao:.62});b.box(0,.92,-.2,1.64,.6,2.2,gl,{tx:.82,tz:.62,top:c});b.box(0,.3,2.16,1.8,.24,.2,dk);b.box(0,.3,-2.16,1.8,.24,.2,dk);lights(.6,2.17,.6);wheels(1.35,.86)}
  if(kind==='pickup'){b.box(0,.45,0,1.9,.6,4.6,c,{tz:.98,ao:.62});b.box(0,1.05,.5,1.7,.72,1.5,gl,{tx:.84,tz:.7,top:c});b.box(0,1.05,-1.35,1.9,.3,1.8,c,{ao:1,top:'#3a332c'});lights(.66,2.31,.75);wheels(1.45,.9,.44)}
  if(kind==='van'){b.box(0,.4,0,1.95,1.7,4.6,c,{tx:.93,tz:.94,ao:.6});b.box(0,1.25,1.75,1.8,.6,1.1,gl,{tx:.95,tz:.95,ao:1});lights(.66,2.31,.75);wheels(1.5,.9,.4)}
  if(kind==='van9'){b.box(0,.42,-.35,2.1,2.05,4.7,c,{tx:.95,tz:.98,ao:.7});b.box(0,.42,2.35,2.06,1.05,1.0,c,{tx:.95,tz:.72,sz:-.1,ao:.7});b.box(0,1.45,2.05,1.96,.86,.7,gl,{tx:.92,tz:.3,sz:-.22,ao:.9,top:c});b.box(0,.62,-.2,2.16,.3,5,'#c8321c',{ao:1,tx:.99});b.box(0,.36,2.86,2.1,.3,.2,dk);b.box(0,.36,-2.72,2.1,.3,.2,dk);for(const s of[1,-1]){b.box(s*1.22,1.35,1.95,.3,.4,.16,dk);b.box(s*1.04,1.4,1.45,.06,.6,.8,gl,{ao:1})}lights(.72,2.84,.72)}
  return b};
T.boat=(t,x,z,r,c='#fbf6ea',cab='#1f7f86')=>{const b=t.b;b.push(x,z,r);b.box(0,-.25,0,1.6,1,5.4,c,{tx:1.35,tz:1.1,top:'#d9c49a'});b.box(0,.75,-.4,1.5,1.4,1.6,cab,{tx:.85,tz:.8,top:'#fff'});b.cyl(0,2.1,-.4,.05,2.4,'#8a7458',{n:4});b.pop()};
T.gator=(b,c='#4f7a3c')=>{b.box(0,.12,0,.9,.42,2.4,c,{tx:.7,top:K.mul(c,1.25)});b.box(0,.12,1.7,.55,.24,1.2,c,{tx:.8,tz:.95});b.box(0,.16,-1.9,.5,.3,1.7,c,{tx:.5,tz:.8,sz:-.2});for(const s of[1,-1]){b.box(s*.2,.4,1.25,.2,.2,.2,c);b.box(s*.2,.5,1.36,.1,.1,.04,'#ffe36b',{ao:1});for(const z of[.7,-.8])b.box(s*.56,0,z,.34,.2,.4,c)}for(let i=0;i<6;i++)b.cyl(0,.5,.8-i*.42,.13,.2,K.mul(c,.8),{n:4,r2:0});return b};
T.flamingo=(b,c='#f06a93')=>{b.cyl(0,0,0,.03,.8,'#8d8375',{n:4});b.blob(0,.95,0,.3,c,{rows:3,n:6,sy:.75});b.box(0,.9,-.34,.14,.2,.3,c,{ao:1});b.cyl(0,1.05,.2,.07,.6,c,{n:5,sz:.1});b.blob(0,1.72,.34,.12,c,{rows:3,n:5});b.box(0,1.66,.48,.07,.08,.18,'#2b2b2b',{ao:1});return b};
T.can=(b,c='#5d7a6a')=>{b.cyl(0,0,0,.36,.95,c,{n:8,r2:.42});b.cyl(0,.95,0,.46,.12,K.mul(c,1.25),{n:8});return b};
T.cone=(b)=>{b.box(0,0,0,.6,.06,.6,'#2b2b2b');b.cyl(0,.06,0,.24,.75,'#f07a1a',{n:7,r2:.06});b.cyl(0,.32,0,.185,.16,'#fff',{n:7,r2:.14,ao:1});return b};
T.mailbox=(b,c='#c8321c')=>{b.box(0,0,0,.12,1,.12,'#8a7458');b.box(0,1,0,.36,.36,.62,c,{top:K.mul(c,1.2)});b.box(.2,1.2,.1,.05,.3,.08,'#ffc23a',{ao:1});return b};
/* a round little person, 1.7 tall */
T.person=(b,sh,sk,hr,o={})=>{for(const s of[1,-1])b.box(s*.15,0,0,.2,.6,.24,o.pants||'#33475c');b.box(0,.6,0,.62,.62,.38,sh,{tx:.85});b.blob(0,1.45,0,.27,sk,{rows:4,n:7});b.blob(0,1.56,-.06,.28,hr,{rows:3,n:6,sy:.75});for(const s of[1,-1])b.box(s*.39,o.up?1.05:.66,0,.15,.55,.18,sk);return b};
T.box=(b)=>{b.box(0,0,0,1,.16,1,'#f4ead6',{ao:.85,top:'#fff7e6'});return b};
/* signs: every business is made up */
T.art=()=>{const w=K.words,A={};A.name=w('Slice House','#1e1612','#fff7e6',{w:512,h:70,size:62,font:'700 $px "Courier Prime","American Typewriter",monospace'});A.box=K.art(128,128,(x,W)=>{x.fillStyle='#fff7e6';x.fillRect(0,0,W,W);x.strokeStyle='#c8321c';x.lineWidth=5;x.strokeRect(6,6,W-12,W-12)});A.logo=K.art(256,237,()=>{});A.top=w('Slice House','#c8321c','#fff',{w:256,h:52,size:46,font:'700 $px "Courier Prime","American Typewriter",monospace'});
  A.shops=[['Bait & Regret','#1f7f86','#ffe9b8'],['Sunburn Surf','#f2a63b','#5a1d0c'],['Gulf Wash','#fbf6ea','#1f6f9a'],['Pelican Pawn','#5b3a86','#ffd35c'],['Donut Disturb','#ef7fa4','#5a1d2c'],['Second Wind Bikes','#2f6b45','#ffe9b8'],['Shrimp & Co','#d8512f','#fff1d6'],['Tan Lines','#ffd35c','#8a1e0e'],['Reel Estate','#24506e','#fff'],['Hush Puppy Vet','#7fb7a6','#1e3a30']].map(a=>w(a[0],a[1],a[2],{w:256,h:60}));
  A.motel=w('SEA YA MOTEL','#1f7f86','#ffe9b8',{w:256,h:60});A.gas=w('GAS-ish','#ffc23a','#8a1e0e',{w:192,h:60});A.bay=w('Bait  Ice  Advice','#24506e','#fff1d6',{w:256,h:52});
  const im=new Image();im.onload=()=>{const x=K.sheet.getContext('2d');x.fillStyle='#fff7e6';x.beginPath();x.ellipse(A.logo.x+128,A.logo.y+118,127,117,0,0,7);x.fill();x.drawImage(im,A.logo.x+9,A.logo.y+8,A.logo.w-18,A.logo.h-16);x.drawImage(im,A.box.x+26,A.box.y+28,76,71);K.tex.needsUpdate=true};im.src='logo-red.png';return A};
})();
