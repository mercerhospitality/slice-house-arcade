/* Builds the playable map from the traced base: streets, houses, shops, trees, things to find. */
'use strict';
const T=16,WW=BASE.W,WH=BASE.H;
const G=new Array(WW*WH),SOL=new Uint8Array(WW*WH),OB=new Map(),BLD=[];   /* ground, solids (1 wall, 2 water), objects by tile, buildings */
const at=(x,y)=>x<0||y<0||x>=WW||y>=WH?'#':G[y*WW+x];
const ROAD='rR',HARD='rRbkcCdhB';   /* paved ground keeps straight edges */
{let i=0;for(const row of BASE.g.split('|'))row.replace(/(\d*)(\D)/g,(m,n,c)=>{for(let k=n?+n:1;k--;)G[i++]=c;return''})}
const put=(x,y,c)=>{if(x>=0&&y>=0&&x<WW&&y<WH)G[y*WW+x]=c};
const fill=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)put(i,j,c)};
const free=(x,y)=>at(x,y)!=='#'&&at(x,y)!=='~'&&!SOL[y*WW+x]&&!OB.has(y*WW+x);
/* things that stand on one tile. so: 1 blocks walking */
function ob(x,y,k,o){const e=Object.assign({k,x,y,so:1},o);OB.set(y*WW+x,e);if(e.so)SOL[y*WW+x]=e.wa?2:1;return e}
function unob(x,y){OB.delete(y*WW+x);SOL[y*WW+x]=at(x,y)==='~'?2:0}

/* ---- fix-ups on the traced ground ---- */
/* the school field and lots */
for(let y=10;y<67;y++)for(let x=81;x<108;x++)if(!ROAD.includes(at(x,y)))put(x,y,'y');
fill(81,193,27,20,'k');fill(81,193,13,20,'k');fill(94,193,13,12,'.');                                        /* lot above 11th Court */
fill(81,216,27,35,'b');fill(82,224,14,8,'.');fill(83,234,13,5,'.');fill(98,246,9,5,'k');                     /* the Slice House block */
fill(112,194,13,19,'k');fill(112,216,26,35,'.');fill(120,217,18,20,'k');fill(112,222,12,2,'b');fill(112,237,8,10,'b');fill(112,244,14,3,'b');
fill(112,255,8,20,'b');fill(120,255,18,20,'v');fill(81,255,26,20,'k');fill(81,272,27,3,'b');
fill(81,279,23,10,'b');fill(81,289,22,30,'.');fill(74,180,33,10,'b');fill(66,192,12,10,'b');fill(112,179,26,11,'b');fill(112,132,12,18,'k');
fill(12,213,13,67,'c');fill(25,271,53,8,'c');fill(75,213,4,60,'c');fill(80,276,28,3,'r');fill(25,275,55,3,'r');
for(let y=10;y<276;y++)for(const x of[107,112])if(!ROAD.includes(at(x,y))&&at(x,y)!=='~')put(x,y,'C');       /* sidewalks along Beck */
for(let x=104;x<141;x++)if(!ROAD.includes(at(x,279)))put(x,279,'C');
for(let x=81;x<206;x++)for(const y of[250,254])if(!ROAD.includes(at(x,y)))put(x,y,'C');
for(let y=279;y<301;y++)for(const x of[136,141])if(at(x,y)!=='R'&&at(x,y)!=='r')put(x,y,'C');
/* the land strip beside the inlet, so you can walk Beck over the water */
fill(105,160,3,24,'v');fill(107,160,1,24,'C');fill(112,150,1,30,'C');fill(113,150,2,22,'v');
/* marina docks and charter slips */
for(const y of[221,231,241,251,261])fill(58,y,17,2,'d');
fill(25,226,9,2,'d');fill(25,246,9,2,'d');
/* islands on Lake Ware and a float in the inlet */
for(let y=140;y<=160;y++)for(let x=145;x<=175;x++){const d=((x-160)/9.5)**2+((y-150)/7)**2;if(d<1)put(x,y,d<.62?'.':'s')}
for(let y=136;y<=146;y++)for(let x=178;x<=192;x++){const d=((x-185)/3.4)**2+((y-141)/2.6)**2;if(d<1)put(x,y,d<.4?'.':'s')}
fill(92,170,5,3,'d');
/* beaches run a little wider */
fill(70,293,3,2,'s');
/* edge of the beta */
for(let x=0;x<WW;x++)for(let y=0;y<5;y++)if(!ROAD.includes(at(x,y))&&at(x,y)!=='~')put(x,y,'w');
for(let y=0;y<WH;y++)if(at(205,y)!=='~'&&!ROAD.includes(at(205,y)))put(205,y,'w');

