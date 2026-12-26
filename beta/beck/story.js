/* Slice Quest: the people of Beck Avenue, their errands, the talk box and the menus. */
'use strict';
/* ================= talking ================= */
let DL=null;const nm=s=>s;
function say(who,...lines){return new Promise(ok=>{busy=1;DL={who,lines,i:0,n:0,ok};$('dlg').hidden=false;$('dn').textContent=who;$('dn').hidden=!who;$('dc').replaceChildren();line()})}
function line(){const d=DL;d.s=d.lines[d.i];d.n=0;clearInterval(d.t);$('dt').textContent='';$('dm').hidden=true;const all=RM||window.FAST;d.t=setInterval(()=>{if(all)d.n=d.s.length;else d.n+=2;$('dt').textContent=d.s.slice(0,d.n);if(d.n%6===0)SF.talk();if(d.n>=d.s.length){clearInterval(d.t);d.t=0;$('dm').hidden=!!d.ch;if(d.ch)choices()}},28)}
function talkNext(){const d=DL;if(!d)return;if(d.t){clearInterval(d.t);d.t=0;d.n=d.s.length;$('dt').textContent=d.s;$('dm').hidden=!!d.ch;if(d.ch)choices();return}if(d.ch)return;if(++d.i<d.lines.length)return line();endTalk()}
function endTalk(v){const d=DL;DL=null;clearInterval(d.t);$('dlg').hidden=true;busy=0;for(const k in press)press[k]=0;d.ok(v)}
function ask(who,q,opts){return new Promise(ok=>{busy=1;DL={who,lines:[q],i:0,ok,ch:opts,sel:0};$('dlg').hidden=false;$('dn').textContent=who;$('dn').hidden=!who;$('dc').replaceChildren();line()})}
function choices(){const d=DL,b=$('dc');if(b.childElementCount)return;d.ch.forEach((o,i)=>{const e=document.createElement('button');e.type='button';e.textContent=o;e.onclick=()=>{SF.menu();endTalk(i)};b.appendChild(e)});pickCh(0)}
function pickCh(i){const d=DL,b=$('dc').children;if(!b.length)return;d.sel=(i+b.length)%b.length;[...b].forEach((e,j)=>e.classList.toggle('on',j===d.sel));if(b[d.sel].scrollIntoView)b[d.sel].scrollIntoView({block:'nearest'})}
$('dlg').addEventListener('click',e=>{if(!e.target.closest('button')){talkNext()}});
function uiKey(k,e){if(DL){if(e.repeat&&(k==='A'||k==='B'))return true;if(k==='A'){if(DL.ch&&!DL.t&&$('dc').childElementCount)$('dc').children[DL.sel].click();else talkNext()}else if(k==='B')talkNext();else if(k==='u'||k==='l')pickCh(DL.sel-1);else if(k==='d'||k==='r')pickCh(DL.sel+1);return true}
 if(mode==='menu'){if(k==='P'||k==='M'||(k==='B'&&e.key!=='x')){closeMenu();return true}return false}return false}

/* ================= finding things ================= */
const ITEMN={peel:['Pizza Peel','Press A to swing it. Hold A, then let go, for a spin.'],bomb:['Flour Bombs','Press B to drop one, then back up. They crack broken concrete and blind big crabs.'],cutter:['Pizza Cutter','Press B to throw it. It comes back, stuns critters and knocks gulls out of the sky.'],kayak:['Rental Kayak','Walk into any water and you are in it. No cost, because you found the paddles.'],bike:['Beach Cruiser','Keep moving outside and you hop on by yourself.'],lantern:['Cellar Lantern','The dark parts of the cellar are not so dark now.'],coffee:['Large Coffee','Take it to Captain Red at the marina. He is asleep on duty.'],oyster:['Crate of Oysters',"For Hunch's Oyster Bar, the yellow place at Beck and 12th."],sauce:['Bottle of Hot Sauce','For Miss Pearl on Wilmont Avenue. She is mid-gumbo.'],paddle:['Lost Paddle','']};
const show=(k,t=1.9)=>{getT={k,t};pl.d='d'};
async function gotItem(k){if(TOPS[k]){P.tops[k]=1;const n=Object.keys(P.tops).length;SF.item();show(k,2.2);busy=1;later(1.1,async()=>{await say('',`You found ${TOPS[k]}! That is ${n} of 15 toppings.`+(n===15?' The whole make line! Marge will want to see this.':''));save()});return}
 if(!P.items.includes(k))P.items.push(k);if(k==='cutter'||k==='bomb')P.cur=k;btns();SF.item();show(k,2);const d=ITEMN[k];await say('',`You got the ${d[0]}!`+(d[1]?' '+d[1]:''));save()}
const lose=k=>{const i=P.items.indexOf(k);if(i>=0)P.items.splice(i,1)};
const got=()=>P.slices.reduce((a,b)=>a+b,0);
async function gotSlice(n){P.slices[n]=1;P.max=Math.min(20,P.max+2);P.hp=P.max;SF.big();show('slice',2.4);busy=1;later(1.3,async()=>{const g=got();await say('',`A slice of the Golden Pie! ${g} of 6.`,'You feel full in a good way. One more pepperoni of health, and all of it topped up.');
  if(n===0)await gotItem('bomb');if(n===2)await gotItem('cutter');
  if(g===5&&!P.slices[5])await say('','Five slices down. A very large shadow passes over the big oak in Oaks by the Bay Park.');
  if(g===6)await say('','That is the whole pie! Bring it home to Marge at the Slice House.');P.track='';save()})}
const BLURB={0:['Rocky the trash bandit','The raccoons dragged a slice into the woods off 13th Street.'],1:["Big Earl's lunch",'A slice landed on the island in Lake Ware. So did a gator.'],2:['The back room','Something golden is glowing under Burgunbarrel. They say it is closed. They always say that.'],3:['Bucket Bill','A hermit crab the size of a truck has a slice at the end of the marina pier.'],4:['A favor for a favor','Miss Pearl knows something about a slice. But first, everyone needs something.'],5:['King Gulliver','The gull who started it. He sleeps in the Old Sentry oak.']};

