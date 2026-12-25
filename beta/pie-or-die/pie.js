/* Pie or Die: arcade delivery car. Quick clean turns, and the pizza slides around its box the whole way. */
window.K.boot(function(){
const K=window.K,T=K.town,$=K.$,clamp=K.clamp,lerp=K.lerp,wrap=K.wrap,TAU=Math.PI*2;
K.sounds=['bell','cash','crash','crowd','doorbell','horn','screech','splat','boxclose','whoosh','gameover','highscore','coin','shopbell','clank'];K.song='rush';
// small delivery hatchback. Name recordings from snd/ here to replace the built-in sounds: idle, low, high, skid, start
K.car={pitch:1.12,idle:900,red:5400,gears:[8,15,22.5,33],vol:.55,files:{}};
const R=K.view();if(!R){$('#load').textContent='This browser can\'t show 3D graphics. Try another one.';return}
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.5,620);
/* ================= TOWN ================= */
const P=66,NX=6,NZ=5,HALF=6.5,IN=23.3,A=T.art(),rnd=K.rng(850),boxes=[],circs=[],spots=[],slow=[];
const HOUSE=66*0+0,LAY=['HCHPH','CMHCG','HCSHC','HPCHM'];let SHOP=null;const signs=new K.Signs(),knock={can:[],cone:[],flamingo:[],mailbox:[]};
const NAMES=['Big Dale','Aunt Bev','Captain Ron-ish','Tammy Jo','Mr. Whiskers','Coach Kyle','Peg','Lil Hank','Doris','The Hendersons','Skeeter','Nana Lou','DJ Mullet','Gus','Marcy','Two-Shirt Tim','Earl','The Book Club'];
let nameI=0,shopI=0;
const G=new K.Bld(); // ground, flat colour, layered a few cm apart
{const W=(NX-1)*P,D=(NZ-1)*P;G.flat(W/2,-150,900,300,-.06,'#6a9a4c');G.flat(W/2,D/2-20,900,D+80,-.05,'#8dbb58');G.flat(W/2,D+22,900,34,-.03,'#f0dba6');G.flat(W/2,D+41,900,8,-.045,'#d9c08a');
 const road='#5b5d66',walk='#d9d0c0',line='#f7e3a0';
 for(let i=0;i<NX;i++)G.flat(i*P,D/2,HALF*2,D+HALF*2,0,road);for(let j=0;j<NZ;j++)for(let i=0;i<NX-1;i++)G.flat(i*P+P/2,j*P,P-HALF*2,HALF*2,0,road);
 for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){for(let k=-2;k<=2;k++){if(i<NX-1)G.flat(i*P+HALF+1.6,j*P+k*2.4,2.2,1.1,.02,'#f7f1e4');if(i>0)G.flat(i*P-HALF-1.6,j*P+k*2.4,2.2,1.1,.02,'#f7f1e4');if(j<NZ-1)G.flat(i*P+k*2.4,j*P+HALF+1.6,1.1,2.2,.02,'#f7f1e4');if(j>0)G.flat(i*P+k*2.4,j*P-HALF-1.6,1.1,2.2,.02,'#f7f1e4')}
  for(let k=0;k<7;k++){const s=HALF+7+k*6.6;if(i<NX-1)G.flat(i*P+s,j*P,3,.22,.02,line);if(j<NZ-1&&i!==2)G.flat(i*P,j*P+s,.22,3,.02,line)}}
 G.flat(W/2,D+HALF+1.6,W+HALF*2+6.4,3.2,.05,'#c9a97a');for(let x=0;x<W;x+=2.2)G.flat(x,D+HALF+1.6,.12,3.2,.07,'#a98a63')}
const metas=[];
function drop(t,x,z,nx,nz,door,kind){const[X,Z]=t.b.at(x,z),[dx,dz]=t.b.at(door[0],door[1]);const c=t.b.m[0],s=t.b.m[1];spots.push({x:X,z:Z,dx,dz,dy:door[2]||0,face:Math.atan2(nx*c+nz*s,-nx*s+nz*c),kind,name:kind==='shop'?null:NAMES[nameI++%NAMES.length]})}
function knockAt(t,k,x,z){const[X,Z]=t.b.at(x,z);knock[k].push({x:X,z:Z})}
for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const kind=LAY[j][i],cx=i*P+P/2,cz=j*P+P/2,t=T.make(false,j*31+i*7+3);t.s=signs;const b=t.b;b.push(cx,cz);
  const base={H:'#94c25e',C:'#7c7d84',P:'#7fb857',M:'#cfc3ab',G:'#7c7d84',S:'#7c7d84'}[kind];
  b.box(0,-.1,0,(IN+3.2)*2,.2,(IN+3.2)*2,'#d9d0c0',{ao:.75,tx:.995,tz:.995});b.flat(0,0,IN*2,IN*2,.13,base);
  for(const[x,z,f]of[[-25,-12,Math.PI*1.5],[25,12,Math.PI/2],[12,25,0],[-12,-25,Math.PI]])T.lamp(t,x,z,f);
  if(kind==='H'){for(const s of[0,1]){b.push(0,0,s*Math.PI);for(let k=-1;k<=1;k++){const x=k*15.5;b.push(x,12.5);const h=T.house(t,{stilt:t.rnd()<.35,w:9.6+t.rnd()});b.flat(0,8.6,2,5,.16,'#d9cbb0');drop(t,0,16.8,0,1,[0,6.6,.1],'home');b.pop();
        T.bush(t,x-4.6,18.4,.9);T.bush(t,x+4.6,18.4,.8,k?null:'#d96a9a');knockAt(t,'mailbox',x+2.2,22.4);if(t.rnd()<.6)knockAt(t,'can',x-3,22.2);if(t.rnd()<.45){knockAt(t,'flamingo',x+3.2,20.4);knockAt(t,'flamingo',x+4.1,21)}}
      T.palm(t,-7.8,21.5,.9);if(t.rnd()<.7)T.oak(t,7.8,2.5,.85);T.hedge(t,-22.6,12,1,12);b.pop()}
    b.flat(0,0,IN*2,4.4,.15,'#d8c08e')}
  else if(kind==='C'||kind==='S'){const S=kind==='S';for(const s of[0,1]){b.push(0,0,s*Math.PI);if(S&&!s){b.push(0,11);const h=T.sliceHouse(t,A);SHOP={x:cx,z:cz+IN+3.2+2.9,dx:cx,dz:cz+18.5,name:'Slice House'};b.pop();for(const x of[-17,17]){T.palm(t,x,19);T.palm(t,x+(x>0?3:-3),13,.8);b.flat(x,14,9,14,.16,'#94c25e')}}
      else for(let k=-1;k<=1;k++){b.push(k*15,14);T.shop(t,{w:12.6,top:shopI%A.shops.length,sign:A.shops[shopI%A.shops.length],awn:['#1f7f86','#c8321c','#e08a17','#5b3a86','#2f6b45'][shopI%5],h:5+((shopI*7)%3)*.7});shopI++;drop(t,0,15.3,0,1,[0,6.4,.1],'shop');b.pop();if(t.rnd()<.7)knockAt(t,'can',k*15+6.9,21)}b.pop()}
    b.flat(0,0,IN*2,15,.15,'#686a72');for(let k=0;k<8;k++)b.flat(-14+k*4,5,.16,4.6,.17,'#f7f1e4');for(const k of[1,3,6]){b.push(-12+k*4,5);T.car(b,k===3?'pickup':'sedan',['#2f6fb0','#e7e2d6','#e0a91f','#6d8f5a'][(k+i)%4]);T.solid(t,0,0,1.9,4.4);b.pop()}for(const x of[-9,3])knockAt(t,'cone',x,-3)}
  else if(kind==='P'){b.flat(0,0,3,IN*2,.15,'#e0cfa6');b.flat(0,0,IN*2,3,.15,'#e0cfa6');b.disc(11,-11,8.6,.16,'#e9d7ad',18);b.disc(11,-11,7.6,.18,'#4fb0bd',18);{const[x,z]=b.at(11,-11);slow.push({x,z,r:7.4})}b.push(12,-12,2.2);b.y+=.05;T.gator(b);T.post(t,0,0,.9);b.pop();
    for(const[x,z,s]of[[-13,-13,1.2],[-15,10,1],[13,14,1.15],[-7,16,.9]])T.oak(t,x,z,s);for(const[x,z]of[[-20,-20],[20,2],[20,20],[-20,1]])T.palm(t,x,z);b.push(-9,1.5);b.cyl(0,0,0,3.2,.4,'#e9dcc0',{n:8});for(let k=0;k<8;k++)b.cyl(Math.cos(k*.785)*2.8,.4,Math.sin(k*.785)*2.8,.12,2.5,'#fff7e6',{n:4});b.cyl(0,2.9,0,3.7,1.7,'#c8321c',{n:8,r2:0});T.post(t,0,0,3.2);b.pop();for(let k=0;k<4;k++)knockAt(t,'flamingo',5+k*1.2,6+(k%2))}
  else if(kind==='M'){for(const s of[0,1]){b.push(0,-14+s*4,0);if(!s){sync(t);b.box(0,0,0,42,6.4,8,'#bfe0da');b.box(0,3.1,4.6,42,.2,2.2,'#fbf6ea',{bot:1});b.box(0,6.4,.6,43,.35,10.4,'#ef7fa4',{ao:1});for(let k=0;k<9;k++)for(const y of[0,3.3]){const x=-18.6+k*4.65;b.box(x-.8,y,4.05,1.1,2.2,.12,['#ef7fa4','#1f7f86','#ffc23a'][k%3]);b.box(x+.8,y+.9,4.05,1.3,1.1,.12,'#34505f')}for(let k=0;k<10;k++)b.box(-20.5+k*4.55,0,5.5,.16,6.4,.16,'#fff7e6');T.solid(t,0,.4,42,8.8)}b.pop()}
    b.disc(0,5,8,.16,'#fff7e6',20);b.disc(0,5,6.6,.2,'#45b7cf',20);{const[x,z]=b.at(0,5);slow.push({x,z,r:6.4})}b.push(17,19);b.box(0,0,0,.6,8,.6,'#fff7e6');b.box(-1.6,6.6,0,6.4,2.2,.5,'#ffc23a',{ao:1});signs.add(b,A.motel,-1.6,7.7,.3,6,1.5);signs.add(b,A.motel,-1.6,7.7,-.3,6,1.5,Math.PI);T.post(t,0,0,.5);b.pop();for(const[x,z]of[[-12,14],[12,12],[-19,4],[19,-2]])T.palm(t,x,z);drop(t,0,29.4,0,1,[0,15,.1],'home')}
  else if(kind==='G'){b.push(0,-14);T.shop(t,{w:20,d:9,top:-1,sign:A.gas,awn:'#ffc23a',c:'#fbf6ea'});b.pop();b.box(0,4.6,6,22,.9,11,'#ffc23a',{ao:1,top:'#fff7e6',bot:1});for(const x of[-8,8])for(const z of[2.5,9.5]){b.box(x,0,z,.5,4.6,.5,'#fff7e6');T.solid(t,x,z,.6,.6)}for(const x of[-4,4]){b.box(x,0,6,1.1,1.9,.8,'#c8321c');T.solid(t,x,6,1.4,1.2);b.box(x,1,6.42,.7,.5,.06,'#1e1612')}signs.add(b,A.gas,0,5.05,11.55,8,.85);for(const[x,z]of[[-20,18],[20,18]])T.palm(t,x,z);drop(t,0,29.4,0,1,[0,-8.4,.1],'shop');for(const x of[-14,14])knockAt(t,'cone',x,14)}
  b.pop();finish(t)}