/* ---- named buildings, at their real spots ---- */
const NAMED=[
 /* key, x, y, w, h, look */
 ['slice',97,217,9,6,{kind:'shop',brick:1,wall:'#b8402c',roof:'#a8a498',sign:'SLICE HOUSE',sc:'#1c1818',tc:'#fff4d8',awn:'#c8281c',dc:'#2a2020'}],
 ['burg',97,226,9,5,{kind:'shop',brick:1,wall:'#6c3444',roof:'#7c7480',sign:'BURGUNBARREL',sc:'#4a1428',tc:'#f0d088',small:1,dc:'#3a1420'}],
 ['randy',97,234,9,5,{kind:'shop',brick:1,wall:'#e4d4b0',roof:'#988c80',sign:"ST. RANDY'S",sc:'#1c5c38',dc:'#1c4c30'}],
 ['gallery',97,241,9,5,{kind:'shop',wall:'#c8b088',roof:'#a89c88',sign:'GALLERY',sc:'#2c5870'}],
 ['dip',82,222,7,5,{kind:'cottage',wall:'#48707c',roof:'#585868',sign:'THE DIP',sc:'#1c1c2c',st:'porch'}],
 ['grill',84,216,8,5,{kind:'cottage',wall:'#f0d8a0',roof:'#48806c',sign:'GRILL',sc:'#28503c'}],
 ['lodge',84,241,8,6,{kind:'gable',wall:'#f0ece0',roof:'#586c88',door:4}],
 ['moon',95,205,11,6,{kind:'shop',brick:1,wall:'#f0ece0',roof:'#58b0b0',sign:'MOONJAMMERS',sc:'#2058a0',awn:'#28a0a8',dc:'#2058a0'}],
 ['bernie',67,193,10,7,{kind:'gable',two:1,wall:'#f8d868',roof:'#8c98a0',sign:"UNCLE BERNIE'S",sc:'#506878',st:'porch',dc:'#fcf8f0',door:5}],
 ['shrimp',93,182,13,6,{kind:'shop',wall:'#a8c8d0',roof:'#c0b8a8',sign:'SHRIMP DINGHY',sc:'#205878',awn:'#e87850'}],
 ['bay',76,182,14,6,{kind:'big',two:1,wall:'#e8c8a8',roof:'#c0b8a8'}],
 ['hunch',113,193,9,7,{kind:'gable',two:1,wall:'#f8d030',roof:'#28406c',sign:"HUNCH'S",sc:'#28406c',dc:'#28406c',door:4}],
 ['gas',126,200,8,5,{kind:'shop',wall:'#e8e8e0',roof:'#b8b8b0',sign:'BAIT & GAS',sc:'#1c6c48'}],
 ['museum',113,216,9,6,{kind:'shop',brick:1,wall:'#c06840',roof:'#6c5c54',sign:'MUSEUM',sc:'#f0e4c8',tc:'#4a2418',door:4}],
 ['skip',113,238,9,6,{kind:'cottage',wall:'#88b0c8',roof:'#a84838',sign:"SKIPPER'S TABLE",sc:'#28406c',small:1,st:'porch'}],
 ['gills',128,180,9,6,{kind:'gable',wall:'#a83c2c',roof:'#c8a868',sign:'GILLS',sc:'#187878',dc:'#28a0a0',door:4}],
 ['pantry',113,256,8,6,{kind:'cottage',wall:'#e0d0b0',roof:'#587048',sign:'PANTRY KITCHEN',sc:'#3c5030',small:1}],
 ['bout',113,266,8,6,{kind:'shop',wall:'#e8a8b0',roof:'#b0a8a8',awn:'#a83c70',sign:'BOUTIQUE',sc:'#a83c70'}],
 ['clinic',95,255,11,6,{kind:'big',wall:'#e8e4d8',roof:'#a8a8a8'}],
 ['noodle',97,265,8,6,{kind:'shop',wall:'#d8b880',roof:'#987860',sign:'NOODLES',sc:'#9c2c20',awn:'#489050'}],
 ['alison',82,263,8,7,{kind:'cottage',wall:'#a0c8b8',roof:'#906850',sign:"ALISON'S",sc:'#3c6858',st:'porch'}],
 ['mocha',82,280,10,6,{kind:'shop',wall:'#e0bc88',roof:'#c0a888',sign:'MOCHA VIDA',sc:'#5c3420',awn:'#e87828',dc:'#5c3420'}],
 ['blues',95,280,9,6,{kind:'shop',wall:'#c8bca8',roof:'#6890b8',sign:'BLUES ICE CREAM',sc:'#1c60b0',small:1,awn:'#3888e0',dc:'#1c60b0'}],
 ['marina',15,262,8,6,{kind:'shop',wall:'#b8d0d8',roof:'#587890',sign:'MARINA',sc:'#34506c',tc:'#f0c848'}],
 ['tacos',124,136,9,7,{kind:'cottage',wall:'#f0b058',roof:'#a84030',sign:'TACOS',sc:'#287048',st:'porch'}],
 ['school',84,14,20,9,{kind:'big',brick:1,wall:'#d8a878',roof:'#b0a898',sign:'ST. ANDREW SCHOOL',sc:'#28406c'}],
 ['school2',84,29,10,8,{kind:'big',brick:1,wall:'#d8a878',roof:'#b0a898'}],
 ['condo1',70,284,7,9,{kind:'big',two:1,wall:'#e8d0b8',roof:'#c89878'}],
 ['condo2',71,297,7,8,{kind:'big',two:1,wall:'#e8d0b8',roof:'#c89878'}],
 ['condo3',83,308,14,8,{kind:'big',two:1,wall:'#e8d0b8',roof:'#c89878'}],
 ['church',145,10,8,8,{kind:'gable',wall:'#fcf8f0',roof:'#607088',door:4}],
 ['pearl',173,222,7,5,{kind:'cottage',wall:'#c0a0d0',roof:'#6c5880',st:'porch'}],
 ['shelter',145,284,7,5,{kind:'cottage',wall:'#d8c8a0',roof:'#587048'}],
];
const NB={};
function addB(x,y,w,h,o){const b=Object.assign({x,y,w,h,door:w>>1,v:(x*7+y*3)%16},o);
  for(let j=1;j<h;j++)for(let i=0;i<w;i++){SOL[(y+j)*WW+x+i]=1}
  BLD.push(b);return b}