/* ================= people ================= */
const FOLK={marge:{sk:'#d89870',hr:'#c8c0b8',hat:'chef',top:'#f8f4e8',pt:'#404858',apron:1},benny:{sk:'#8c5434',hr:'#201818',hat:'cap',hc:'#d8301c',top:'#d8301c',pt:'#303848',apron:1},dex:{sk:'#c88858',hr:'#2c2024',hat:'beanie',hc:'#f0a028',top:'#48a068',pt:'#4c4470'},red:{sk:'#e8a888',hr:'#e8e4dc',hat:'capt',top:'#28406c',pt:'#e0d8c4',beard:1},pearl:{sk:'#7c4830',hr:'#d8d4d0',top:'#9858a8',dress:1,hat:'sun',hc:'#d83878',long:1},walt:{sk:'#e8b088',hr:'#988878',hat:'sun',hc:'#48784c',top:'#a8b878',pt:'#786850',beard:1},ink:{sk:'#f0c8a8',hr:'#583828',top:'#385878',dress:1,glass:1,long:1},sunny:{sk:'#a86840',hr:'#281c20',hat:'cap',hc:'#3888e0',top:'#f8f4f0',pt:'#3888e0',apron:1},jo:{sk:'#d8a078',hr:'#7c3c20',top:'#487858',pt:'#403028',apron:1,long:1},shuck:{sk:'#e8b088',hr:'#a85828',top:'#f8d030',pt:'#28406c',apron:1,beard:1},skip:{sk:'#d89868',hr:'#f0d078',top:'#28a0a8',pt:'#e8d8b0',long:1,glass:1},cork:{sk:'#b87850',hr:'#201820',hat:'fedora',hc:'#4c2030',top:'#5c2838',pt:'#201820',apron:1},oak:{sk:'#8c5434',hr:'#282020',hat:'sun',hc:'#6c5030',top:'#789050',pt:'#605038'},gent:{sk:'#e0b090',hr:'#484048',hat:'fedora',hc:'#787060',top:'#a89878',pt:'#605848',glass:1}};
const npc=(k,x,y,name,f,o)=>{const e=Object.assign({npc:1,k:'npc',who:k,name,f,look:typeof k==='string'?FOLK[k]:k,x:x*T+8,y:y*T+14,hx:x*T+8,hy:y*T+14,d:'d',w:12,z:0,t:0,inv:0,s:'talk'},o);E.push(e);if(!e.walk){const i=y*gridW()+x;if(room)room.s[i]=1}return e};
function strollr(e,dt){if(DL&&DL.who===e.name)return;if(e.t<=0){e.t=rnd(1,3.2);const a=[[0,0],[1,0],[-1,0],[0,1],[0,-1]][Math.random()*5|0];e.vx=a[0]*26;e.vy=a[1]*26;if(Math.hypot(e.x-e.hx,e.y-e.hy)>70){e.vx=Math.sign(e.hx-e.x)*26;e.vy=0}}e.mv=e.vx||e.vy;if(e.mv){const ok=step(e,dt,e.vx,e.vy);e.d=e.vx>0?'r':e.vx<0?'l':e.vy<0?'u':'d';if(ok!==3)e.t=0}}
const turn=e=>{const a=pl.x-e.x,b=pl.y-e.y;e.d=Math.abs(a)>Math.abs(b)?a<0?'l':'r':b<0?'u':'d'};
/* what can A do right here? */
function near(){let best=null,bd=1e9;const[dx,dy]=DV[pl.d],px=pl.x+dx*10,py=pl.y-4+dy*10;const c=(x,y,r,o)=>{const q=Math.hypot(x-px,y-py);if(q<r&&q<bd){bd=q;best=o}};
 if(boss)return null;for(const e of E)if(e.npc)c(e.x,e.y-4,room?31:23,{x:e.x,y:e.y-42,s:e.s,f:()=>{turn(e);talkTo(e.f)}});
 const tx=Math.floor(px/T),ty=Math.floor(py/T);
 if(!room)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let o=OB.get((ty+j)*WW+tx+i);if(!o)continue;if(o.k==='_'&&o.of)o=o.of;const x=o.x*T+8,y=o.y*T+8;if(o.k==='chest'&&!o.open)c(x,y,19,{x,y:y-24,s:'open',f:()=>openChest(o)});else if(o.t)c((tx+i)*T+8,(ty+j)*T+8,19,{x:x+(o.bw?(o.bw-1)*8:0),y:y-26,s:'look',f:()=>talkTo('t_'+o.t)})}
 else for(const o of room.obs)if(o.k==='H'&&!o.open)c(o.x*T+8,o.y*T+8,22,{x:o.x*T+8,y:o.y*T-18,s:'open',f:()=>{o.open=1;P.f.olive=1;SF.door();gotItem('olive')}});
 return best}
function openChest(o){o.open=1;P.f['h_'+o.item]=1;SF.door();gotItem(o.item)}