function sync(t){t.g.m=t.b.m;t.g.y=t.b.y}
function finish(t){boxes.push(...t.boxes);circs.push(...t.circs);const m=t.b.mesh();scene.add(m);metas.push(m)}
/* edges of the world: pine woods, beach, bay, pier, median palms */
{const t=T.make(false,77),W=(NX-1)*P,D=(NZ-1)*P,b=t.b;t.s=signs;for(let x=-14;x<=W+14;x+=5.4)T.pine(t,x+t.rnd()*2,-12-t.rnd()*5,1.05);for(let z=-6;z<D+18;z+=5.8){T.pine(t,-13-t.rnd()*5,z+t.rnd()*2);T.pine(t,W+13+t.rnd()*5,z+t.rnd()*2)}
 for(let z=0;z<4;z++)for(let k=0;k<3;k++){const x=2*P,Z=z*P+20+k*13;b.box(x,0,Z,1.5,.3,8,'#d9d0c0');b.box(x,.3,Z,1.2,.05,7.6,'#7fb857');T.palm(t,x,Z,.95);T.bush(t,x,Z+2.8,.55,'#d96a9a');T.solid(t,x,Z,1.3,7.6,'median')}
 for(let k=0;k<12;k++){const x=14+k*28+t.rnd()*8;T.palm(t,x,D+15+t.rnd()*4)}
 for(const[x,z,c]of[[40,D+22,'#c8321c'],[95,D+24,'#1f7f86'],[210,D+22,'#ffc23a'],[262,D+25,'#ef7fa4'],[305,D+21,'#2f6fb0']]){b.push(x,z);b.cyl(0,0,0,.07,2.6,'#fff',{n:5,sx:.4});b.cyl(.4,2.3,0,2,.8,c,{n:8,r2:.1});b.box(1.6,.2,.6,.9,.12,2.4,'#fff7e6');T.post(t,0,0,.3);b.pop()}
 b.push(P*2.5,D+34);b.box(0,.6,20,7,.35,60,'#a98a63',{top:'#c7a678'});for(let k=0;k<9;k++)for(const s of[1,-1]){b.box(s*3.3,-1.6,-8+k*7,.4,3.6,.4,'#7a5f42')}b.push(0,40);T.shop(t,{w:9,d:8,h:4.2,top:0,sign:A.bay,c:'#a9cfe0',awn:'#24506e'});b.pop();b.pop();T.solid(t,P*2.5,D+34+18,7.4,60);
 T.boat(t,60,D+62,1.1);T.boat(t,120,D+75,-.6,'#fbf6ea','#c8321c');T.boat(t,245,D+66,2.2,'#e7e2d6','#ffc23a');T.boat(t,300,D+85,.4);
 finish(t);const bd=[[W/2,-16,W+60,10],[-16,D/2,10,D+80],[W+16,D/2,10,D+80]];for(const[x,z,w,d]of bd)boxes.push({x,z,hw:w/2,hd:d/2,tag:'woods'})}