const hits=(x,y,w,h,m)=>BLD.some(b=>x<b.x+b.w+m&&x+w+m>b.x&&y<b.y+b.h+m&&y+h+m>b.y);
for(const[k,x,y,w,h,o]of NAMED){NB[k]=addB(x,y,w,h,Object.assign({key:k},o));for(let j=y+1;j<y+h;j++)for(let i=x;i<x+w;i++)if(ROAD.includes(at(i,j)))console.warn('on road',k)}
/* everything else keeps its real spot, grown a little so it reads as a house */
const CLEAR=[[81,9,27,58],[64,179,45,34],[81,193,28,83],[111,130,28,146],[10,205,70,75],[66,277,38,56],[104,276,34,60],[138,277,27,29],[145,132,60,34]];
const WALLS=['#f0e4c8','#c8dce0','#f0c8a8','#d8e0b0','#e8b8b0','#b8c8e0','#f8f0e0','#e8d088','#a8c8b0'],ROOFS=['#a84838','#586c88','#70604c','#48785c','#8c4c58','#787880','#a87848'];
for(const[a,b,c,d]of BASE.b){let w=clamp(Math.round(c-a)+1,4,15),h=clamp(Math.round(d-b)+1,4,9);let x=Math.round((a+c)/2-w/2),y=Math.round(d)-h+1;
  if(CLEAR.some(q=>x<q[0]+q[2]&&x+w>q[0]&&y<q[1]+q[3]&&y+h>q[1]))continue;
  const bad=()=>{for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++)if(ROAD.includes(at(i,j))||'~#'.includes(at(i,j)))return 1;return hits(x,y,w,h,1)};
  let t=0;while(bad()&&t<9){t++;if(t%3===0&&h>4)h--;else if(w>4){w--;if(t&1)x++}else y+=t&1?-1:1}
  if(bad()||y<6||x<2||x+w>203)continue;
  const s=Math.floor(h2(x,y,3)*1e6),big=w>8;addB(x,y,w,h,{kind:big?'big':s%5<2&&w>4?'gable':'cottage',wall:WALLS[s%9],roof:big?'#b0a898':ROOFS[(s>>3)%7],st:s%3?'porch':'',two:big&&h>6?1:0,home:1})}