/* ---- the errands ---- */
const bugN=()=>P.f.bugs||0,padN=()=>[0,1,2].filter(i=>P.f['pad'+i]).length,PADDLE=[[156,297],[92,52],[73,293]];
const clue=()=>[P.f.w0,P.f.w1,P.f.w2].filter(Boolean).length;
const TALK={
 async marge(){if(!P.f.intro){await say('Marge','There you are! Close the door, the gulls can see in.','Every year we bake the Golden Pie. Eighteen inches, sourdough, six slices. It feeds the whole street.','Last night King Gulliver and his gang took it right off the peel. And they are terrible at sharing.','They dropped all six slices between 15th Street and the park. You know Beck Avenue. Go get them back.','Here. My good peel. It has turned ten thousand pies and it can turn a seagull too.');P.f.intro=1;await gotItem('peel');await say('Marge','Start with the raccoons. They have a slice in the woods off 13th Street, straight up Beck.','A yellow arrow points to your errand. Press Bag to see all six, and tap one to follow it instead.');GOAL=null;goalT=0;save();return}
  if(got()===6&&!P.f.end)return ending();const n=Object.keys(P.tops).length;
  if(n===15&&!P.f.line){P.f.line=1;await say('Marge','All fifteen toppings! That is a full make line. I could cry. It is the onion.','Take the tip jar. You earned it.');P.tips+=150;SF.coin();save();return}
  if(P.f.end)return say('Marge','Best Golden Pie we ever made.',n<15?`You still have ${15-n} toppings to find, if you want a real challenge.`:'Go outside. Enjoy the sun. Watch your fries.');
  await say('Marge',got()?`${got()} of 6 back home. Keep going, the dough is resting but I am not.`:'The woods off 13th Street. Go up Beck, past the lake, and turn left.');if(P.hp<P.max){P.hp=P.max;SF.heart();await say('Marge','Sit. Eat. There, you are all topped up. That is free here, any time.')}},
 async wake(){await say('Marge','You are all right. A nice man brought you in on a hand truck.','You dropped a few tips on the way. Your slices are safe, I checked.')},
 async benny(){if(P.togo)return say('Benny','You already have a to-go box. One box, one emergency. House rules.');const c=await ask('Benny','To-go box, 30 tips. If you run out of pepperoni out there, it picks you right back up.',['Buy it','Not today']);if(c===0){if(P.tips<30)return say('Benny',`That is ${P.tips} tips. Cut some bushes. People drop change in there, I do not ask why.`);P.tips-=30;P.togo=1;SF.item();show('togo');save();await say('Benny','Boxed and taped. Stay safe.')}},
 async dex(){if(has('bike')||P.f.bike)return say('Dex','Look at you go! Keep moving and you hop on. Stop and you hop off. Science.');
  if(!P.f.bugq){await say('Dex','Palmetto bugs! In the parking lot! They FLY, you know. Nobody tells tourists that.','Squash six of them and you can have my old beach cruiser. It is too small for me anyway.');P.f.bugq=1;save();setBugs();return}
  if(bugN()<6)return say('Dex',`${bugN()} down, ${6-bugN()} to go. I will be up here. On this curb. Where it is safe.`);
  await say('Dex','You did it. I did not scream once. OK, once.');P.f.bike=1;await gotItem('bike')},
 async skip(){if(has('kayak'))return say('Skip','Water is flat, sun is out. The gators are mostly friendly. I said mostly.');
  if(!P.f.padq){await say('Skip','Welcome to Moonjammers. I would rent you a kayak, but the gulls flew off with all my paddles.','Three of them. One by the playground in Truesdell Park, one on the school field, one on the beach past the condos.','Bring them back and the kayak is yours for the season.');P.f.padq=1;setPads();save();return}
  if(padN()<3)return say('Skip',`${padN()} of 3 paddles. Playground, school field, beach past the condos. Look for circling gulls.`);
  await say('Skip','All three! Only slightly pecked. A deal is a deal.');await gotItem('kayak');await say('Skip','There is an island in Lake Ware you can only reach by water. Say hi to Earl. From a distance.')},
 async jo(){if(P.slices[4]||P.f.cof2)return say('Java Jo','Coffee is hot, seats are open. Heard you woke up the Captain. The whole marina thanks you.');
  if(!P.f.cof1){await say('Java Jo','You are helping the Slice House? Then help me too. Captain Red ordered this an hour ago and never came.','He is out on the marina pier. If he is asleep again, just hold it under his nose.');P.f.cof1=1;await gotItem('coffee');return}return say('Java Jo','Captain Red, marina pier. Go, go, it is getting cold.')},
 async red(){if(has('coffee')){await say('Captain Red','Zzz... snrk... is that a dark roast?','Best thing to happen on this pier since the bulkhead got fixed. Do an old man a favor?',"This crate of oysters goes to Hunch's, the yellow place at Beck and 12th. Shuck will take care of you.");lose('coffee');P.f.cof2=1;await gotItem('oyster');return}
  if(!P.f.cof2)return say('Captain Red','Zzzzz... no refunds... zzzzz...');
  if(P.slices[3])return say('Captain Red','You beat Bucket Bill? With a pizza peel? I have to sit down. I am already sitting down.');
  return say('Captain Red',has('oyster')?"Hunch's. Yellow building. Do not let the pelicans see the crate.":'The end of the pier is all broken concrete, and Bucket Bill lives past it. You would need something that goes boom.')},
 async shuck(){if(has('oyster')){await say('Shuck','From Red? He is AWAKE? Set those down right here.',"Take this hot sauce to Miss Pearl. Purple house, Wilmont Avenue, just below 12th. She said if her gumbo comes out bland it is on me.");lose('oyster');P.f.oys=1;await gotItem('sauce');return}
  return say('Shuck',P.slices[4]?'Pearl called. She said the gumbo has a pulse now. That is good, I think.':P.f.oys?'Miss Pearl, purple house on Wilmont. Hurry, she stirs angry.':'Would love to chat, but I am out of oysters, and Captain Red has my crate.')},
 async pearl(){if(has('sauce')){await say('Miss Pearl','Is that from Shuck? About time. Give it here.','Mm. MM. Now THAT is a gumbo.','Funny thing. Last night a seagull dropped this down my chimney. I thought it was a roof tile, but it smells like heaven.');lose('sauce');busy=1;P.track='';await gotSlice(4);return}
  return say('Miss Pearl',P.slices[4]?'You come back Sunday. Bring a bowl.':"This gumbo needs hot sauce. The good kind, from Hunch's. I would go myself but I am stirring.")},
 async walt(){P.f.w0=1;save();await say('Walt','Shh. You will scare the fish. Also the fish are not biting, so shh about that too.','You want in the back room at Burgunbarrel? There is a password. Three parts. I only know how it starts.','It starts with "The dough". That is all I have got.');hintAll()},
 async ink(){P.f.w1=1;save();await say('Miss Inkwell','Welcome to the museum. This press printed the St. Andrews paper a hundred years ago.','A secret password? We found one in an old ad, but the page is torn. Only the middle word is left.','It says "rises". Do not lean on the press, please.');hintAll()},
 async sunny(){const first=!P.f.w2;P.f.w2=1;save();if(first){await say('Sunny','Hi! Try a sample. Try two. OK, that is enough samples.','The back room at Burgunbarrel? The bartender comes in for a cone and he mumbles in line.','The last part is "at midnight". I do not think he knows he says it out loud.');await hintAll()}
  if(P.hp>=P.max)return say('Sunny','Come back when you are hurt or hungry. Hungry counts as hurt here.');const c=await ask('Sunny','One scoop, 8 tips. It fixes everything.',['Yes please','No thanks']);if(c===0){if(P.tips<8)return say('Sunny','You are a little short. Bushes, friend. Check the bushes.');P.tips-=8;P.hp=P.max;SF.heart();show('cone',1.4);save()}},
 async cork(){if(!has('lantern')){await say('Cork','You knew the password. So you are either a regular or a very good listener.','We have a problem in the cellar. A bottle got left open too long and now it is... upset. We call him Old Vinegar.','He is guarding something golden. Take this lantern. The cellar door is at the end of the bar.');await gotItem('lantern');return}
  return say('Cork',P.slices[2]?'Quiet down there for the first time in years. Root beer is on the house. For life.':'Cellar door, end of the bar. Roll the barrels onto the gold plates. If one gets stuck, come up and go back down.')},
 async gent(){return say('A man in a hat','I am not here. You are not here. The piano is definitely not here.','But if I WERE here, I would say this: when Old Vinegar fades away, stop swinging and keep moving.')},
 async gent2(){return say('A lady in a booth','Hold your swing until you flash, then let go. I learned that throwing darts.')},
 async oakley(){if(P.slices[5])return say('Ranger Oakley','The oak is quiet, the lights are on, and nobody has stolen a hot dog in an hour. You did that.');
  return say('Ranger Oakley','This is the Old Sentry. Over 250 years old, and it has stood through every storm.',got()>=5?'He is up there right now. When he dives, step aside. When he lands, let him have it. The pizza cutter knocks him down early.':'King Gulliver roosts up top. He will not bother with you until you have five slices. He is a snob.')},
 async market(){return say('Market Lady','Tomatoes! Basil! Tomatoes that LOOK like basil!',"Some folks hide things behind cracked rocks. If you ever get something that goes boom, look around Drake and Cincinnati.")},
 async tour(){return say('Lost Tourist','Excuse me, where is the beach? This says Panama City. I want Panama City Beach.','Across the bridge? A whole other city? Then what is all THIS water?')},
 async jog(){return say('Jogger','Fifteenth to the park... and back... every day... tell my family... I need... a slice.')},
 async kid(){return say('Kid with a kite','A gull ate my sandwich, my chips, and then my kite string. In that order.','There is a raft in the little cove off Beck. Something green is sitting on it.')},
 async dock(){return say('Dock Worker','That schooner is the Governor Stone, built in 1877. She is older than everybody here put together. Well, almost.')},
 async mow(){return say('Man with a mower','I only mow in straight lines. Folks say there is a pine at the top of 15th with a box under it. I never mow up there.')},
 async t_edge(){return say('Road crew sign','ROAD CLOSED. The rest of Panama City is still being built. Thank you for testing the beta.')},
 async t_lion(){return say('','The lion fountain. It looks like it wants a slice too.')},
 async t_kettle(){return say('','An old salt kettle. Long ago people here boiled the bay down for salt. No pasta was involved.')},
 async t_pelican(){return say('','The Pelican Tree. A storm killed the oak, so someone carved it into pelicans. They have never once stolen a french fry.')},
 async t_schooner(){return say('','The Governor Stone, 1877.')}
};
const hintAll=()=>clue()===3&&!P.f.pw?say('','You have all three parts: "The dough... rises... at midnight." Burgunbarrel is next door to the Slice House.'):null;
async function talkTo(k){if(busy&&!room)return;const f=TALK[k];if(f){SF.menu();await f();goalT=0}}
/* ---- doors ---- */
const KNOCK={randy:'The game is on. No seats left',gallery:'Closed for a new show',dip:'Sound check. Come back later',grill:'Back in five minutes',lodge:'You do not know the handshake',bernie:'Two hour wait. It is worth it',shrimp:'Kitchen opens at four',bay:'Nobody home',gas:'Pay at the pump',skip:'Table for one? Not tonight',gills:'Gone fishing',pantry:'Out back in the garden',bout:'You cannot afford the hats',clinic:'Do you have an appointment?',noodle:'Lunch rush. Try later',alison:'Closed Mondays. It is Monday',marina:'Back when the tide is',tacos:'Out of tacos. Disaster',school:'No school today!',church:'Choir practice'};
const KNOCKS=['Nobody home','No soliciting','A dog barks at you','We gave at the office','Wrong house, sweetie','Someone turns up the TV','Pizza? We did not order pizza'];
async function doorway(k){if(k==='burg'){if(P.f.pw)return enter('burg',8,10,'u');busy=1;pl.y+=3;SF.door();
   await say('','A sign says: CLOSED. NOTHING FUN IN HERE. GO AWAY. You can hear a piano.');
   if(!P.f.seenDoor){P.f.seenDoor=1;save()}const c=await ask('A slot slides open','Password?',['Say it','Um... wrong door']);if(c)return;
   const W=[['The cheese','The dough','The moon'],['rises','melts','sings'],['at noon','on Tuesday','at midnight']],R1=[1,0,2];let ok=1;const said=[];for(let i=0;i<3;i++){const o=await ask('A slot slides open',i?said.join(' ')+'...':'Go on.',W[i].map((w,j)=>P.f['w'+i]&&j===R1[i]?w+' ★':w));said.push(W[i][o]);if(o!==R1[i])ok=0}
   if(!ok)return say('A slot slides open',`"${said.join(' ')}"? Cute. No.`,clue()<3?'Ask around. A fisherman on the park pier, the museum, and the ice cream shop all hear things.':'The slot slides shut.');
   P.f.pw=1;SF.secret();save();await say('A slot slides open',`"${said.join(' ')}." Welcome to Burgunbarrel. Wipe your feet.`);return enter('burg',8,10,'u')}
 const R=ROOMS[ENTER[k]].m;let dx=R[R.length-1].indexOf('D')+1;enter(ENTER[k],dx,R.length-1,'u')}