const ground=G.mesh({cast:false});scene.add(ground,signs.mesh());
const WORLD={w:(NX-1)*P,d:(NZ-1)*P},SHORE=WORLD.d+43;
const water=new THREE.Mesh(new THREE.PlaneGeometry(1100,330),new THREE.MeshLambertMaterial({color:'#2f9fb5'}));water.rotation.x=-Math.PI/2;water.position.set(WORLD.w/2,-.35,SHORE+162);scene.add(water);
const glint=new THREE.InstancedMesh(new THREE.PlaneGeometry(3.4,.35).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#bfeef0'}),60);{const m=new THREE.Matrix4();for(let i=0;i<60;i++){m.makeTranslation(-40+rnd()*420,-.3,SHORE+4+rnd()*90);glint.setMatrixAt(i,m)}scene.add(glint)}
/* collision grid */
const CELL=11,grid=new Map(),key=(x,z)=>(Math.floor(x/CELL)+50)*1000+Math.floor(z/CELL)+50;
function put(o,x0,x1,z0,z1){for(let x=Math.floor(x0/CELL);x<=Math.floor(x1/CELL);x++)for(let z=Math.floor(z0/CELL);z<=Math.floor(z1/CELL);z++){const k=(x+50)*1000+z+50;(grid.get(k)||grid.set(k,[]).get(k)).push(o)}}
boxes.forEach(o=>put(o,o.x-o.hw-1.3,o.x+o.hw+1.3,o.z-o.hd-1.3,o.z+o.hd+1.3));circs.forEach(o=>put(o,o.x-o.r-1.3,o.x+o.r+1.3,o.z-o.r-1.3,o.z+o.r+1.3));
/* ================= LIGHT + SKY: four times of day, one per load ================= */
const hemi=new THREE.HemisphereLight('#dff2ff','#b89a70',1.7),sun=new THREE.DirectionalLight('#fff0d0',2.5);sun.position.set(WORLD.w/2-150,210,WORLD.d/2+120);sun.target.position.set(WORLD.w/2,0,WORLD.d/2+10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-215,right:215,top:190,bottom:-190,near:20,far:520});sun.shadow.bias=-.0012;sun.shadow.normalBias=.5;scene.add(hemi,sun,sun.target);scene.fog=new THREE.Fog('#bfe6ee',90,330);
const TOD=[['#3d9fdc','#c5ebf0','#fff0d0',2.5,2.1],['#4a93cf','#ffe0a8','#ffd9a0',2.5,1.9],['#6a6fc0','#ffb27d','#ffb27a',2.3,1.75],['#3b3f86','#e98a8e','#ff9d86',1.7,1.6]].map(a=>[new THREE.Color(a[0]),new THREE.Color(a[1]),new THREE.Color(a[2]),a[3],a[4]]);
const skyG=new THREE.SphereGeometry(560,20,10),sky=new THREE.Mesh(skyG,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));skyG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(skyG.attributes.position.count*3),3));sky.renderOrder=-1;scene.add(sky);
const clouds=(()=>{const b=new K.Bld();for(let i=0;i<11;i++){const a=i*.62,d=430;for(let k=0;k<4;k++)b.blob(Math.cos(a)*d+k*17-26,88+(i%4)*17+(k%2)*5,Math.sin(a)*d+k*7,15+((k*5+i)%4)*3,'#ffffff',{rows:3,n:7,sy:.5})}const m=new THREE.Mesh(b.geo(),new THREE.MeshBasicMaterial({color:'#fff7ee',fog:false,transparent:true,opacity:.75}));scene.add(m);return m})();
let todV=-1;function tod(v){v=clamp(v,0,3);if(Math.abs(v-todV)<.004)return;todV=v;const i=Math.min(2,Math.floor(v)),f=v-i,a=TOD[i],b=TOD[i+1],top=a[0].clone().lerp(b[0],f),hor=a[1].clone().lerp(b[1],f);sun.color.copy(a[2]).lerp(b[2],f);sun.intensity=lerp(a[3],b[3],f);hemi.intensity=lerp(a[4],b[4],f);scene.fog.color.copy(hor);const p=skyG.attributes.position,c=skyG.attributes.color,q=new THREE.Color();for(let k=0;k<p.count;k++){q.copy(hor).lerp(top,Math.pow(clamp(p.getY(k)/330,0,1),.6));c.setXYZ(k,q.r,q.g,q.b)}c.needsUpdate=true}
tod(0);
/* ================= THE CAR ================= */
const carG=new THREE.Group(),body=new THREE.Group();carG.add(body);scene.add(carG);
{const b=new K.Bld(),g=new K.Bld(),s=new K.Signs();T.car(b,'hatch','#ffc23a',g);b.box(0,.36,0,1.9,.12,4.02,'#c8321c',{ao:1});b.box(0,1.6,-.4,.9,.1,1.1,'#1e1612');b.box(0,1.7,-.4,1.9,.62,.5,'#c8321c',{ao:1,tx:.92});s.add(b,A.top,0,2.01,-.13,1.75,.4);s.add(b,A.top,0,2.01,-.67,1.75,.4,Math.PI);s.add(b,A.logo,.945,.72,.25,.72,.66,Math.PI/2);s.add(b,A.logo,-.945,.72,.25,.72,.66,-Math.PI/2);body.add(b.mesh({live:1}),g.mesh({basic:1,live:1}),s.mesh())}
const wheels=[];{const b=new K.Bld();b.log(0,0,0,.4,.32,'#1b1b1d','#f3ead6',10);b.box(0,-.3,0,.34,.6,.09,'#8d8375',{ao:1});const g=b.geo();for(const z of[1.28,-1.28])for(const s of[1,-1]){const p=new THREE.Group(),m=new THREE.Mesh(g,K.lam);p.position.set(s*.9,.4,z);p.add(m);carG.add(p);wheels.push([p,m,z>0])}}
const blobTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,8,32,32,31);g.addColorStop(0,'rgba(28,24,30,.62)');g.addColorStop(.7,'rgba(28,24,30,.4)');g.addColorStop(1,'rgba(28,24,30,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const shMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),shG=new THREE.PlaneGeometry(2.9,5.2).rotateX(-Math.PI/2);const shade=()=>{const m=new THREE.Mesh(shG,shMat);m.renderOrder=1;return m};{const s=shade();s.position.set(.25,.07,-.2);carG.add(s)}
/* tyre marks: a ring buffer of dark strips */
const SK=220,skG=new THREE.BufferGeometry(),skP=new Float32Array(SK*18);skG.setAttribute('position',new THREE.BufferAttribute(skP,3));const skM=new THREE.Mesh(skG,new THREE.MeshBasicMaterial({color:'#2c2b33',transparent:true,opacity:.42,depthWrite:false}));skM.frustumCulled=false;scene.add(skM);let skI=0;
function mark(ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*.13,nz=dx/l*.13,y=.06;skP.set([ax-nx,y,az-nz,ax+nx,y,az+nz,bx+nx,y,bz+nz,ax-nx,y,az-nz,bx+nx,y,bz+nz,bx-nx,y,bz-nz],skI*18);skI=(skI+1)%SK;skG.attributes.position.needsUpdate=true}
/* ================= THINGS THAT MOVE ================= */
const fx=K.puffs(scene,150),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V1=new THREE.Vector3(),V2=new THREE.Vector3();
const KN=[];for(const k in knock){const b=new K.Bld();({can:()=>T.can(b),cone:()=>T.cone(b),flamingo:()=>T.flamingo(b),mailbox:()=>T.mailbox(b)})[k]();const l=knock[k],m=new THREE.InstancedMesh(b.geo(),K.lam,l.length);m.frustumCulled=false;scene.add(m);l.forEach((o,i)=>KN.push(Object.assign(o,{k,m,i,y:0,r:o.x*3%6,ax:0,az:0,on:true,vx:0,vy:0,vz:0,hx:o.x,hz:o.z})))}
function setKn(o){E.set(o.ax,o.r,o.az);Q.setFromEuler(E);M4.compose(V1.set(o.x,o.y+.12,o.z),Q,V2.set(1,1,1));o.m.setMatrixAt(o.i,M4);o.m.instanceMatrix.needsUpdate=true}
const TG=[['sedan','#2f6fb0'],['sedan','#e7e2d6'],['pickup','#c8512f'],['van','#7fb7a6'],['pickup','#5d7a3f'],['sedan','#8a4fa0']].map(([k,c])=>{const b=new K.Bld();T.car(b,k,c);return b.geo()});
const traf=[];for(let i=0;i<14;i++){const g=new THREE.Group(),m=new THREE.Mesh(TG[i%6],K.lam);g.add(m);const s=shade();s.position.y=.07;g.add(s);scene.add(g);traf.push({g,m,i})}
const mkP=(sh,sk,hr,up)=>{const b=new K.Bld();T.person(b,sh,sk,hr,{up});const m=new THREE.Mesh(b.geo(),K.lam);m.visible=false;scene.add(m);return m};
const folks=[['#1f7f86','#e8b88c','#3a2a20'],['#ef7fa4','#8a5a3c','#1a1a1f'],['#ffc23a','#f0c8a0','#b9bec2'],['#5b3a86','#c68e5e','#6a4a2c']].map(a=>[mkP(...a,true),mkP(...a,true)]);let who=0;
const boxM=(()=>{const b=new K.Bld(),s=new K.Signs();T.box(b);s.add(b,A.box,0,.17,0,1,1,0,true);const g=new THREE.Group();g.add(b.mesh({live:1}),s.mesh());g.visible=false;scene.add(g);return g})();
/* target: ring on the road, light column and a bouncing slice */
const mk=new THREE.Group(),ringM=new THREE.MeshBasicMaterial({color:'#ffc23a',transparent:true,opacity:.92,depthWrite:false}),ring=new THREE.Mesh(new THREE.RingGeometry(5.1,6.3,36).rotateX(-Math.PI/2),ringM);ring.position.y=.1;const beamM=new THREE.MeshBasicMaterial({color:'#ffd968',transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false}),beam=new THREE.Mesh(new THREE.CylinderGeometry(5.6,5.9,30,24,1,true),beamM);beam.position.y=15;
const slice=(()=>{const b=new K.Bld(),n=4;for(const[y,h,c,k]of[[0,.5,'#d99a4a',1],[.5,.22,'#ffc94f',.93]]){const p=(a,Y)=>[Math.sin(a)*3.2*k,Y,-1.8+Math.cos(a)*3.2*k];for(let i=0;i<n;i++){const a=(i/n-.5)*.92,e=((i+1)/n-.5)*.92,C=K.C(c),o=[0,y+h,-1.8],u=[0,y,-1.8];b.tri(o,p(a,y+h),p(e,y+h),C);b.tri(u,p(e,y),p(a,y),K.mul(c,.7));b.quad(p(a,y),p(e,y),p(e,y+h),p(a,y+h),K.mul(c,.8))}const L=p(-.46,y),Rr=p(.46,y);b.quad([0,y,-1.8],L,p(-.46,y+h),[0,y+h,-1.8],K.mul(c,.85));b.quad(Rr,[0,y,-1.8],[0,y+h,-1.8],p(.46,y+h),K.mul(c,.85))}for(let i=0;i<4;i++){const a=(i/4-.38)*.92;b.blob(Math.sin(a)*3.2,.4,-1.8+Math.cos(a)*3.2,.52,'#c98238',{rows:3,n:6})}for(const[x,z]of[[-.45,.6],[.5,.35],[0,-.5]])b.cyl(x,.7,z,.36,.12,'#c8321c',{n:8});const g=b.geo();g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,emissive:'#7a4a10',emissiveIntensity:.6}));m.position.y=6;return m})();
mk.add(ring,beam,slice);mk.visible=false;scene.add(mk);
const chev=(()=>{const s=new THREE.Shape();s.moveTo(-1.5,-1);s.lineTo(0,.5);s.lineTo(1.5,-1);s.lineTo(1.5,.2);s.lineTo(0,1.7);s.lineTo(-1.5,.2);const g=new THREE.ShapeGeometry(s).rotateX(-Math.PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:'#ffd23f',transparent:true,opacity:.85,depthWrite:false}),18);m.frustumCulled=false;m.count=0;scene.add(m);return m})();
/* ================= ROUTE along the streets ================= */
const nid=(i,j)=>j*NX+i;function onRoad(x,z){let b=null;for(let i=0;i<NX;i++){const d=Math.abs(x-i*P),zz=clamp(z,0,WORLD.d);const D=d+Math.abs(z-zz);if(!b||D<b.d)b={d:D,x:i*P,z:zz,a:nid(i,clamp(Math.floor(zz/P),0,NZ-2)),b:nid(i,clamp(Math.floor(zz/P),0,NZ-2)+1)}}for(let j=0;j<NZ;j++){const d=Math.abs(z-j*P),xx=clamp(x,0,WORLD.w),D=d+Math.abs(x-xx);if(D<b.d)b={d:D,x:xx,z:j*P,a:nid(clamp(Math.floor(xx/P),0,NX-2),j),b:nid(clamp(Math.floor(xx/P),0,NX-2)+1,j)}}return b}
const nx=n=>(n%NX)*P,nz=n=>Math.floor(n/NX)*P;
function route(x,z,h,tx,tz){const s=onRoad(x,z),e=onRoad(tx,tz),out=[[s.x,s.z]];const same=s.a===e.a&&s.b===e.b;if(!same){const N=NX*NZ,D=Array(N).fill(1e9),pv=Array(N).fill(-1),dn=[];for(const n of[s.a,s.b]){const dx=nx(n)-x,dz=nz(n)-z,l=Math.hypot(dx,dz);D[n]=Math.abs(nx(n)-s.x)+Math.abs(nz(n)-s.z)+(l>8&&(dx*Math.sin(h)+dz*Math.cos(h))/l<-.3?34:0)}
    for(;;){let u=-1;for(let i=0;i<N;i++)if(!dn[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0)break;dn[u]=1;const i=u%NX,j=Math.floor(u/NX);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>=NX||J>=NZ)continue;const v=nid(I,J);if(D[u]+P<D[v]){D[v]=D[u]+P;pv[v]=u}}}
    const c=n=>D[n]+Math.abs(nx(n)-e.x)+Math.abs(nz(n)-e.z);let k=c(e.a)<c(e.b)?e.a:e.b;const r=[];while(k>=0){r.push([nx(k),nz(k)]);k=pv[k]}out.push(...r.reverse())}
  out.push([e.x,e.z]);
  // the boulevard has palms down the middle: keep the arrows in the right-hand lane
  for(let i=1;i<out.length;i++){const a=out[i-1],b=out[i],dz=b[1]-a[1];if(Math.abs(b[0]-2*P)<4&&Math.abs(a[0]-2*P)<4&&Math.abs(dz)>1){const X=2*P+(dz<0?3.8:-3.8);a[0]=X;b[0]=X}}
  out.push([tx,tz]);let L=0;for(let i=1;i<out.length;i++)L+=Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]);out.len=L;return out}