BLD.sort((a,b)=>a.y+a.h-b.y-b.h);
/* doorsteps: keep a clear way out of every door */
const KEEP=new Set();const keep=(x,y,r=0)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)KEEP.add((y+j)*WW+x+i)};
for(const b of BLD)for(let j=0;j<3;j++){const dx=b.x+b.door,dy=b.y+b.h+j;keep(dx,dy);if(j<2&&b.home&&'.v'.includes(at(dx,dy)))put(dx,dy,'h')}

/* ---- landmarks and set pieces ---- */
const big=(x,y,k,w,h,o)=>{const e=ob(x,y,k,Object.assign({bw:w},o));for(let j=0;j<h;j++)for(let i=0;i<w;i++){SOL[(y-j)*WW+x+i]=1;if(i||j)OB.set((y-j)*WW+x+i,{k:'_',x:x+i,y:y-j,of:e})}return e};
/* bandit woods, south of 13th */
const WOOD={x:64,y:137,r:4.6};
for(let y=131;y<144;y++)for(let x=48;x<82;x++){if(!'w.v'.includes(at(x,y)))continue;const d=Math.hypot(x-WOOD.x,(y-WOOD.y)*1.15);if(d<WOOD.r+1.2||(Math.abs(x-64.5)<1.6&&y<136)||(y===141&&x>63)||(y===140&&x>63)||(x>75&&x<80&&y>138)){put(x,y,'w');keep(x,y)}else if(at(x,y)==='w'&&(x+y*2)%3===0)ob(x,y,h2(x,y)>.5?'oak':'pine',{v:x%4})}
/* Old Sentry oak and its ring in the park */
const OAK={x:122,y:318,r:7.5};
for(let y=308;y<330;y++)for(let x=108;x<137;x++){const d=Math.hypot(x-OAK.x,(y-OAK.y)*1.1);if(d<OAK.r+2.5){if(at(x,y)!=='b')put(x,y,'p');keep(x,y)}if(d>=OAK.r+.4&&d<OAK.r+1.5&&!(Math.abs(x-OAK.x)<1.5&&y<OAK.y))ob(x,y,'hedge',{ring:1})}
big(121,313,'sentry',3,1);
/* park */
big(108,292,'lion',3,2,{t:'lion'});big(131,306,'kettle',2,1,{t:'kettle'});big(77,274,'pelican',2,1,{t:'pelican'});
[[108,285],[113,300],[127,287],[133,297],[108,305],[130,329],[112,331]].forEach(([x,y],i)=>ob(x,y,'oak',{v:i}));[[125,283],[129,283],[125,294]].forEach(([x,y])=>big(x,y,'table',2,1));
[[118,284,0],[122,290,1],[114,288,2]].forEach(([x,y,v])=>big(x,y,'tarp',3,1,{v}));
[[117,297],[134,287]].forEach(([x,y])=>big(x,y,'bench',2,1));for(const x of[106,116,126,135])ob(x,335,'palm',{v:x});
big(157,291,'slide',3,2);big(161,300,'bench',2,1);
/* marina */
[[30,229,0],[30,250,1],[62,226,2],[68,237,0],[60,247,1],[68,257,2],[61,268,0]].forEach(([x,y,v])=>{for(let i=0;i<4;i++)SOL[y*WW+x+i]=1;OB.set(y*WW+x,{k:'boat',x,y,bw:4,v,so:1});for(let i=1;i<4;i++)OB.set(y*WW+x+i,{k:'_',x:x+i,y})});
{const x=36,y=262;for(let i=0;i<9;i++){SOL[y*WW+x+i]=1;OB.set(y*WW+x+i,{k:'_',x:x+i,y})}OB.set(y*WW+x,{k:'schooner',x,y,bw:9,so:1,t:'schooner'})}
for(let x=12;x<25;x++)ob(x,240,'crack',{big:1});                                                      /* broken concrete across the pier: needs a flour bomb */
for(let y=213;y<272;y+=1){if(y%3===0){ob(12,y,'post',{});if(y>213&&![226,227,246,247].includes(y))ob(24,y,'post',{})}}
[[26,279],[40,279],[56,279]].forEach(([x])=>ob(x,271,'lamp'));
[[20,256],[21,256],[14,250],[22,243]].forEach(([x,y])=>ob(x,y,'pot'));
/* cars and the like */
[[83,196,0],[88,196,1],[83,201,2],[90,204,3],[83,207,4],[121,226,5],[126,226,0],[131,226,2],[122,233,1],[132,233,3],[82,258,2],[87,258,4],[91,268,0],[99,249,5],[114,137,1],[114,143,2],[86,152,3],[92,152,0],[98,157,4],[126,208,2],[113,205,4]].forEach(([x,y,v])=>big(x,y,'car',2,1,{v}));
for(const[x,y]of[[107,18],[112,30],[107,44],[112,58],[107,76],[112,90],[107,104],[112,118],[107,134],[112,150],[107,166],[112,182],[107,196],[112,212],[107,225],[112,236],[107,247],[112,263],[107,272],[79,218],[79,234],[79,250],[79,266],[117,279],[133,279],[141,290]])if(free(x,y))ob(x,y,'lamp');
[[90,288,0],[86,288,1],[99,288,2],[92,226,1],[117,248,2],[123,247,0]].forEach(([x,y,v])=>ob(x,y,'umb',{v}));
[[100,224],[104,214],[131,187],[115,223]].forEach(([x,y])=>free(x,y)&&free(x+1,y)&&!KEEP.has(y*WW+x)&&!KEEP.has(y*WW+x+1)&&big(x,y,'bench',2,1));
[[91,218],[94,221],[95,229],[95,235],[94,243],[95,247],[137,219],[137,236],[93,262],[92,264],[122,268],[122,260]].forEach(([x,y],i)=>free(x,y)&&ob(x,y,i%3?'pot':'crate',{}));