async function cellarDoor(){pl.x-=6;if(!has('lantern'))return say('Cork','Whoa. Not down there without talking to me first.');enter('cellar',2.5,2,'d')}

/* ================= setting the scene ================= */
function setupRoom(id){const n=(k,x,y,nme,f,o)=>npc(k,x,y,nme,f,o);
 if(id==='slice'){n('marge',5,2,'Marge','marge',{mark:()=>!P.f.intro||got()===6&&!P.f.end});n('benny',9,2,'Benny','benny',{s:'shop'})}
 if(id==='burg'){n('cork',5,2,'Cork','cork',{mark:()=>!has('lantern')});n('gent',12,5,'A man in a hat','gent',{d:'l'});n({sk:'#c88858',hr:'#481c18',top:'#a83048',dress:1,long:1},4,7,'A lady in a booth','gent2',{d:'l'})}
 if(id==='moon')n('skip',3,2,'Skip','skip',{mark:()=>!has('kayak')&&(!P.f.padq||padN()===3)});if(id==='mocha')n('jo',3,2,'Java Jo','jo',{mark:()=>!P.f.cof1});if(id==='blues')n('sunny',4,2,'Sunny','sunny',{mark:()=>!P.f.w2});if(id==='hunch')n('shuck',4,2,'Shuck','shuck',{mark:()=>has('oyster')});if(id==='museum')n('ink',7,2,'Miss Inkwell','ink',{mark:()=>!P.f.w1});
 if(id==='cellar'){const H=room.obs.find(o=>o.k==='H');if(P.f.olive)H.open=1;const done=P.slices[2]||P.f.b2;for(let i=0;i<4;i++)mk('bug',2+i%3,4+i,{pack:0});for(const[x,y]of[[9,2],[12,7],[8,5]])mk('bug',x,y);if(!done)for(const[x,y]of[[18,6],[21,3],[20,7],[18,2]])mk('crab',x,y,{pack:2});
  if(P.f.b2&&!P.slices[2])PK.push({x:26*T,y:6*T,k:'slice',n:2,t:1e9,vy:0,z:0});gates(done?[1,1,1]:[0,0,0])}}