/* ================= RULES ================= */
const PIES=[['Pepperoni',0,['pep']],['Sausage and onion',0,['sau','oni']],['Ham and pineapple',0,['ham','pin']],['Oil and Garlic mushroom',1,['mus']],['Cheese',0,[]],['Bacon jalapeno',0,['bac','jal']],['Black olive and pepper',0,['oli','gre']]];
const c={x:0,z:0,h:0,vx:0,vz:0,v:0,yaw:0,st:0,drift:0,dt:0,px:0,pz:0,ph:0,roll:0,pitch:0,spin:0},pie={x:0,y:0,vx:0,vy:0,r:0,cond:100,edge:0};
let S=null,state='title',time=0,pathT=0,path=null,camH=0,camX=0,camZ=0,shake=0,fly=null,cheer=null,todT=0,stuck=0,inv=0,lastAx=0,lastAy=0,wet=0;
const TURN={a:0,t:0,q:0,bad:false,dr:false};
function reset(){Object.assign(c,{x:SHOP.x-9,z:SHOP.z+.6,h:Math.PI/2,vx:0,vz:0,v:0,yaw:0,st:0,drift:0,dt:0,roll:0,pitch:0});c.px=c.x;c.pz=c.z;c.ph=c.h;camH=c.h;camX=c.x-10;camZ=c.z;S={cash:0,time:50,load:0,left:0,made:0,dead:0,slices:0,perfect:0,clean:0,combo:0,best:0,run:0,tgt:null,kind:'shop',last:[]};
  for(const o of KN){Object.assign(o,{x:o.hx,z:o.hz,y:0,ax:0,az:0,on:true,vx:0,vy:0,vz:0});setKn(o)}
  traf.forEach((t,i)=>{const hor=i%2,row=(i*3+1)%NZ,cl=(i*2+1)%NX;Object.assign(t,{hor,dir:i%4<2?1:-1,line:hor?row:cl,s:(20+i*47)%(hor?WORLD.w:WORLD.d),v:7+i%3,kx:0,kz:0,kt:0,spin:0});const p=lane(t);t.x=p[0];t.z=p[1];t.h=p[2];t.on=i<8;t.g.visible=t.on;if(Math.hypot(t.x-c.x,t.z-c.z)<26){t.s=(t.s+70)%(hor?WORLD.w:WORLD.d);[t.x,t.z]=lane(t)}});
  skP.fill(0);skG.attributes.position.needsUpdate=true;fx.clear();fly=cheer=null;boxM.visible=false;shake=inv=stuck=0;TURN.a=0;todT=0;load(true)}
const lane=t=>t.hor?[t.s,t.line*P+t.dir*3.2,t.dir>0?Math.PI/2:-Math.PI/2]:[t.line*P-t.dir*3.2,t.s,t.dir>0?0:Math.PI];
function load(first){S.load++;S.left=3;if(!first){S.time+=3;K.play('shopbell',.6);K.play('boxclose',.6,.9);pop('Loaded up','g','Three hot pies in the car')}for(const t of traf)if(t.i<6+S.load*2&&!t.on){t.on=true;t.g.visible=true}newOrder()}
function newOrder(){let list=spots.filter(s=>!S.last.includes(s)),want=[70,115,160,200][Math.min(3,Math.floor((S.made+1)/2.5))];let best=null,bs=1e9;for(let i=0;i<14;i++){const s=list[Math.floor(Math.random()*list.length)],d=Math.abs(s.x-c.x)+Math.abs(s.z-c.z),q=Math.abs(d-want)+Math.random()*20;if(d>38&&q<bs){bs=q;best=s}}
  S.last.push(best);if(S.last.length>7)S.last.shift();S.tgt=best;S.kind='drop';S.pie=PIES[Math.floor(Math.random()*PIES.length)];Object.assign(pie,{x:0,y:0,vx:0,vy:0,r:0,cond:100,edge:0});path=route(c.x,c.z,c.h,best.x,best.z);S.par=path.len/12.5+4;S.pt=0;if(S.made||S.load>1)S.time+=(path.len/14.5+4)*Math.max(.25,.95-.045*S.made);place();drawBag();sprite=null}