/* locked away behind cracked rock */
const pen4=(x,y,k)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const e=Math.max(Math.abs(i),Math.abs(j));if(e===2)ob(x+i,y+j,i===0&&j===2?'crack':k||'rock');else keep(x+i,y+j)}};
/* ---- chests ---- */
const CH=[
 ['pepperoni',92,220],['sausage',12,5],['ham',8,76],['bacon',78,141],['chicken',101,63],['cheddar',190,240],['freshmozz',160,129],['gpepper',122,62],['onion',186,92],
 ['mushroom',58,119],['tomato',162,302],['pineapple',144,344],['basil',94,171],['jalapeno',14,215],['olive',0,0,'cellar']];
for(const[k,x,y,m]of CH)if(!m){keep(x,y,1)}
const clearAt=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const o=OB.get((y+j)*WW+x+i);if(o&&!o.bw&&o.k!=='_')unob(x+i,y+j)}};
function spot(x,y,r){/* nearest open patch */for(let d=0;d<14;d++)for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){if(Math.max(Math.abs(i),Math.abs(j))!==d)continue;let ok=1;for(let b=-r;b<=r&&ok;b++)for(let a=-r;a<=r;a++)if(!free(x+i+a,y+j+b)||ROAD.includes(at(x+i+a,y+j+b))){ok=0;break}if(ok)return[x+i,y+j]}return[x,y]}
for(const c of CH){if(c[3])continue;const cage=c[0]==='cheddar'||c[0]==='mushroom'||c[0]==='onion';const[x,y]=spot(c[1],c[2],cage?3:c[0]==='pineapple'||c[0]==='basil'||c[0]==='jalapeno'||c[0]==='bacon'?0:1);if(cage)pen4(x,y,c[0]==='onion'?'hedge':'rock');if(c[0]==='onion'){unob(x,y+2);ob(x,y+2,'bush')}c[1]=x;c[2]=y;ob(x,y,'chest',{item:c[0]});keep(x,y+1)}