const GT=[[5,3],[16,3],[23,5]];let gateS=[0,0,0];
function gates(v){gateS=v;v.forEach((o,i)=>{if(o)openGate(i,1)})}
function openGate(i,q){const[x,y]=GT[i],o=room.obs.find(o=>o.k==='G'&&o.x===x&&o.y===y);if(!o)return;room.obs.splice(room.obs.indexOf(o),1);room.s[y*room.w+x]=0;gateS[i]=1;if(!q){SF.secret();puff(x*T+8,y*T+8,['#e0e8ec','#98a0a8'],10);say1('A gate opens',1.8)}}
function setBugs(){if(P.f.bugq&&!P.f.bike)for(let i=0;i<7;i++)if(E.filter(e=>e.q).length<Math.min(7,7-bugN()+1))mk('bug',122+(i*5)%14,223+(i*3)%11,{q:1,gone(){P.f.bugs=bugN()+1;if(P.f.bugs<=6)float(pl.x,pl.y-28,P.f.bugs+' of 6','#f8d048');if(P.f.bugs===6){SF.secret();say1('Go tell Dex')}goalT=0}})}
function setPads(){if(P.f.padq&&!has('kayak'))PADDLE.forEach(([x,y],i)=>{if(!P.f['pad'+i]&&!PK.some(q=>q.pad===i))PK.push({x:x*T+8,y:y*T+12,k:'paddle',pad:i,t:1e9,vy:0,z:0})})}
function setupTown(){SPAWN.forEach(s=>{s.e=null;s.at=0});street='';for(let i=-1;i<=1;i++)if((OB.get((OAK.y-9)*WW+OAK.x+i)||{}).seal)unob(OAK.x+i,OAK.y-9);sealed=0;
 npc('dex',130,218,'Dex','dex',{mark:()=>!P.f.bike&&(!P.f.bugq||bugN()>=6)});npc('red',21,268,'Captain Red','red',{mark:()=>has('coffee')});npc('pearl',176,228,'Miss Pearl','pearl',{mark:()=>has('sauce')});npc('walt',144,337,'Walt','walt',{mark:()=>!P.f.w0});npc('oak',119,306,'Ranger Oakley','oakley');
 npc({sk:'#e8b088',hr:'#a83820',top:'#f0a028',dress:1,hat:'sun',hc:'#48a058',long:1},116,286,'Market Lady','market');
 const w=(x,y,l,n,f)=>npc(l,x,y,n,f,{walk:1});w(76,262,{sk:'#f8c8b0',hr:'#e0a040',hat:'sun',hc:'#e84870',top:'#f8f0a0',pt:'#e84870',glass:1},'Lost Tourist','tour');w(107,170,{sk:'#a86840',hr:'#201818',hat:'beanie',hc:'#f0f0f0',top:'#e84870',pt:'#282838'},'Jogger','jog');w(96,46,{sk:'#e8b088',hr:'#c87830',top:'#4888d8',pt:'#c8a060'},'Kid with a kite','kid');w(40,276,{sk:'#8c5434',hr:'#201818',hat:'cap',hc:'#f0a020',top:'#58707c',pt:'#383848'},'Dock Worker','dock');w(36,66,{sk:'#e8a888',hr:'#d8d0c8',hat:'cap',hc:'#48784c',top:'#e8e0c8',pt:'#5c7048'},'Man with a mower','mow');
 setBugs();setPads();for(const n of [0,1,3,5])if(P.f['b'+n]&&!P.slices[n]){const p={0:[64,137],1:[160,152],3:[18,230],5:[122,322]}[n];PK.push({x:p[0]*T+8,y:p[1]*T+8,k:'slice',n,t:1e9,vy:0,z:0})}}