function toShop(){S.tgt=SHOP;S.kind='shop';path=route(c.x,c.z,c.h,SHOP.x,SHOP.z);S.time+=path.len/20;place()}
function place(){mk.position.set(S.tgt.x,0,S.tgt.z);mk.visible=true;const shop=S.kind==='shop';ringM.color.set(shop?'#ff6a4a':'#ffc23a');beamM.color.set(shop?'#ff8a6a':'#ffd968');folks.forEach(f=>f[0].visible=false);if(!shop){who=(who+1)%4;const p=folks[who][0];p.position.set(S.tgt.dx,S.tgt.dy+.1,S.tgt.dz);p.rotation.y=S.tgt.face;p.visible=true}pathT=0;HUD.to=null}
const intact=()=>Math.ceil(pie.cond/100*6-1e-6);
function deliver(){const n=intact(),q=clamp(1-(S.pt-S.par*.55)/(S.par*.9),0,1),tip=10+n*5+Math.round(q*20);S.cash+=tip;S.made++;S.left--;S.slices+=n;if(n===6)S.perfect++;K.play('doorbell',.55);K.play('cash',.6);K.play('whoosh',.4);K.buzz(30);
  const s=S.tgt;fly={t:0,x:c.x,z:c.z,s,n};cheer={m:folks[who][0],t:0,y:s.dy+.1,n};folks[who].reverse();fx.burst(s.x,1.6,s.z,['#ffc23a','#c8321c','#fff7e6','#1f9aa5'],26,6);
  const line=n===6?['Not a slice out of place','Framed it. Not eating it.','Six for six','That is a museum pie'][S.made%4]:n>=4?['Still gorgeous','A little shuffled, still hot','Tastes the same upside down'][S.made%3]:n>=2?['Is this a calzone?','They asked for a fork','Abstract, but warm'][S.made%3]:'They ate the box';
  pop('+$'+tip,'g',(s.name?s.name+': ':'')+line+' ('+n+' of 6)');if(q>.8&&n===6)setTimeout(()=>K.play('crowd',.4),150);
  if(S.left>0)newOrder();else{drawBag();toShop()}}
function kill(){S.dead++;S.left--;S.combo=0;K.play('splat',.9);K.buzz(90);shake=.7;fx.burst(c.x,1.5,c.z,['#c8321c','#ffc94f','#d99a4a'],24,5);pop('Pie down!','b',S.dead>=3?'That was the third one':['It was so young','Tell its family we tried','Next pie. Be nicer.'][S.dead%3]);if(S.dead>=3){over('dead');return}if(S.left>0)newOrder();else{drawBag();toShop()}}
function hurt(d,why){if(S.kind!=='drop'||inv>0||state!=='play')return;const a=intact();pie.cond=Math.max(0,pie.cond-d);const b=intact();if(b<a){sprite=null;S.combo=0;K.play('splat',.5,1.2);if(b>0&&why)pop(why,'b',b+' of 6 slices intact')}if(pie.cond<=0)kill()}
function clean(){S.combo=Math.min(5,S.combo+1);S.clean++;const g=(TURN.dr?4:2)*S.combo;S.cash+=g;S.best=Math.max(S.best,S.combo);[0,1,2].forEach(i=>K.tone(440*Math.pow(1.122,S.combo*2)*[1,1.26,1.5][i],.14,'triangle',.12,i*.05));pop(TURN.dr?'Clean drift':'Clean turn','',"+$"+g+(S.combo>1?'  x'+S.combo+' in a row':''))}
/* ================= DRIVING: 120 steps a second, same on every screen shape ================= */
const near=[];function hits(x,z){return grid.get(key(x,z))}
function collide(off,r){const sx=Math.sin(c.h)*off,sz=Math.cos(c.h)*off;let x=c.x+sx,z=c.z+sz;const l=hits(x,z);if(!l)return 0;let hit=0;for(const o of l){let nxx,nzz,d;if(o.r){const dx=x-o.x,dz=z-o.z;d=Math.hypot(dx,dz);if(d>=o.r+r)continue;nxx=d?dx/d:1;nzz=d?dz/d:0;d=o.r+r-d}else{const qx=clamp(x,o.x-o.hw,o.x+o.hw),qz=clamp(z,o.z-o.hd,o.z+o.hd),dx=x-qx,dz=z-qz,D=Math.hypot(dx,dz);if(D>=r)continue;if(D>1e-4){nxx=dx/D;nzz=dz/D;d=r-D}else{const a=o.hw-Math.abs(x-o.x),b=o.hd-Math.abs(z-o.z);if(a<b){nxx=Math.sign(x-o.x)||1;nzz=0;d=a+r}else{nxx=0;nzz=Math.sign(z-o.z)||1;d=b+r}}}
    c.x+=nxx*d;c.z+=nzz*d;x+=nxx*d;z+=nzz*d;const vn=c.vx*nxx+c.vz*nzz;if(vn<0){c.vx-=nxx*vn*1.25;c.vz-=nzz*vn*1.25;hit=Math.max(hit,-vn);
      // forgiving walls: a glancing hit turns the nose along the wall instead of stopping the car dead
      const f=[Math.sin(c.h),Math.cos(c.h)],into=-(f[0]*nxx+f[1]*nzz)*Math.sign(c.v||1);if(into>0&&into<.93){const side=Math.sign(f[0]*-nzz+f[1]*nxx)||1;const tx=-nzz*side,tz=nxx*side;c.h+=wrap(Math.atan2(tx,tz)-c.h)*.2}}}
  return hit}
function bang(v){if(v<3.2)return;if(TURN.a)TURN.bad=true;K.play('crash',clamp(v/16,.15,.8),.9+Math.random()*.2);if(v>6)K.buzz(clamp(v*4,20,80));shake=Math.max(shake,clamp(v/22,.1,.8));const f=c.v>=0?1:-1;pie.vy+=f*v*.22;pie.vx+=(Math.random()-.5)*v*.1;fx.burst(c.x+Math.sin(c.h)*2*f,.8,c.z+Math.cos(c.h)*2*f,['#fff7e6','#8d8375'],6,3);if(inv<=0){hurt(clamp((v-5.5)*1.9,0,34),v>13?'Direct hit':'Bonk');if(v>7)inv=.9};S.combo=0}
function drive(dt){const I=K.readInput(dt),play=state==='play';const gas=play?I.gas:0,brk=play?I.brake:0;c.st+=(I.steer*(play?1:0)-c.st)*Math.min(1,dt*13);const sn=Math.sin(c.h),cs=Math.cos(c.h);let f=c.vx*sn+c.vz*cs,l=c.vx*cs-c.vz*sn; // forward, sideways (right = -l... kept as car +x)
  const sp=Math.abs(f),offroad=ground2(c.x,c.z),top=26*(offroad?.72:1)*(wet?.45:1);
  const hand=I.act&&play&&sp>7;if(hand&&Math.abs(c.st)>.25&&!c.drift){c.drift=Math.sign(c.st);c.dt=0;K.play('screech',.16,1.15)}
  if(c.drift){c.dt+=dt;if(!hand||sp<5){const good=c.dt>.35&&!TURN.bad;c.drift=0;if(good&&gas>.3&&c.v<27){f+=3.2;fx.add(c.x-sn*2,.5,c.z-cs*2,{s:1.1,c:new THREE.Color('#ffc23a'),life:.35})}}}
  if(gas>0)f+=gas*Math.max(0,f<0?26:15.5*(1-Math.pow(clamp(f/top,0,1),2.2)))*dt;if(f>top)f-=(f-top)*1.6*dt;
  if(brk>0)f>.4?f-=30*brk*dt:f=Math.max(-8,f-11*brk*dt);if(!gas&&!brk)f-=Math.sign(f)*Math.min(Math.abs(f),(3.2+sp*.12)*dt);if(c.drift)f-=f*.16*dt;
  // steering: tight at city speed, calmer flat out; the drift button swings the tail round
  const g=clamp(sp/5.5,0,1)*lerp(2.35,1.5,clamp((sp-11)/15,0,1))*(c.drift?1.42:1)*(brk>.3&&f>4?1.12:1);const want=-c.st*g*(f<-.3?-1:1);c.yaw+=(want-c.yaw)*Math.min(1,dt*(c.drift?7:11));c.h+=c.yaw*dt;
  // sideways slide fades into the tyres; most of it comes back as forward speed, never more than there was
  const l0=l;l*=Math.exp(-(c.drift?2.5:8.5)*dt);f=(f<0?-1:1)*Math.sqrt(f*f+.7*(l0*l0-l*l));const s2=Math.sin(c.h),c2=Math.cos(c.h);
  // keep the momentum pointing where it was, then let grip pull it round
  const ovx=sn*f+cs*l,ovz=cs*f-sn*l;const nf=ovx*s2+ovz*c2,nl=ovx*c2-ovz*s2;const keep=nf;c.vx=s2*keep+c2*nl;c.vz=c2*keep-s2*nl;c.v=keep;
  c.x+=c.vx*dt;c.z+=c.vz*dt;let h=collide(1.15,.98);h=Math.max(h,collide(-1.15,.98));if(h){bang(h)}
  c.slip=nl;
  // the pizza: a loose disc in a box. Push = what the car is doing, crust friction and the box hold it back
  const ax=-(c.yaw*c.v)*.033,ay=((keep-(c.lf||0))/dt)*.021;c.lf=keep;lastAx+=(ax-lastAx)*Math.min(1,dt*9);lastAy+=(clamp(ay,-.8,.8)-lastAy)*Math.min(1,dt*9);
  if(S.kind==='drop'&&play){pie.vx+=(-lastAx*30-pie.x*30-pie.vx*7)*dt;pie.vy+=(lastAy*30-pie.y*30-pie.vy*7)*dt;pie.x+=pie.vx*dt;pie.y+=pie.vy*dt;pie.r+=(pie.x*c.yaw*.12)*dt;const d=Math.hypot(pie.x,pie.y);if(d>1){const ux=pie.x/d,uy=pie.y/d,vn=pie.vx*ux+pie.vy*uy;pie.x=ux;pie.y=uy;if(vn>0){pie.vx-=ux*vn*1.3;pie.vy-=uy*vn*1.3;if(vn>2.2)K.play('boxclose',.35,1.4)}pie.edge=.25;TURN.bad=TURN.a?true:false;hurt(11*dt,'Sliding!')}else pie.edge=Math.max(0,pie.edge-dt)}
  // a clean turn: about 60 degrees or more at speed, nothing touched, pie never hits the box
  if(play){const y=c.yaw;if(Math.abs(y)>.55&&sp>8){if(TURN.a&&Math.sign(y)!==Math.sign(TURN.a)){TURN.a=0;TURN.bad=TURN.dr=false}TURN.a+=y*dt;TURN.q=0;if(c.drift)TURN.dr=true}else if(TURN.a){TURN.q+=dt;if(TURN.q>.16){if(Math.abs(TURN.a)>1.02&&!TURN.bad)clean();TURN.a=0;TURN.bad=TURN.dr=false}}}
  // wedged against something with the gas down: put the car back on the street
  if(play&&(gas>.4||brk>.4)&&Math.abs(c.v)<1.1&&Math.hypot(c.x-(c.sx||0),c.z-(c.sz||0))<1.2){stuck+=dt;if(stuck>1.5){rescue();pop('Back on the road','')}}else{stuck=0;c.sx=c.x;c.sz=c.z}
  if(c.z>SHORE&&state==='play'){K.play('splat',.8,.7);fx.burst(c.x,.4,c.z,['#bfeef0','#ffffff','#2f9fb5'],30,7);rescue();hurt(34,'Soggy crust');S.time-=2;shake=.4}
  if(inv>0)inv-=dt}