/* ---- yards, trees, bushes ---- */
const grass=(x,y)=>'.vypw'.includes(at(x,y));
for(const b of BLD){if(!b.home)continue;const s=h2(b.x,b.y,9);if(s<.42){const x0=b.x-2,x1=b.x+b.w+1,y0=b.y-1,y1=b.y+b.h+2,k=s<.2?'hedge':'fence',gx=b.x+b.door;
   for(let x=x0;x<=x1;x++)for(const y of[y1])if(free(x,y)&&grass(x,y)&&Math.abs(x-gx)>1&&!KEEP.has(y*WW+x))ob(x,y,k);
   for(let y=y0+1;y<y1;y++)for(const x of[x0,x1])if(free(x,y)&&grass(x,y)&&!KEEP.has(y*WW+x)&&y%7!==3)ob(x,y,k==='fence'?'fencev':k)}
  if(s>.6){const x=b.x+b.door+2,y=b.y+b.h+2;if(free(x,y)&&grass(x,y)&&!KEEP.has(y*WW+x))ob(x,y,'mail')}}
{let n=0;for(let y=6;y<WH-8;y+=1)for(let x=2;x<WW-2;x++){if(!grass(x,y)||!free(x,y)||KEEP.has(y*WW+x))continue;const r=h2(x,y,1),g=at(x,y),z=h2(x>>3,y>>3,2);
  const near=(k,d)=>{for(let j=-d;j<=d;j++)for(let i=-d;i<=d;i++){const o=OB.get((y+j)*WW+x+i);if(o&&k.includes(o.k))return 1;if(d<3&&ROAD.includes(at(x+i,y+j))&&k[0]==='R')return 1}return 0};
  const p=g==='y'?.004:g==='p'?.006:g==='v'?.012:g==='w'?.12:.022;
  if(r<p){if(!BLD.some(b=>x>b.x-3&&x<b.x+b.w+2&&y>b.y+1&&y<b.y+b.h+5)&&!near(['oak','pine','palm'],2)&&free(x-1,y)&&free(x+1,y))ob(x,y,x<70&&y>70||y>250||g==='v'?(r*1e5%3<1?'oak':'palm'):(r*1e5%5<1?'pine':'oak'),{v:(r*1e6|0)%4})}
  else if(r<p+(z>.6?.075:.012)&&g!=='y')ob(x,y,'bush');
  else if(r>.985)ob(x,y,'flower',{v:(r*1e5|0)%4,so:0});
  else if(r>.982&&g!=='y'&&g!=='p')ob(x,y,h2(x,y,4)>.5?'pot':'rock')}}