function applySave(){for(const o of OB.values())if(o.k==='chest')o.open=P.f['h_'+o.item]?1:0;if(P.f.pier)for(let q=12;q<25;q++)if((OB.get(240*WW+q)||{}).k==='crack')unob(q,240);for(const k in P.f){const m=/^c(\d+)_(\d+)$/.exec(k);if(m)unob(+m[1],+m[2])}}
/* wild life by neighborhood */
wild('bug',30,40,5,14);wild('bug',64,30,4,12);wild('bug',62,95,5,14);wild('bug',30,95,4,12);wild('gull',92,50,2,5);wild('gull',94,40,2,8);wild('bug',125,40,3,10);wild('coon',152,40,3,12);wild('bug',185,35,4,12);wild('coon',185,60,3,12);wild('bug',152,100,4,12);wild('coon',186,105,3,12);wild('coon',56,136,2,5);wild('coon',72,138,2,5);wild('crab',70,160,4,8);wild('crab',75,152,3,8);wild('gull',92,160,2,8);wild('crab',116,165,3,5);wild('gator',140,150,2,12);wild('gator',180,155,2,12);wild('gator',130,165,1,8);wild('gull',50,235,2,10);wild('crab',18,256,3,6);wild('gull',90,226,1,4);wild('coon',150,220,3,10);wild('bug',185,215,4,12);wild('coon',188,240,2,8);wild('bug',152,264,3,8);wild('gull',156,296,2,5);wild('gull',72,300,2,5);wild('crab',68,300,5,14);wild('crab',90,330,4,8);wild('gull',125,296,2,8);wild('crab',122,336,4,14);wild('bug',185,310,4,12);wild('coon',160,320,2,8);

/* ================= the story clock ================= */
let sealed=0;
function story(dt){P.time+=dt;if(busy)return;const x=pl.x/T,y=pl.y/T;
 if((goalT-=dt)<=0){goalT=.5;GOAL=goal()}
 if(!room){
  if(!boss){if(!P.f.b0&&has('peel')&&Math.hypot(x-WOOD.x-.5,y-WOOD.y)<3.6)startBoss('coonK',WOOD.x,WOOD.y-3);
   else if(!P.f.b1&&Math.hypot((x-160.5)/9,(y-150)/6.4)<.86&&!pl.boat)startBoss('gatorK',x>160?153:167,151);
   else if(!P.f.b3&&x>12&&x<25&&y<236&&y>214&&!pl.boat)startBoss('crabK',18,220);
   else if(!P.f.b5&&got()>=5&&Math.hypot(x-OAK.x-.5,y-OAK.y)<6.2){for(let i=-1;i<=1;i++)if(free(OAK.x+i,OAK.y-9))ob(OAK.x+i,OAK.y-9,'hedge',{seal:1});sealed=1;startBoss('king',OAK.x,OAK.y-5)}}
  else if(boss.k!=='king'&&dist(boss,pl)>260){E.splice(E.indexOf(boss),1);boss=null;SH.length=0;Mus.play('main');say1('You got away')}
  if(sealed&&!boss&&P.f.b5){sealed=0;for(let i=-1;i<=1;i++)unob(OAK.x+i,OAK.y-9)}
  for(let i=PK.length-1;i>=0;i--){const q=PK[i];if(q.k==='paddle'&&Math.hypot(q.x-pl.x,q.y-pl.y)<15){PK.splice(i,1);P.f['pad'+q.pad]=1;SF.item();show('paddle',1.5);busy=1;later(.9,()=>say('',`A lost paddle! ${padN()} of 3.`+(padN()===3?' Take them to Moonjammers.':'')).then(save));break}}}
 else if(room.id==='cellar'){for(const o of room.obs)if(o.ft>0)o.ft-=dt;if(!gateS[0]&&!E.some(e=>e.pack===0))openGate(0);if(!gateS[1]){const o=room.obs.filter(o=>o.k==='o');if(o.every(p=>room.obs.some(b=>b.k==='B'&&b.x===p.x&&b.y===p.y&&!(b.ft>0))))openGate(1)}if(!gateS[2]&&gateS[1]&&!E.some(e=>e.pack===2))openGate(2);
  if(!boss&&!P.f.b2&&x>24.4)startBoss('ghost',26,3)}}
/* where should the arrow point? */
const doorOf=k=>({x:NB[k].x+NB[k].door,y:NB[k].y+NB[k].h});
const QPOS={0:()=>({x:64,y:133}),
 1:()=>has('kayak')?{x:160,y:150}:!P.f.padq||padN()===3?doorOf('moon'):(()=>{const i=[0,2,1].find(i=>!P.f['pad'+i]);return{x:PADDLE[i][0],y:PADDLE[i][1]}})(),
 2:()=>P.f.pw||clue()===3?doorOf('burg'):!P.f.w1?doorOf('museum'):!P.f.w2?doorOf('blues'):{x:144,y:337},
 3:()=>has('bomb')?{x:18,y:P.f.pier?230:242}:{x:64,y:133},
 4:()=>has('coffee')?{x:21,y:268}:has('oyster')?doorOf('hunch'):has('sauce')?{x:176,y:228}:doorOf('mocha'),
 5:()=>({x:122,y:312}),bike:()=>P.f.bugq&&bugN()<6?{x:127,y:228}:{x:130,y:218},home:()=>doorOf('slice')};