function rescue(){const o=onRoad(c.x,c.z);let x=o.x,z=o.z;if(Math.abs(x-2*P)<1)x+=3.4;const tx=S.tgt?S.tgt.x-x:1,tz=S.tgt?S.tgt.z-z:0;c.h=o.z===Math.round(o.z/P)*P&&Math.abs(o.x/P-Math.round(o.x/P))>.01?(tx>0?Math.PI/2:-Math.PI/2):(tz>0?0:Math.PI);Object.assign(c,{x,z,vx:0,vz:0,v:0,yaw:0,drift:0,lf:0});c.px=x;c.pz=z;c.ph=c.h;camH=c.h;camX=x-Math.sin(c.h)*10;camZ=z-Math.cos(c.h)*10;stuck=0;inv=1;for(const t of traf)if(t.on&&Math.hypot(t.x-x,t.z-z)<9)t.s+=t.dir*18}
function ground2(x,z){wet=0;for(const s of slow)if(Math.hypot(x-s.x,z-s.z)<s.r){wet=1;return true}if(z>WORLD.d+HALF+3)return true;const a=Math.abs(x-Math.round(x/P)*P),b=Math.abs(z-Math.round(z/P)*P);return a>HALF+3.2&&b>HALF+3.2}
function traffic(dt){for(const t of traf){if(!t.on)continue;if(t.kt>0){t.kt-=dt;t.x+=t.kx*dt;t.z+=t.kz*dt;t.kx*=1-2*dt;t.kz*=1-2*dt;t.h+=t.spin*dt;if(t.kt<=0&&Math.hypot(t.x-c.x,t.z-c.z)<60)t.kt=.4;else if(t.kt<=0){[t.x,t.z,t.h]=lane(t)}continue}
    const[lx,lz,lh]=lane(t),fx1=Math.sin(lh),fz1=Math.cos(lh);let v=t.v;const ahead=(x,z,L)=>{const dx=x-t.x,dz=z-t.z,a=dx*fx1+dz*fz1,b=Math.abs(dx*fz1-dz*fx1);return a>0&&a<L&&b<2.6};if(ahead(c.x,c.z,11)){v=0;if(!t.honk&&state==='play'){t.honk=1;K.play('horn',.22,.9+t.i*.03)}}else{t.honk=0;for(const o of traf)if(o!==t&&o.on&&ahead(o.x,o.z,8.5)){v=o.i<t.i?0:v*.4;break}}
    t.cv=(t.cv||0)+(v-(t.cv||0))*Math.min(1,dt*3);const ps=t.s;t.s+=t.dir*t.cv*dt;const a=Math.floor(ps/P),b=Math.floor(t.s/P),lim=t.hor?WORLD.w:WORLD.d;
    if(a!==b||t.s<=0||t.s>=lim){const n=clamp(Math.round(t.s/P),0,t.hor?NX-1:NZ-1),edge=t.s<=.5||t.s>=lim-.5||n===0||n===(t.hor?NX-1:NZ-1);if(edge||Math.random()<.4){const ln=t.line,cr=t.hor?NZ:NX;let d=Math.random()<.5?1:-1;if(ln===0)d=1;if(ln===cr-1)d=-1;t.hor=!t.hor;t.s=ln*P+d*.6;t.line=n;t.dir=d}}
    const q=lane(t),k=Math.min(1,dt*5);t.x+=(q[0]-t.x)*Math.min(1,dt*7);t.z+=(q[1]-t.z)*Math.min(1,dt*7);t.h+=wrap(q[2]-t.h)*k;
    const dx=c.x-t.x,dz=c.z-t.z,d=Math.hypot(dx,dz);if(d<3&&state==='play'){const la=Math.abs(dx*Math.cos(t.h)-dz*Math.sin(t.h)),lo=Math.abs(dx*Math.sin(t.h)+dz*Math.cos(t.h));if(la<1.9&&lo<3.1){const ux=dx/d,uz=dz/d,rel=-(c.vx-fx1*t.cv)*ux-(c.vz-fz1*t.cv)*uz;t.kx=c.vx*.7-ux*3;t.kz=c.vz*.7-uz*3;t.kt=2.6;t.spin=(Math.random()<.5?-1:1)*clamp(Math.abs(c.v)*.22,.4,5);c.vx*=.62;c.vz*=.62;c.v*=.62;K.play('horn',.35,1.1);bang(Math.max(3.4,rel*.75))}}}
  for(const o of KN){if(o.on){const dx=o.x-c.x,dz=o.z-c.z;if(dx*dx+dz*dz<2.4&&Math.abs(c.v)>2){o.on=false;const v=Math.abs(c.v);o.vx=c.vx*1.1+(Math.random()-.5)*4;o.vz=c.vz*1.1+(Math.random()-.5)*4;o.vy=3+v*.28;o.sx=(Math.random()-.5)*14;o.sz=(Math.random()-.5)*14;o.t=0;K.play(o.k==='can'?'clank':'whoosh',.5,.8+Math.random()*.4);shake=Math.max(shake,.12);pie.vy+=.8;if(o.k==='mailbox'||o.k==='can')hurt(2)}}
    else if(o.t<3){o.t+=dt;o.vy-=20*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.ax+=o.sx*dt;o.az+=o.sz*dt;if(o.y<0){o.y=0;o.vy*=-.4;o.vx*=.6;o.vz*=.6;o.sx*=.5;o.sz*=.5}o.dirty=1}}}
let mt=0;function step(dt){c.px=c.x;c.pz=c.z;c.ph=c.h;if(state==='pause'||state==='menu')return;time+=dt;drive(dt);traffic(dt);
  if(state!=='play')return;S.run+=dt;S.pt+=dt;const was=Math.ceil(S.time);S.time-=dt;if(S.time<=10&&Math.ceil(S.time)<was&&S.time>0)K.tone(S.time<4?990:760,.09,'square',.06);
  mt+=dt;if(c.drift&&mt>.045){mt=0;const s=Math.sin(c.h),k=Math.cos(c.h);for(const w of[.85,-.85]){const x=c.x-s*1.3+k*w,z=c.z-k*1.3-s*w,L=w>0?'ml':'mr';if(c[L])mark(c[L][0],c[L][1],x,z);c[L]=[x,z]}fx.add(c.x-s*2+(Math.random()-.5),.35,c.z-k*2+(Math.random()-.5),{s:.7,vy:1.2,life:.5,c:new THREE.Color('#f3ead6')})}else if(!c.drift)c.ml=c.mr=null;
  const d=Math.hypot(c.x-S.tgt.x,c.z-S.tgt.z);S.inring=d<6.6;if(S.inring&&Math.abs(c.v)<(S.kind==='shop'?11:9)){S.kind==='shop'?load():deliver()}
  if(state==='play'&&S.time<=0){S.time=0;over('time')}}