/* lake reeds */
for(let y=125;y<182;y++)for(let x=112;x<200;x++)if(free(x,y)&&grass(x,y)&&!KEEP.has(y*WW+x)&&(at(x,y+1)==='~'||at(x+1,y)==='~')&&h2(x,y,8)>.55)ob(x,y,'reed',{so:0});
/* end-of-beta barriers and the forest edge */
for(let x=0;x<WW;x++){if(ROAD.includes(at(x,3)))ob(x,3,'barr',{t:'edge'});else if(at(x,3)!=='~'&&x%2===0&&free(x,4)&&!KEEP.has(4*WW+x))ob(x,4,'pine',{v:x%4});SOL[2*WW+x]=1}
for(let y=0;y<WH;y++){if(ROAD.includes(at(204,y)))ob(204,y,'barr',{t:'edge'});else if(at(204,y)!=='~'&&y>4&&y%2===0&&free(203,y))ob(203,y,'pine',{v:y%4});SOL[y*WW+205]=1;if(ROAD.includes(at(1,y)))ob(1,y,'barr',{t:'edge'});SOL[y*WW]=1}
for(let i=0;i<WW*WH;i++)if(G[i]==='~'&&!SOL[i])SOL[i]=2;
for(let x=0;x<WW;x++)SOL[(WH-1)*WW+x]=1;
/* cracked rock is stronger than a wall, bushes can be cut */

/* ---- rooms ---- */
/* # wall  . floor  , rug  C counter  T table  s stool  P plant  B barrel(push)  o plate  D exit  L lamp  S shelf  W wine rack  J pot  G gate  H chest  O oven */
const ROOMS={
 slice:{name:'Slice House',floor:'check',wall:'#b8402c',song:'main',m:['##############','#OO.LS..S.L..#','#............#','#CCCC.CCCCCC.#','#............#','#.sT....Ts...#','#............#','#.sT.,,.Ts...#','#....,,......#','######DD######']},
 burg:{name:'Burgunbarrel',floor:'wood',wall:'#5c2838',song:'cellar',dark:.3,m:['################','#WWWLWWWWWWLWW.#','#..............>','#CCCCCCCCC.CCC.#','#.s.s.s.s......#','#..............#','#.LT..,,,,..TL.#','#..s..,,,,..s..#','#.....,,,,.....#','#P....,,,,....P#','#######DD#######']},
 cellar:{name:'The old cellar',floor:'stone',wall:'#483848',song:'cellar',dark:.86,m:[
  '##############################','#<...#..........#......#######','#....#..J....J..#..L...#######','#....G....B..o..G......#.....#','#.L..#..........#......#..L..#','#....#..L.......#......G.....#','#....#....o.B...#......#.....#','######..........#......#.H...#','#######....J....#.....J#.....#','##############################']},
 moon:{name:'Moonjammers',floor:'wood',wall:'#2c7898',song:'main',m:['############','#KS.L..KSK.#','#..........#','#CCCC......#','#......RR..#','#.P....RR..#','#..........#','#####DD#####']},
 mocha:{name:'Mocha Vida Coffee',floor:'wood',wall:'#a87848',song:'main',m:['############','#S.SLS..LS.#','#..........#','#CCCCCC....#','#..........#','#.sT..,,Ts.#','#P....,,..P#','#####DD#####']},
 blues:{name:'Blues Ice Cream',floor:'check2',wall:'#3878b8',song:'main',m:['###########','#S.SL.S.LS#','#.........#','#CCCCCCC..#','#.........#','#.sT...Ts.#','#P.......P#','####DD#####']},
 hunch:{name:"Hunch's Oyster Bar",floor:'wood',wall:'#d8a828',song:'main',m:['############','#S.LS..SL..#','#..........#','#CCCCCCCC..#','#.s.s.s.s..#','#..........#','#.Ts....sT.#','#####DD#####']},
 museum:{name:'Publishing Museum',floor:'wood',wall:'#8c5038',song:'main',m:['############','#SSLSS.SLSS#','#..........#','#..MM..CC..#','#..MM......#','#......SS..#','#P....,,..P#','#####DD#####']}
};
const ENTER={slice:'slice',burg:'burg',moon:'moon',mocha:'mocha',blues:'blues',hunch:'hunch',museum:'museum'};