const QHINT={0:()=>'Into the trees at 13th Street, just west of Beck. When he shakes, get out of the way. When he is dizzy, swing.',
 1:()=>has('kayak')?'Paddle out from the shore of Lake Ware. When Earl opens wide, sidestep.':P.f.padq?`Find Skip's paddles: ${padN()} of 3. Playground in Truesdell Park, school field, beach past the condos.`:'You need a boat. Try Moonjammers, on Beck at 11th Court.',
 2:()=>P.f.pw?has('lantern')?'Down the cellar stairs at the end of the bar.':'You are in! Talk to Cork behind the bar.':clue()===3?'You know the password: The dough rises at midnight. Go knock.':`You need the password. ${clue()} of 3 parts. The museum, the ice cream shop and a fisherman on the park pier all hear things.`,
 3:()=>has('bomb')?P.f.pier?'Straight up the pier. Flour in his eyes, or let him run into a wall, then swing.':'Broken concrete blocks the marina pier. Drop a flour bomb on it.':'Broken concrete blocks the pier. The raccoons in the woods have something that goes boom.',
 4:()=>has('coffee')?'Take the coffee to Captain Red on the marina pier.':has('oyster')?"Take the oysters to Hunch's, the yellow place at Beck and 12th.":has('sauce')?'Take the hot sauce to Miss Pearl, purple house on Wilmont Avenue.':'Stop by Mocha Vida on 10th Street, next to the park. They need a hand.',
 5:()=>got()>=5?'Step into the ring of hedges around the Old Sentry oak. Hit him when he lands.':'He only shows up once you have the other five slices.'};
const qOpen=k=>k==='bike'?!P.f.bike:k==='home'?got()===6&&!P.f.end:!P.slices[k]&&(+k!==5||got()>=5);
function goal(){if(!P.f.intro)return null;const t=P.track!==''&&qOpen(P.track)?P.track:null;const k=t!==null?t:got()===6?(P.f.end?null:'home'):[0,4,2,1,3,5].find(qOpen);if(k==null)return null;const g=QPOS[k]();return Object.assign({k},g)}

/* ================= menus ================= */
let tab='bag';
function openMenu(t){if(mode!=='play'||DL||busy)return;mode='menu';for(const k in K)K[k]=0;SF.menu();save();$('menu').hidden=false;tabTo(t||tab)}
function closeMenu(){$('menu').hidden=true;mode='play';for(const k in press)press[k]=0;SF.menu();goalT=0}
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
function tabTo(t){tab=t;for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);const m=$('mb');m.replaceChildren();m.className='scroll '+t;
 if(t==='map'){const W=Math.min(m.clientWidth-4,560)||320,s=Math.max(2,Math.ceil(W/WW*2)/2),c=cv(WW*s,WH*s),x=c.getContext('2d');c.style.width=WW*s+'px';x.imageSmoothingEnabled=false;x.drawImage(townMap(),0,0,WW*s,WH*s);x.textAlign='center';
   const lab=(a,b,q,col,z)=>{x.font=`${z||17}px Pix,sans-serif`;x.lineWidth=4;x.lineJoin='round';x.strokeStyle='rgba(20,12,20,.85)';x.strokeText(q,a*s,b*s);x.fillStyle=col||'#fff';x.fillText(q,a*s,b*s)};
   for(const[a,b,q]of[[60,12,'W 15th St'],[60,73,'W 14th St'],[184,73,'W 14th St'],[152,130,'W 13th St'],[184,195,'W 12th St'],[184,256,'W 11th St'],[184,281,'W 10th St'],[184,309,'W 9th St'],[155,155,'Lake Ware'],[45,215,'Marina'],[30,150,'St. Andrews Bay'],[121,300,'The park']])lab(a,b,q,'#fff4d8');
   x.save();x.translate(110*s,100*s);x.rotate(-Math.PI/2);x.font='20px Pix,sans-serif';x.lineWidth=4;x.strokeStyle='rgba(20,12,20,.85)';x.strokeText('Beck Avenue',0,5);x.fillStyle='#f8d048';x.fillText('Beck Avenue',0,5);x.restore();
   for(const[k,q]of[['slice','Slice House'],['moon','Moonjammers'],['mocha','Mocha Vida'],['blues','Blues'],['hunch',"Hunch's"],['museum','Museum']]){const b=NB[k],R1=b.x>108||k==='blues',a=R1?b.x+b.w+2:b.x-2;x.textAlign=R1?'left':'right';lab(a,b.y+b.h/2+1,q,'#ffd0b8',16)}if(P.f.seenDoor||P.f.pw){x.textAlign='right';lab(95,231,'Burgunbarrel','#e0a8c0',16)}x.textAlign='center';
   for(let i=0;i<6;i++)if(qOpen(i)){const g=QPOS[i]();x.drawImage(icon('slice'),g.x*s-10,g.y*s-12,20,20)}
   const g=goal();if(g){x.strokeStyle='#f8d048';x.lineWidth=3;x.beginPath();x.arc(g.x*s,g.y*s-1,15,0,TAU);x.stroke()}
   const px=(room?pl.ox:pl.x)/T,py=(room?pl.oy:pl.y)/T;x.fillStyle='#fff';x.beginPath();x.arc(px*s,py*s,8,0,TAU);x.fill();x.fillStyle='#d8301c';x.beginPath();x.arc(px*s,py*s,5.5,0,TAU);x.fill();
   m.appendChild(c);m.scrollTop=py*s-m.clientHeight/2;m.scrollLeft=px*s-m.clientWidth/2;c.setAttribute('role','img');c.setAttribute('aria-label','Map of Beck Avenue from 15th Street to the park');return}
 if(t==='bag'){const g=goal();const h=el('h3','',`The Golden Pie: ${got()} of 6`);m.appendChild(h);const L=el('div','qs');
   const row=(k,name,hint,done)=>{const b=el('button','q'+(done?' done':'')+(g&&String(g.k)===String(k)?' on':''));b.type='button';const i=el('i');i.style.backgroundImage=`url(${iconURL(k==='bike'?'bike':'slice')})`;const s=el('span');s.append(el('b','',name),el('small','',done?'Found it.':hint));b.append(i,s);if(!done&&P.f.intro)b.onclick=()=>{if(!qOpen(k)){say1('Not yet');return}P.track=k;SF.menu();tabTo('bag')};else b.disabled=true;L.appendChild(b)};
   if(got()===6&&!P.f.end)row('home','Bring it home','Take the whole pie to Marge at the Slice House.');for(const k of[0,4,2,1,3,5])row(k,BLURB[k][0],P.f.intro?QHINT[k]():BLURB[k][1],P.slices[k]);if(P.f.intro)row('bike',"Dex's bug problem",P.f.bugq?`Squash palmetto bugs in the lot by 11th Court: ${Math.min(6,bugN())} of 6.`:'A kid on 11th Court is stuck on a curb. He has a bike.',P.f.bike);m.appendChild(L);return}
 const it=el('div','grid');for(const k of P.items){const d=el('div','it');const i=el('i');i.style.backgroundImage=`url(${iconURL(k)})`;d.append(i,el('b','',(ITEMN[k]||[k])[0]),el('small','',(ITEMN[k]||[,''])[1]));it.appendChild(d)}if(!P.items.length)it.appendChild(el('p','','Nothing yet. Talk to Marge.'));
 m.append(el('h3','','What you carry'),it,el('h3','',`Toppings: ${Object.keys(P.tops).length} of 15`));const tg=el('div','tops');for(const k in TOPS){const d=el('div',P.tops[k]?'':'no');const i=el('i');i.style.backgroundImage=`url(${iconURL(k)})`;d.append(i,el('small','',P.tops[k]?TOPS[k]:'???'));tg.appendChild(d)}m.appendChild(tg);
 const co=document.body.classList.contains('touch')?'Drag on the left side to walk. A talks, opens and swings. B uses your item.':'Arrows or WASD to walk. Space talks, opens and swings. X uses your item, C switches it. M opens the map.';m.append(el('h3','','Controls'),el('p','',co+' Hold the swing button until you flash, then let go to spin.'))}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){SF.menu();tabTo(b.dataset.t)}});$('res').onclick=closeMenu;$('quit').onclick=()=>{save();$('menu').hidden=true;title()};