/* ================= SCREEN ================= */
let sprite=null;const HUD={};const pcv=$('#pie'),px=pcv.getContext('2d');
const DOT={pep:['#b8321c','#8f2413',9],sau:['#8a5a3c','#6a4028',6],ham:['#ef9aa2','#d97a86',7],bac:['#a5402c','#e8b88c',5],oli:['#2a2430','#2a2430',5],mus:['#efe3cb','#b9a788',7],oni:['#f4ecd6','#d9cfa8',5],jal:['#4f9a3c','#cfe8a0',6],gre:['#3f8a3a','#7fc05c',6],pin:['#ffd94a','#e0a91f',6]};
function drawPie(x,S0,top,n,og){const r=S0/2,sr=K.rng(9);for(let i=0;i<6;i++){const a=i*TAU/6-Math.PI/2,ok=i<n,m=a+TAU/12;x.save();if(ok)x.translate(Math.cos(m)*1.5,Math.sin(m)*1.5);else{x.translate(Math.cos(m)*-7+((i*7)%5-2)*3,Math.sin(m)*-7+((i*5)%5-2)*3);x.rotate(((i*3)%5-2)*.16)}
    x.beginPath();x.moveTo(0,0);x.arc(0,0,r,a,a+TAU/6);x.closePath();x.fillStyle=ok?'#c98238':'#9a6430';x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,r*.87,a,a+TAU/6);x.closePath();x.fillStyle=og?'#e9cf86':'#d2432a';x.fill();x.beginPath();x.moveTo(0,0);x.arc(0,0,r*.82,a+.03,a+TAU/6-.03);x.closePath();x.fillStyle=ok?(og?'#fbe7a8':'#ffd062'):'#d99a4a';x.fill();x.clip();
    for(let k=0;k<7;k++){const A2=a+sr()*TAU/6,R=r*(.2+sr()*.58);x.fillStyle='rgba(255,247,220,.55)';x.fillRect(Math.cos(A2)*R,Math.sin(A2)*R,7,2)}
    top.forEach((t,q)=>{const d=DOT[t];for(let k=0;k<(top.length>1?3:4);k++){const A2=a+(.14+.72*((k*.41+q*.23)%1))*TAU/6,R=r*(.3+.44*((k*.37+q*.5+.1)%1));x.beginPath();x.arc(Math.cos(A2)*R,Math.sin(A2)*R,d[2],0,TAU);x.fillStyle=d[1];x.fill();x.beginPath();x.arc(Math.cos(A2)*R-1,Math.sin(A2)*R-1,d[2]*.74,0,TAU);x.fillStyle=d[0];x.fill()}});
    if(!ok){x.fillStyle='rgba(120,30,10,.4)';x.fillRect(-r,-r,S0,S0)}x.restore()}}
function hudPie(){const W=208,x=px;x.clearRect(0,0,W,W);const hot=pie.edge>0;x.fillStyle=hot?'#ff6b4e':'#b9905a';x.beginPath();x.roundRect?x.roundRect(4,4,W-8,W-8,16):x.rect(4,4,W-8,W-8);x.fill();x.fillStyle='#f4e6c8';x.fillRect(15,15,W-30,W-30);x.fillStyle='rgba(180,130,70,.22)';x.beginPath();x.arc(W/2,W/2,70,0,TAU);x.fill();
  if(S.kind!=='drop'){x.fillStyle='#8a5a2c';x.font='800 25px Rubik,sans-serif';x.textAlign='center';x.fillText('Get more',W/2,W/2-6);x.fillText('pies',W/2,W/2+24);return}
  if(!sprite){sprite=document.createElement('canvas');sprite.width=sprite.height=160;const y=sprite.getContext('2d');y.translate(80,80);drawPie(y,132,S.pie[2],intact(),S.pie[1])}
  x.save();x.translate(W/2+pie.x*24,W/2-pie.y*24);x.rotate(pie.r);x.globalAlpha=.25;x.fillStyle='#5a3418';x.beginPath();x.arc(4,6,66,0,TAU);x.fill();x.globalAlpha=1;x.drawImage(sprite,-80,-80);x.restore()}
function drawBag(){$('#bag').innerHTML=[0,1,2].map(i=>'<i class="'+(i<S.left?'':'x')+'"></i>').join('')}
const set=(k,el,v)=>{if(HUD[k]!==v){HUD[k]=v;el.textContent=v}};
function pop(t,cls,sub){const p=$('#pop'),d=document.createElement('div');d.className=cls||'';d.textContent=t;if(sub){const s=document.createElement('small');s.textContent=sub;d.appendChild(s)}while(p.children.length>1)p.firstChild.remove();p.appendChild(d);setTimeout(()=>d.remove(),1500)}
let arrow=0;function hud(){const t=Math.ceil(S.time);set('t',$('#time b'),t);$('#time').classList.toggle('low',S.time<10);set('c',$('#cash'),'$'+S.cash);const n=intact();set('cd',$('#cond'),S.kind==='drop'?n+' of 6 intact':'');set('dd',$('#dead'),S.dead?'Pies lost: '+S.dead+' of 3':'');
  const near=S.inring&&Math.abs(c.v)>8;set('to',$('#to span'),near?'Hit the brakes':S.kind==='shop'?'Slice House, more pies':S.tgt.name||'Shop counter');let a=0;if(path&&path.length>1){const p=ahead(11);a=wrap(Math.atan2(p[0]-c.x,p[1]-c.z)-camH)}arrow+=wrap(-a-arrow)*.2;$('#to svg').style.transform='rotate('+arrow.toFixed(2)+'rad)';hudPie()}
function ahead(L){let x=c.x,z=c.z;for(let i=1;i<path.length;i++){const[a,b]=path[i],d=Math.hypot(a-x,b-z);if(d>L)return[x+(a-x)*L/d,z+(b-z)*L/d];L-=d;x=a;z=b}return[x,z]}
function guide(dt){pathT-=dt;if(pathT<=0&&S.tgt){pathT=.25;path=route(c.x,c.z,c.h,S.tgt.x,S.tgt.z)}if(!path)return;let n=0;const gap=6.5,off=(time*7)%gap;let L=8+off,x=path[0][0],z=path[0][1];const D=[];for(let i=1;i<path.length&&n<16;i++){const[a,b]=path[i],d=Math.hypot(a-x,b-z);if(d<.1)continue;let k=L;while(k<d&&n<16){const X=x+(a-x)*k/d,Z=z+(b-z)*k/d;Q.setFromAxisAngle(V1.set(0,1,0),Math.atan2(-(a-x),-(b-z)));const s=1.05-.02*n;M4.compose(V2.set(X,.12,Z),Q,V1.set(s,1,s));chev.setMatrixAt(n++,M4);k+=gap}L=k-d;x=a;z=b}chev.count=n;chev.instanceMatrix.needsUpdate=true}
function draw(al,dt){const x=lerp(c.px,c.x,al),z=lerp(c.pz,c.z,al),h=c.ph+wrap(c.h-c.ph)*al,play=state==='play'||state==='pause';
  carG.position.set(x,.02+(onWalk(x,z)?.13:0),z);carG.rotation.y=h;c.roll+=(clamp(c.yaw*c.v*.0042,-.13,.13)-c.roll)*Math.min(1,dt*9);c.pitch+=(clamp(-lastAy*.12,-.07,.07)-c.pitch)*Math.min(1,dt*9);body.rotation.set(c.pitch,0,c.roll);body.position.y=Math.abs(c.v)>1?Math.sin(time*31)*.012:0;c.spin+=c.v*dt/.4;for(const[p,m,f]of wheels){m.rotation.x=c.spin;if(f)p.rotation.y=-c.st*.45}
  for(const t of traf)if(t.on){t.g.position.set(t.x,.02,t.z);t.g.rotation.y=t.h}for(const o of KN)if(o.dirty){o.dirty=0;setKn(o)}
  if(state!=='pause'){fx.step(dt);todT+=((S?S.load-1:0)-todT)*Math.min(1,dt*.25);tod(todT)}
  if(fly){fly.t+=dt*1.9;const k=Math.min(1,fly.t),s=fly.s;boxM.visible=k<1;boxM.position.set(lerp(fly.x,s.dx,k),1.6+Math.sin(k*Math.PI)*3.4+(s.dy-.4)*k,lerp(fly.z,s.dz,k));boxM.rotation.set(0,k*7,Math.sin(k*9)*.25);if(k>=1)fly=null}
  if(cheer){cheer.t+=dt;const m=cheer.m;m.visible=cheer.t<2.6;m.position.y=cheer.y+(cheer.n>=3?Math.abs(Math.sin(cheer.t*8))*.7*(1-cheer.t/3):0);m.rotation.y+=cheer.n>=5?dt*5:0;if(cheer.t>2.6)cheer=null}
  else if(S&&S.kind==='drop'&&mk.visible){folks[who][0].position.y=S.tgt.dy+.1+Math.abs(Math.sin(time*4))*.12}
  if(mk.visible){slice.position.y=6.4+Math.sin(time*4)*.7;slice.rotation.y=time*1.8;const p=1+Math.sin(time*6)*.04;ring.scale.set(p,1,p);beamM.opacity=.16+Math.sin(time*5)*.05}
  if(play&&S)guide(dt);else chev.count=0;glint.position.x=Math.sin(time*.4)*3;clouds.rotation.y=time*.002;
  // camera: sits behind the way the car is travelling, further back on tall screens
  if(state==='title'||state==='menu'){const a=time*.09+2.3;cam.position.set(SHOP.x+Math.sin(a)*27,8.5+Math.sin(time*.2)*1.5,SHOP.z+4+Math.cos(a)*(17));if(cam.position.z<SHOP.z+7)cam.position.z=SHOP.z+7;cam.lookAt(SHOP.x,K.H>K.W?1:3,SHOP.z-10)}
  else{const sp=Math.abs(c.v),vh=sp>4&&c.v>0?h+wrap(Math.atan2(c.vx,c.vz)-h)*.45:h;camH+=wrap(vh-camH)*(1-Math.exp(-dt*(sp>2?5.4:2.6)));const tall=K.H>K.W,D=(tall?10.6:9.2)+sp*.09,Hh=(tall?6.4:4.7)+sp*.03;let cx=x-Math.sin(camH)*D,cz=z-Math.cos(camH)*D,up=0;const l=hits(cx,cz);if(l)for(const o of l)if(!o.r&&o.tag!=='median'&&o.tag!=='hedge'&&o.tag!=='fence'&&Math.abs(cx-o.x)<o.hw+.8&&Math.abs(cz-o.z)<o.hd+.8)up=5;c.up=(c.up||0)+(up-(c.up||0))*Math.min(1,dt*5);
    const sh=K.opt.shake&&!K.calm?shake*shake*1.4:0;shake=Math.max(0,shake-dt*1.7);cam.position.set(cx+(Math.random()-.5)*sh,Hh+c.up+(Math.random()-.5)*sh,cz+(Math.random()-.5)*sh);cam.lookAt(x+Math.sin(camH)*6,1.3,z+Math.cos(camH)*6);cam.fov+=((K.fov||60)+clamp(sp-14,0,12)*.55-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix()}
  sky.position.copy(cam.position);clouds.position.set(cam.position.x,0,cam.position.z);
  const on=state==='play';K.engine(on?c.v:0,on?K.input.gas:0,on?1:0,false);K.skid(on&&c.drift?1:on&&Math.abs(c.slip)>3?.5:0);
  if(state==='play')hud();R.render(scene,cam)}
function onWalk(x,z){const a=Math.abs(x-Math.round(x/P)*P),b=Math.abs(z-Math.round(z/P)*P);return a>HALF&&b>HALF&&z<WORLD.d&&z>0&&x>0&&x<WORLD.w}
/* the same width of street shows on every screen: tall screens get a taller view, not a zoomed one */
K.onfit=(w,h)=>{const a=w/h;cam.aspect=a;const hf=a<1?50:74;K.fov=clamp(2*Math.atan(Math.tan(hf*Math.PI/360)/a)*180/Math.PI,46,74);cam.fov=K.fov;cam.updateProjectionMatrix()};
K.onq=q=>{scene.fog.near=q>=2?70:90;scene.fog.far=q>=3?200:q>=2?260:330;cam.far=q>=3?230:620;sky.scale.setScalar(q>=3?.38:1);clouds.visible=q<3;cam.updateProjectionMatrix();glint.visible=q<3};
/* ================= FLOW ================= */
const show=id=>{for(const o of document.querySelectorAll('.overlay'))o.hidden=o.id!==id;const p=!id;$('#hud').hidden=!(p||id==='pau');$('#pz').hidden=!p;K.showControls(p)};
K.playing=()=>state==='play';
function start(){K.audio();reset();K.release();state='play';show(null);K.duck(false);K.play('horn',.3);K.play('carstart',.4);pop('Go!','g',S.tgt.name?'First stop: '+S.tgt.name:'')}
function pause(){if(state!=='play')return;state='pause';K.release();K.duck(true);K.engine(0,0,0);K.skid(0);show('pau')}
function resume(){state='play';K.release();K.duck(false);show(null)}
K.onhide=pause;
const RANK=[[0,'Pizza passenger'],[120,'Sunday driver'],[260,'Regular on the route'],[450,'Smooth operator'],[700,'Main street legend'],[1000,'Pie whisperer']];
function over(why){state='over';K.release();K.engine(0,0,0);K.skid(0);K.duck(true);mk.visible=false;const best=K.store.get('pie.best',0),nb=S.cash>best;if(nb)K.store.set('pie.best',S.cash);K.play(nb&&S.cash?'highscore':'gameover',.6);const r=RANK.filter(a=>S.cash>=a[0]).pop();
  setTimeout(()=>{$('#et').textContent=why==='dead'?'Three pies down':why==='quit'?'Shift ended early':'Shift over';$('#ep').textContent=r[1]+'. '+(why==='dead'?'Slow for the walls and let go of the drift before the pie hits the box.':S.made?'The town smells like oven now.':'Follow the yellow arrows to the glowing ring, then brake.');$('#es').textContent='$'+S.cash;$('#eb').textContent=nb&&S.cash?'New best!':'Best $'+Math.max(best,S.cash);$('#ex').innerHTML='<div><b>'+S.made+'</b>delivered</div><div><b>'+S.perfect+'</b>perfect pies</div><div><b>'+S.clean+'</b>clean turns</div>';show('end');state='menu2';if(K.mode()!=='touch')$('#again').focus()},why==='quit'?0:900)}
$('#go').onclick=$('#again').onclick=$('#rst').onclick=start;$('#res').onclick=resume;$('#pz').onclick=pause;$('#quit').onclick=()=>over('quit');$('#home').onclick=()=>{state='title';show('ttl')};
K.onkey=k=>{if(k==='p'||k==='escape')pause();if(k==='r')start()};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(e.repeat)return;if(state==='pause'&&!$('#pau').hidden&&(k==='p'||k==='escape')){e.stopImmediatePropagation();resume()}else if(state==='menu2'&&(k==='r')){e.stopImmediatePropagation();start()}},true);
document.querySelectorAll('.sets').forEach(K.settings);let back='ttl';document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{if(b.dataset.open==='how')how();show(b.dataset.open);$('#hud').hidden=true});document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>show(back));
function how(){const m=K.mode();$('#howt').innerHTML='<p><b>Follow the yellow arrows</b> to the glowing ring and slow down. The pizza flies to the porch by itself.</p><p><b>Watch the pizza box</b> in the corner. Fast corners and bumps slide the pie. Six slices in one piece pays the most. Lose three pies and the shift ends.</p><p><b>Turn clean</b> for bonus tips. Drift swings you round tight corners, but let go before the pie hits the box.</p><p>'+(m==='touch'?'Left thumb steers, right thumb works <b>GAS</b>, <b>BRAKE</b> and <b>DRIFT</b>. Slide your thumb between them.':'Steer with '+K.prompt('steer')+', gas '+K.prompt('gas')+', brake '+K.prompt('brake')+', drift '+K.prompt('act')+', pause '+K.prompt('pause')+'.')+'</p>'}
K.controls({gas:'GAS',brake:'BRAKE',act:'DRIFT'});
reset();state='title';mk.visible=false;R.shadowMap.needsUpdate=true;
/* hooks for the test drivers */
window.PIE={c,pie,get S(){return S},get state(){return state},start,over,scene,cam,route:()=>path,repath:()=>{path=route(c.x,c.z,c.h,S.tgt.x,S.tgt.z)},ahead,K,traf,info:()=>({calls:R.info.render.calls,tris:R.info.render.triangles}),step,draw};
R.compile(scene,cam);K.run(step,draw);setTimeout(()=>{R.shadowMap.needsUpdate=true},60);$('#load').hidden=true;
});