$('bm').onclick=()=>openMenu('bag');$('bmap').onclick=()=>openMenu('map');for(const b of document.querySelectorAll('.snd'))b.onclick=()=>{setMute(!Snd.muted)};

/* ================= beginning and end ================= */
async function ending(){await say('Marge','Is that... all six? Set it down. Gently. GENTLY.','Look at that. Not one bite out of it. You are a better person than I am.','Everybody! The Golden Pie is back! Six slices, who is hungry?','And you. First slice is yours. It was always going to be.');P.f.end=1;save();SF.big();busy=1;fadeTo=()=>{busy=0;mode='end';const m=Math.floor(P.time/60),n=Object.keys(P.tops).length;$('es').textContent=`${m} minute${m===1?'':'s'} on Beck Avenue`;$('et').textContent=`${n} of 15 toppings, ${P.tips} tips in the jar`+(P.deaths?`, and ${P.deaths} ride${P.deaths===1?'':'s'} home on a hand truck.`:', and never once carried home.');$('end').hidden=false;$('eg').focus()}}
$('eg').onclick=()=>{$('end').hidden=true;mode='play';fade=1;Mus.play('main')};
let look=0;function title(){mode='title';boss=null;room=null;E=[];PK=[];SH=[];BM=[];pl={x:-999,y:-999,d:'d',hide:1};Mus.play('');$('ttl').hidden=false;$('ui').hidden=true;const s=store.get(SAVE);$('cont').hidden=!s;$('go').textContent=s?'New game':'Play';$('go').classList.toggle('pri',!s);const p=$('looks');p.replaceChildren();LOOKS.forEach((l,i)=>{const b=el('button');b.type='button';b.setAttribute('aria-label','Hero '+(i+1));b.setAttribute('aria-pressed',i===look);b.style.backgroundImage=`url(${person(l,'d',0).toDataURL()})`;b.onclick=()=>{look=i;SF.menu();for(const q of p.children)q.setAttribute('aria-pressed',q===b)};p.appendChild(b)})}
function begin(save0){P=save0;pl={x:P.x,y:P.y,d:P.d||'d',inv:0,kx:0,ky:0,an:0,ox:P.x,oy:P.y};$('ttl').hidden=true;$('ui').hidden=false;mode='play';busy=0;fade=1;boss=null;E=[];PK=[];SH=[];BM=[];FX=[];LATER.length=0;applySave();btns();goalT=0;cam.x=cam.y=-1e4;Snd.on();
 if(P.room&&ROOMS[P.room]&&P.room!=='cellar'){room=buildRoom(P.room);pl.x=P.rx;pl.y=P.ry;setupRoom(P.room);Mus.play(room.def.song)}else if(P.room==='cellar'){room=buildRoom('burg');pl.x=13*T;pl.y=3*T;setupRoom('burg');Mus.play('cellar')}else{room=null;setupTown();Mus.play('main');if(solid(Math.floor(pl.x/T),Math.floor((pl.y-3)/T))===1){const d=doorOf('slice');pl.x=d.x*T+8;pl.y=d.y*T+12}}
 fit();if(!P.f.intro)later(.7,()=>{pl.d='u';talkTo('marge')})}
let sure=0;$('go').onclick=()=>{if(store.get(SAVE)&&!sure){sure=1;$('go').textContent='Start over? Tap again';setTimeout(()=>{sure=0;if(mode==='title')$('go').textContent='New game'},3000);return}sure=0;location.hash='';resetWorld();begin(fresh(look))};
$('cont').onclick=()=>{let s=null;try{s=JSON.parse(store.get(SAVE))}catch(e){}if(!s||s.v!==1){store.del(SAVE);return title()}begin(Object.assign(fresh(0),s))};
/* a new game needs the rocks and chests back the way they were */
const FIRST=[...OB].filter(([,o])=>o.k==='crack'||o.k==='chest').map(([i,o])=>[i,o]);function resetWorld(){for(const[i,o]of FIRST){o.open=0;if(!OB.has(i)){OB.set(i,o);SOL[i]=1}}}
setMute(Snd.muted);fit();title();requestAnimationFrame(frame);
