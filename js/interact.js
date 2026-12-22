// Interact: ordinary things you do with your hands and body, each taking a moment
// with its own animation: opening doors, going into halls, the mall, the bookshop
// and Balme Library, sitting on benches and chairs, climbing stairs, buying food,
// eating, drinking, your bag, ATMs, charging your phone and knocking on doors.

/* ---------- actions that take time ---------- */
function doAct(k,d,o){o=o||{};player.act={k,t:0,d,lock:o.lock!==false,fn:o.fn||null,tick:o.tick||null}}
function actTick(dt){const a=player.act;if(!a)return;a.t+=dt;if(a.tick)a.tick(a,dt);if(player.act===a&&a.t>=a.d){player.act=null;if(a.fn)a.fn()}}
function busy(){return !!(player.act&&player.act.lock)}
function faceTo(x,y){player.a=Math.atan2(y-player.y,x-player.x)}

/* ---------- solids added after the map was built ---------- */
function addSolid(s){s.id=solids.length;s.q=0;solids.push(s);const b=s.r?{x:s.cx-s.r,y:s.cy-s.r,w:2*s.r,h:2*s.r}:s;
 for(let gx=Math.floor(b.x/G);gx<=Math.floor((b.x+b.w)/G);gx++)for(let gy=Math.floor(b.y/G);gy<=Math.floor((b.y+b.h)/G);gy++){const k=gx*1000+gy;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s)}return s}

/* ---------- benches around campus ---------- */
const benches=[];
{const r=rngOf(77),near=['commonwealth','volta','legon','akuafo','sarbah','jqb','nblock','bush','market','econ','stats','jubilee','ish','mall','hospital','oval','pent','cedi','registry','limann','kwapong','sey','aka'];
 for(const k of near){const p=P[k];if(!p)continue;let made=0;
  for(let i=0;i<40&&made<(k==='jqb'||k==='market'?2:1);i++){const ang=r()*6.283,d=55+r()*60,x=p.x+Math.cos(ang)*d,y=p.y+Math.sin(ang)*d;
   if(x<WX+40||y<40||x>W-40||y>H-40||!free(x,y,26)||onRoad(x,y,22)||hillZone(x,y))continue;if(benches.some(b=>Math.hypot(b.x-x,b.y-y)<70))continue;
   if(segs.some(s=>s.r.n==='J. B. Danquah Avenue'&&segDist(x,y,s)<s.w/2+72))continue; // keeps the paved footway beside the avenue clear
  if(MIS.some(m=>Math.hypot(m.at.x-x,m.at.y-y)<60))continue;
   // face the nearest path so people sit looking out
   const q=nearestRoad(x,y),a=Math.round(Math.atan2(q.y-y,q.x-x)/(Math.PI/2))*(Math.PI/2),hor=Math.abs(Math.cos(a))<.5;
   const b={x,y,a,w:hor?34:12,h:hor?12:34,occ:null,seatH:8.2,bench:1};b.sx=x-b.w/2;b.sy=y-b.h/2;
   addSolid({x:b.sx,y:b.sy,w:b.w,h:b.h});benches.push(b);made++}}}
for(const[x,z,a,h,white]of BGROUND.benches){const q=BGROUND.at(x,z),hor=Math.abs(Math.cos(a))<.5,b={x:q[0],y:q[1],a,w:hor?34:12,h:hor?12:34,occ:null,seatH:8.2,bench:1,z:h,white};b.sx=b.x-b.w/2;b.sy=b.y-b.h/2;addSolid({x:b.sx,y:b.sy,w:b.w,h:b.h});benches.push(b)}
function seatSpot(b){return{x:b.x+Math.cos(b.a)*4,y:b.y+Math.sin(b.a)*4}}

/* ---------- inside buildings ---------- */
// Each kind of building has one room layout, placed east of the campus where you can't see it.
const INX=W+900;
const ROOMS={hall:{x:INX,y:200,w:560,h:440},mall:{x:INX,y:900,w:680,h:480},shop:{x:INX,y:1600,w:360,h:300},lib:{x:INX,y:2100,w:560,h:400}};
const tplOf=k=>HALLS.includes(k)?'hall':k==='mall'?'mall':k==='bookshop'?'shop':k==='balme'?'lib':null;
const IN={};
// local layout pieces. walls: [x,y,w,h,height,colour]; things that use E or F carry kind and a label.
function lay(){const L={};
 const wallsOf=(w,h)=>[[0,0,w,8],[0,h-8,w,8],[0,0,8,h],[w-8,0,8,h]];
 // halls: lobby and porter downstairs, stairs on the right, rooms upstairs
 L.hall={walls:[...wallsOf(560,440),[8,236,432,8,40],[440,244,8,146,40],[8,122,82,8],[120,122,75,8],[225,122,105,8],[360,122,105,8],[495,122,57,8],[140,8,6,114],[275,8,6,114],[410,8,6,114]],
  floor:'#c9b79a',wall:'#efe6d2',up:{y:244,z:40,sx:448,sw:104,sy0:420,sy1:252},
  solids:[[40,300,130,30,'desk']],exit:{x:280,y:416},
  doors:[{x:105,y:126,w:30,room:0},{x:210,y:126,w:30,room:1,friend:'b'},{x:345,y:126,w:30,room:2,friend:'c'},{x:480,y:126,w:30,room:3}],
  seats:[{x:24,y:330,a:0,h:8.2,bench:1},{x:24,y:380,a:0,h:8.2,bench:1},{x:114,y:48,a:-Math.PI/2,h:8.6,z:40,mine:1}],
  bed:{x:14,y:14,w:44,h:76,z:40},desk:{x:92,y:12,w:44,h:22,z:40},socket:{x:132,y:64,z:40,mine:1,label:'Charge your phone at your desk'},
  people:[{x:105,y:284,a:Math.PI/2,role:'porter',n:'Mr Tetteh',L:{sex:'m',top:'shirt',topCol:'#2c3e50',hair:'fade',beard:'goatee',glasses:false}}],
  label:'porter'};
 L.mall={walls:wallsOf(680,480),floor:'#e5e7eb',wall:'#f3f4f6',exit:{x:340,y:456},
  solids:[[40,80,260,18,'shelf'],[40,160,260,18,'shelf'],[40,240,260,18,'shelf'],[360,330,90,28,'till'],[520,40,140,26,'counter'],[540,170,28,28,'table'],[620,170,28,28,'table'],[540,290,28,28,'table'],[620,290,28,28,'table']],
  shelf:[{x:80,y:110,n:'Bread',p:12,h:30,e:2},{x:170,y:110,n:'Biscuits',p:6,h:12,e:3},{x:260,y:110,n:'Milo sachets',p:9,h:8,e:10,dr:1},{x:80,y:190,n:'Bottled water',p:3,h:2,e:6,dr:1},{x:170,y:190,n:'Groundnuts',p:5,h:14,e:4},{x:260,y:190,n:'Power bank',p:85,k:'power'},{x:80,y:270,n:'Malt drink',p:10,h:6,e:12,dr:1},{x:170,y:270,n:'Meat pie',p:15,h:28,e:3},{x:260,y:270,n:'Notebook',p:8,k:'book'}],
  till:{x:405,y:372},atm:{x:22,y:400},food:{x:590,y:80},kiosk:{x:300,y:440,price:3},
  seats:[{x:554,y:150,a:Math.PI/2,h:8.6},{x:554,y:212,a:-Math.PI/2,h:8.6},{x:634,y:150,a:Math.PI/2,h:8.6},{x:634,y:212,a:-Math.PI/2,h:8.6},{x:554,y:270,a:Math.PI/2,h:8.6},{x:554,y:332,a:-Math.PI/2,h:8.6},{x:634,y:270,a:Math.PI/2,h:8.6},{x:634,y:332,a:-Math.PI/2,h:8.6}],
  people:[{x:405,y:318,a:Math.PI/2,role:'cashier',n:'Cashier',L:{sex:'f',top:'polo',topCol:'#c0392b',hair:'bun'}},{x:590,y:28,a:Math.PI/2,role:'server',n:'Server',L:{sex:'m',top:'polo',topCol:'#f59e0b',hair:'fade'},apron:1},{x:634,y:150,sit:1,a:Math.PI/2},{x:554,y:332,sit:1,a:-Math.PI/2,act:'phone'}]};
 L.shop={walls:wallsOf(360,300),floor:'#d6c7a8',wall:'#f2ead7',exit:{x:180,y:276},
  solids:[[20,40,22,180,'shelf'],[90,40,22,180,'shelf'],[200,60,120,24,'till']],
  shelf:[{x:58,y:80,n:'Past questions booklet',p:25,k:'book',ac:6},{x:58,y:170,n:'Notebook',p:8,k:'book'},{x:128,y:120,n:'Ghanaian novel',p:35,k:'book',fun:1}],
  till:{x:260,y:104},people:[{x:260,y:46,a:Math.PI/2,role:'cashier',n:'Bookseller',L:{sex:'f',top:'shirt',topCol:'#5b83c6',hair:'braids',glasses:true}}]};
 L.lib={walls:wallsOf(560,400),floor:'#b98d5e',wall:'#ece3cf',exit:{x:280,y:376},
  solids:[[60,70,100,40,'table'],[230,70,100,40,'table'],[400,70,100,40,'table'],[60,200,100,40,'table'],[230,200,100,40,'table'],[400,200,100,40,'table'],[200,320,160,24,'desk'],[8,8,20,384,'books'],[532,8,20,384,'books']],
  seats:[],sockets:[],people:[{x:280,y:306,a:Math.PI/2,role:'librarian',n:'Librarian',L:{sex:'f',top:'dress',topCol:'#7c3aed',hair:'bun',glasses:true}}]};
 for(const t of[[60,70],[230,70],[400,70],[60,200],[230,200],[400,200]]){const[x,y]=t;for(const cx of[x+25,x+75]){L.lib.seats.push({x:cx,y:y-12,a:Math.PI/2,h:8.6,study:1},{x:cx,y:y+52,a:-Math.PI/2,h:8.6,study:1})}L.lib.sockets.push({x:x+50,y:y+20,label:'Charge your phone at this table'})}
 L.lib.people.push({x:85,y:58,sit:1,a:Math.PI/2,act:'read'},{x:305,y:252,sit:1,a:-Math.PI/2,act:'read'},{x:425,y:122,sit:1,a:-Math.PI/2,act:'phone'});
 return L}
const LAY=lay();
// turn the local layouts into world positions and solids
for(const k in LAY){const L=LAY[k],o=ROOMS[k],X=x=>o.x+x,Y=y=>o.y+y;const I={k,o,L,solids:[],seats:[],doors:[],people:[]};
 for(const w of L.walls)I.solids.push({x:X(w[0]),y:Y(w[1]),w:w[2],h:w[3],wall:1,hgt:w[4]});
 for(const s of L.solids||[])I.solids.push({x:X(s[0]),y:Y(s[1]),w:s[2],h:s[3],kind:s[4]});
 if(L.bed)I.solids.push({x:X(L.bed.x),y:Y(L.bed.y),w:L.bed.w,h:L.bed.h,kind:'bed'});if(L.desk)I.solids.push({x:X(L.desk.x),y:Y(L.desk.y),w:L.desk.w,h:L.desk.h,kind:'desk'});
 for(const s of L.seats||[])I.seats.push(Object.assign({},s,{x:X(s.x),y:Y(s.y),seatH:s.h,occ:null}));
 for(const d of L.doors||[])I.doors.push(Object.assign({},d,{x:X(d.x),y:Y(d.y),open:0,want:0}));
 I.exit={x:X(L.exit.x),y:Y(L.exit.y)};
 for(const p of L.people||[]){const q={x:X(p.x),y:Y(p.y),a:p.a,z:0,hash:p.x|0,role:p.role,name:p.n,indoor:k,inside:1,pose:p.sit?'sit':null,seatH:8.6,act:p.act?{k:p.act,t:0,d:1e9}:null};
  q.look=p.L?Object.assign(randLook(rngOf(p.x*7+p.y),p.L.sex),p.L):randLook(rngOf(p.x*13+p.y*3),Math.random()<.5?'f':'m');if(p.apron)q.look.apron=1;q.look.bag='none';q.c=q.look.topCol;I.people.push(q)}
 for(const q of I.people)if(q.pose==='sit'){const st0=I.seats.find(s=>Math.hypot(s.x-q.x,s.y-q.y)<4);if(st0)st0.occ=q}
 IN[k]=I}
function inRoom(x,y){for(const k in ROOMS){const o=ROOMS[k];if(x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)return IN[k]}return null}
// Floors match the visible room geometry; each stair tread uses its rendered top.
function zAt(x,y){const I=inRoom(x,y);if(!I)return surfaceHeightAt(x,y);if(I.k!=='hall')return .8;const u=I.L.up,lx=x-I.o.x,ly=y-I.o.y;
 if(ly<u.y)return u.z;
 if(lx>=u.sx&&lx<=u.sx+u.sw&&ly>=u.sy1&&ly<=u.sy0){const n=12,depth=(u.sy0-u.sy1)/n,i=Math.min(n-1,Math.floor((u.sy0-ly)/depth));return(i+1)*u.z/n}
 return .8}
function inCollide(o,r){const I=inRoom(o.x,o.y)||(player.ins&&IN[player.ins.t]);if(!I)return collide(o,r);let hit=0;
 const list=I.solids.concat(I.doors.filter(d=>d.open<.6).map(d=>({x:d.x-d.w/2,y:d.y-4,w:d.w,h:8})));
 for(const s of list){if(s.kind==='bed'||s.kind==='desk'){const z=zAt(s.x+1,s.y+1);if(Math.abs(z-(o.z||0))>20)continue}
  const px=clamp(o.x,s.x,s.x+s.w),py=clamp(o.y,s.y,s.y+s.h),dx=o.x-px,dy=o.y-py,d=Math.hypot(dx,dy);
  if(d<r){hit++;if(d>.001){o.x+=dx/d*(r-d);o.y+=dy/d*(r-d)}else{const l=o.x-s.x,ri=s.x+s.w-o.x,t=o.y-s.y,bo=s.y+s.h-o.y,m=Math.min(l,ri,t,bo);if(m===l)o.x=s.x-r;else if(m===ri)o.x=s.x+s.w+r;else if(m===t)o.y=s.y-r;else o.y=s.y+s.h+r}}}
 // you can't step off the upstairs floor except by the stairs
 if(I.k==='hall'){const u=I.L.up,lx=o.x-I.o.x,ly=o.y-I.o.y;if((o.z||0)>30&&ly>u.y-2&&lx<u.sx){o.y=I.o.y+u.y-2;hit++}}
 return hit}
function inFree(x,y,r){const o={x,y,z:player.z};return !inCollide(o,r)}

/* ---------- doors: going in and out ---------- */
const ENTERABLE=[...HALLS,'mall','bookshop','balme'].filter(k=>P[k]&&BK[k]);
// where each building's door sits on its wall (the 3D view hangs a door there that swings open)
const DOORS={};
for(const k of ENTERABLE){const b=BK[k],p=P[k],dl=Math.abs(p.x-b.x),dr=Math.abs(p.x-b.x-b.w),dt=Math.abs(p.y-b.y),db=Math.abs(p.y-b.y-b.h),m=Math.min(dl,dr,dt,db);
 const clx=Math.max(b.x+14,Math.min(b.x+b.w-14,p.x)),clz=Math.max(b.y+14,Math.min(b.y+b.h-14,p.y));
 DOORS[k]=m===dl||m===dr?{k,x:m===dl?b.x:b.x+b.w,y:clz,ax:'z',s:m===dl?-1:1,open:0,want:0}:{k,x:clx,y:m===dt?b.y:b.y+b.h,ax:'x',s:m===dt?-1:1,open:0,want:0};
 const d=DOORS[k];d.ox=d.ax==='z'?d.x+d.s*14:d.x;d.oy=d.ax==='x'?d.y+d.s*14:d.y}
// Balme's door is across the front court, under the clock tower
{const m=blueprint(BK.balme),d=DOORS.balme,q=m.frame.at(m.ex,m.doorIn);d.x=q[0];d.y=q[1];d.ox=d.x;d.oy=d.y+d.s*14}
function nearBDoor(){if(player.veh||player.ins)return null;let best=null,bd=40;for(const k in DOORS){const d=DOORS[k],dd=Math.hypot(player.x-d.ox,player.y-d.oy);if(dd<bd){bd=dd;best=d}}return best}
function goIn(d){const t=tplOf(d.k),I=IN[t];if(!I)return;faceTo(d.x,d.y);player.vx=player.vy=0;
 doAct('door',1,{fn:()=>{d.want=1;sfx.door(1);doAct('wait',.45,{fn:()=>{fade(()=>{player.ins={t,k:d.k,door:d};player.x=I.exit.x;player.y=I.exit.y-20;player.z=0;player.a=-Math.PI/2;d.want=0;d.open=0;
  if(typeof setRoomSign==='function')setRoomSign();cam3.yaw=-Math.PI/2;if(player.anim){player.anim.px=null}
  toast(t==='hall'?(d.k==='commonwealth'?'Commonwealth Hall. Your room is upstairs, first on the left.':BK[d.k].n+(friendHall(d.k)?'. '+friendHall(d.k)+' lives upstairs.':'')):'Inside '+BK[d.k].n);npcTick(0,true)})}})}})}
function goOut(){const ins=player.ins;if(!ins)return;const d=ins.door;player.a=Math.PI/2;
 doAct('door',1,{fn:()=>{sfx.door(1);doAct('wait',.4,{fn:()=>{fade(()=>{player.ins=null;d.open=1;d.want=0;player.x=d.ox+(d.ax==='z'?d.s*8:0);player.y=d.oy+(d.ax==='x'?d.s*8:0);player.z=0;player.a=d.ax==='z'?(d.s>0?0:Math.PI):(d.s>0?Math.PI/2:-Math.PI/2);cam3.yaw=player.a;
  collide(player,8);if(player.anim)player.anim.px=null;if(chg&&chg.ins)toast('Your phone is still charging inside '+BK[chg.ins].s);setTimeout(()=>{d.want=0},10);npcTick(0,true)})}})}})}
function friendHall(k){for(const f in FRIENDS)if(FRIENDS[f].home===k)return FRIENDS[f].n;return''}
function friendsIn(k){return Object.keys(FRIENDS).filter(f=>FRIENDS[f].home===k)}

/* ---------- sitting ---------- */
function dseat(s){const q=s.bench?seatSpot(s):s;return Math.hypot(player.x-q.x,player.y-q.y)}
function allSeats(){if(player.ins)return IN[player.ins.t].seats;return benches}
function nearSeat(){let best=null,bd=30;for(const s of allSeats()){if(s.occ&&s.occ!==player)continue;if(s.mine&&!(player.ins&&player.ins.k==='commonwealth'))continue;const z=s.z||0;if(Math.abs(z-(player.z||0))>15)continue;const q=s.bench?seatSpot(s):s,d=Math.hypot(player.x-q.x,player.y-q.y);if(d<bd){bd=d;best=s}}return best}
function sitDown(s){const q=s.bench?seatSpot(s):s;player.vx=player.vy=0;faceTo(q.x,q.y);
 doAct('wait',.25,{fn:()=>{player.x=q.x;player.y=q.y;player.a=s.a;player.pose='sit';player.seatH=s.seatH||8.4;player.seat=s;s.occ=player;sfx.step('tile',0);
  toast((s.study?'Sitting at a reading table. F to study here. ':'')+(touchUI?'Move the stick to stand up':'Move to stand up'))}})}
function standUp(){const s=player.seat;if(s){s.occ=null;const q=s.bench?seatSpot(s):s;player.x=q.x+Math.cos(s.a)*10;player.y=q.y+Math.sin(s.a)*10}player.pose=null;player.seat=null;player.lieT=0;
 if(player.ins)inCollide(player,8);else collide(player,8)}
// people outside sit on benches for a while
function pedSit(p,dt){if(p.pose==='sit'){p.sitT-=dt;if(p.sitT<=0||p.state==='flee'){const b=p.seat;if(b)b.occ=null;p.pose=null;p.seat=null;p.state='idle';p.t=.5}return true}
 if(p.state!=='idle'||p.named||p.lect||p.fixed||p.need||Math.random()>dt*.08)return false;
 for(const b of benches){if(b.occ||Math.abs(b.x-p.x)>90||Math.abs(b.y-p.y)>90||Math.abs(landH(b.x,b.y)-landH(p.x,p.y))>15)continue;const q=seatSpot(b);p.x=q.x;p.y=q.y;p.a=b.a;p.pose='sit';p.seatH=b.seatH;p.seat=b;b.occ=p;p.sitT=R(12,45);if(p.hash%3===0)p.act={k:'phone',t:0,d:1e9};return true}
 return false}

/* ---------- your bag and what's in your hands ---------- */
function bagCap(){const L=playerLook();return L.bag==='backpack'?8:L.bag==='none'?2:5}
function inv(){return st.inv||(st.inv=[])}
function addItem(it){if(inv().length>=bagCap()){toast('Your bag is full. Eat something or drop an item first.');return false}inv().push(it);sfx.zip();bagPill();return true}
function bagPill(){const e=$('holdP');if(!e)return;const n=inv().length,h=player.hold;e.innerHTML=(h?'<b>✋ '+esc(h.n)+'</b> ':'')+'🎒 '+n+'/'+bagCap()+(st.bat!==undefined?' · 🔋 '+Math.round(st.bat)+'%':'');e.style.display=mode==='play'||mode==='phone'?'block':'none'}
const DRINKS=/sobolo|water|smoothie|milo|malt|ice cream|juice/i;
// a full bag never swallows the item: you eat or drink it instead
function stashFull(it){toast('Your bag is full, so you '+(it.dr?'drink':'eat')+' the '+it.n.toLowerCase()+' now');consume(it)}
function stash(it){if(inv().length>=bagCap())return stashFull(it);player.hold=null;doAct('bagoff',.6,{fn:()=>{if(addItem(it)){toast(it.n+' is in your bag');doAct('bagon',.5)}else stashFull(it)}})}
function consume(it,done){const drink=!!it.dr,bites=drink?3:5,d=drink?3.2:6;let got=0;player.hold={k:drink?'drink':'food',n:it.n};bagPill();
 const give=()=>{got++;addSt({hun:(it.h||0)/bites,en:(it.e||0)/bites});(drink?sfx.gulp:sfx.bite)()};
 doAct(drink?'drink':'eat',d,{lock:!!player.pose||true,tick:a=>{const want=Math.min(bites,Math.floor(a.t/d*bites+.25));while(got<want)give()},
  fn:()=>{while(got<bites)give();player.hold=null;passTime(drink?2:6);bagPill();toast((drink?'You drank ':'You ate ')+it.n.toLowerCase()+'. Hunger '+Math.round(st.hun)+'%');player.happyT=2;if(done)done()}})}
function useItem(i){const it=inv()[i];if(!it)return;
 if(it.k==='power'){if(st.bat>=99)return toast('Your phone is already full');inv().splice(i,1);player.hold={k:'phone',n:'Phone'};doAct('plug',1.4,{fn:()=>{sfx.plug();st.bat=Math.min(100,(st.bat||0)+60);player.hold=null;bagPill();toast('Power bank used. Battery '+Math.round(st.bat)+'%')}});return}
 if(it.k==='book'){player.hold={k:'book',n:it.n};
  if(it.ac){if(st.readDay===dayN())return(player.hold=null,toast('You already went through your past questions today'));doAct('read',5,{fn:()=>{st.readDay=dayN();passTime(45);addSt({ac:it.ac*studyEff(),en:-4});player.hold=null;toast('You worked through past questions. Academic '+Math.round(st.ac)+'%')}});return}
  if(it.fun){doAct('read',5,{fn:()=>{passTime(40);addSt({en:3,rep:0});player.hold=null;player.happyT=3;toast('A few good chapters. You feel calmer')}});return}
  doAct('read',2,{fn:()=>{player.hold=null;toast('A clean notebook. Studying goes a little better with it in your bag')}});return}
 if(st.hun>=97&&!it.dr)return toast('You are full');inv().splice(i,1);consume(it)}
function bagCard(){if(busy())return;if(player.sw){toast('Your bag is on the deck. Climb out to use it.');return}const L=inv();const opts=L.map((it,i)=>({t:(it.dr?'Drink ':it.k==='book'?'Read ':it.k==='power'?'Charge with ':'Eat ')+it.n,d:it.h?'+'+it.h+' hunger'+(it.e?', +'+it.e+' energy':''):it.k==='power'?'+60% battery':it.ac?'+'+it.ac+' academic, once a day':'',fn:()=>useItem(i)}));
 if(L.length)opts.push({t:'Drop something',d:'Make room in your bag',fn:()=>card('Drop which one?','',L.map((it,i)=>({t:it.n,fn:()=>{inv().splice(i,1);bagPill();toast('You dropped '+it.n)}})),'#64748b')});
 card('Your bag',L.length?L.length+' of '+bagCap()+' spaces used.':'Your bag is empty. Buy food to take away, or things at the mall and bookshop.',opts,'#64748b')}

/* ---------- buying food, with paying and handing over ---------- */
function buy(k,n,p,h,e){if(!pay(p,n+' at '+EAT[k].n))return;const v=EAT[k].vendor;let extra=0;
 if(v){st.rel[v]=cl((st.rel[v]||30)+1);if((st.rel[v]||0)>=70&&Math.random()<.35){extra=6;setTimeout(()=>toast(vend(v).n+' added extra for free. "My best customer!"'),900)}
  const vp=vend(v)&&vend(v).p;if(vp&&!vp.hidden&&dist(vp,player)<200){faceTo(vp.x,vp.y);vp.act={k:'take',t:0,d:1.6};vp.lookAt=player}}
 const it={n,h:h+extra,e:e||0,dr:DRINKS.test(n)};player.vx=player.vy=0;
 doAct('pay',1.1,{fn:()=>{sfx.beep();doAct('take',.8,{fn:()=>{player.hold={k:it.dr?'drink':'food',n};bagPill();
  card(n,'It\'s in your hand. Hunger '+Math.round(st.hun)+'%.',[{t:it.dr?'Drink it now':'Eat it now',d:'Takes a few minutes',fn:()=>{const s=nearSeat();if(s&&!player.pose){sitDown(s);setTimeout(()=>consume(it),400)}else consume(it)}},{t:'Put it in your bag',d:inv().length+' of '+bagCap()+' spaces used',dis:inv().length>=bagCap(),why:'Your bag is full',fn:()=>stash(it)}],'#f59e0b',()=>stash(it))}})}})}

/* ---------- the mall, the bookshop and their tills ---------- */
const cart=[];
function nearShelf(){if(!player.ins)return null;const I=IN[player.ins.t],L=I.L.shelf;if(!L)return null;let best=null,bd=34;for(const s of L){const d=Math.hypot(player.x-(I.o.x+s.x),player.y-(I.o.y+s.y));if(d<bd){bd=d;best=s}}return best}
function takeShelf(s){const I=IN[player.ins.t];faceTo(I.o.x+s.x,I.o.y+s.y-20);if(cart.length>=6)return toast('Your hands are full. Pay at the till first.');
 doAct('take',.9,{fn:()=>{cart.push(s);player.hold={k:s.dr?'drink':s.k==='book'?'book':'food',n:cart.length>1?cart.length+' items':s.n};bagPill();toast(s.n+' '+fmtM(s.p)+'. Pay at the till.')}})}
function tillCard(){const I=IN[player.ins.t];const tot=cart.reduce((a,s)=>a+s.p,0);
 if(!cart.length)return toast(player.ins.t==='shop'?'Pick a book from the shelves first':'Pick something from the shelves first');
 card('Till',cart.map(s=>s.n).join(', ')+'. Total '+fmtM(tot)+'.',[{t:'Pay '+fmtM(tot),d:'MoMo '+fmtM(save.money),fn:()=>{if(!pay(tot,BK[player.ins.k].s+' shopping'))return;const c=I.people.find(p=>p.role==='cashier');if(c)c.act={k:'take',t:0,d:1.5};
   doAct('pay',1.2,{fn:()=>{sfx.beep();doAct('take',.7,{fn:()=>{const got=cart.splice(0);player.hold=null;let lost=0;for(const s of got){if(!addItem({n:s.n,h:s.h,e:s.e,dr:s.dr,k:s.k,ac:s.ac,fun:s.fun}))lost++}bagPill();toast(lost?'Your bag is full, so you left '+lost+' item'+(lost>1?'s':'')+' at the till':'Paid. It\'s in your bag.')}})}})}},
  {t:'Put it all back',fn:()=>{cart.length=0;player.hold=null;bagPill();toast('You put everything back')}}],'#0ea5e9')}

/* ---------- ATMs ---------- */
const ATMS=[];{const b=BK.ecobank;if(b){const p=P.ecobank;const x=p.x+(p.dx?-p.dy*26:0),y=p.y+(p.dx?p.dx*26:0);ATMS.push({x,y,a:Math.atan2(-p.dy,-p.dx)})}}
function nearATM(){if(player.ins){if(player.ins.t!=='mall')return null;const a=IN.mall.L.atm,x=IN.mall.o.x+a.x,y=IN.mall.o.y+a.y;return Math.hypot(player.x-x,player.y-y)<34?{x:x-14,y}:null}
 for(const a of ATMS)if(Math.hypot(player.x-a.x,player.y-a.y)<34)return a;return null}
function atmUse(a){faceTo(a.x,a.y);player.vx=player.vy=0;player.hold={k:'card',n:'Bank card'};
 doAct('atm',1.6,{tick:(x)=>{if(x.t>.9&&!x.b){x.b=1;sfx.beep()}},fn:()=>{atmMenu()}})}
function atmMenu(){const w=n=>({t:'Withdraw '+fmtM(n),d:'Bank to MoMo wallet',dis:st.bank<n,why:'Not enough in your bank account',fn:()=>{doAct('atm',1.8,{tick:x=>{if(x.t>.3&&!x.b){x.b=1;tone(300,.9,'sawtooth',.012)}},fn:()=>{st.bank-=n;cash(n,null,'ATM withdrawal');doAct('take',.6,{fn:()=>{player.hold=null;bagPill();toast('Cash taken. Bank balance '+fmtM(st.bank))}})}})}});
 card('ATM','Your bank balance is '+fmtM(st.bank)+'. Your MoMo wallet has '+fmtM(save.money)+'.',[w(50),w(100),w(200),{t:'Deposit '+fmtM(50),d:'MoMo wallet to bank',dis:save.money<50,why:'Not enough in your wallet',fn:()=>{doAct('cash',1.6,{fn:()=>{cash(-50,null,'Bank deposit');st.bank+=50;player.hold=null;toast('Deposited. Bank balance '+fmtM(st.bank))}})}}],'#1f6aa5',()=>{player.hold=null;bagPill()})}

/* ---------- phone battery and charging ---------- */
let chg=null;
function phoneDead(){return st.bat!==undefined&&st.bat<=0}
function batTick(dt){
 if(chg){st.bat=Math.min(100,st.bat+dt*.9);if(st.bat>=100&&!chg.full){chg.full=1;toast('Your phone is fully charged')}return}
 const use=mode==='phone'?(photoOn?.12:.06):.006;st.bat=Math.max(0,st.bat-dt*use);
 if(st.bat<15&&!st.lowTold){st.lowTold=1;toast('Your phone battery is low. Charge it in your room, at Balme or at the mall.')}if(st.bat>30)st.lowTold=0;
 if(st.bat<=0&&mode==='phone'){closePhone();toast('Your phone died')}}
function sockets(){const a=[];if(player.ins){const I=IN[player.ins.t];if(I.L.socket&&player.ins.k==='commonwealth')a.push({x:I.o.x+I.L.socket.x,y:I.o.y+I.L.socket.y,z:I.L.socket.z||0,label:I.L.socket.label,free:1});
  for(const s of I.L.sockets||[])a.push({x:I.o.x+s.x,y:I.o.y+s.y,z:0,label:s.label,free:1});if(I.L.kiosk)a.push({x:I.o.x+I.L.kiosk.x,y:I.o.y+I.L.kiosk.y,z:0,label:'Charge at the kiosk '+fmtM(I.L.kiosk.price),price:I.L.kiosk.price});
  if(player.ins.t==='hall'){const d=I.L.solids[0];a.push({x:I.o.x+d[0]+d[2]/2,y:I.o.y+d[1]+d[3]+6,z:0,label:'Charge at the porter\'s desk '+fmtM(2),price:2})}}return a}
function nearSocket(){if(chg)return null;let best=null,bd=40;for(const s of sockets()){if(Math.abs((s.z||0)-(player.z||0))>15)continue;const d=Math.hypot(player.x-s.x,player.y-s.y);if(d<bd){bd=d;best=s}}return best}
function plugIn(s){if(s.price&&!pay(s.price,'Phone charging'))return;faceTo(s.x,s.y);player.hold={k:'phone',n:'Phone'};
 doAct('plug',1.3,{fn:()=>{sfx.plug();player.hold=null;chg={x:s.x,y:s.y,z:s.z||0,ins:player.ins?player.ins.k:null,t:player.ins?player.ins.t:null};bagPill();toast('Phone charging. Come back for it with E.')}})}
function nearCharger(){if(!chg)return null;if((chg.ins||null)!==(player.ins?player.ins.k:null))return null;return Math.hypot(player.x-chg.x,player.y-chg.y)<40?chg:null}
function unplug(){faceTo(chg.x,chg.y);doAct('pick',1,{fn:()=>{sfx.plug();chg=null;bagPill();toast('Phone back in your pocket. Battery '+Math.round(st.bat)+'%')}})}
{const op=openPhone;openPhone=function(app){if(player.sw&&mode==='play'){toast('Your phone is dry on the deck. Climb out to use it.');return}
  if(chg&&mode==='play'){toast('Your phone is on charge'+(chg.ins?' in '+BK[chg.ins].s:'')+'. Pick it up first.');return}
  if(phoneDead()&&mode==='play'){toast('Your phone is dead. Charge it in your room, at Balme, the mall or a power bank.');return}op(app)}}

/* ---------- knocking on doors in the halls ---------- */
function nearRoomDoor(){if(!player.ins||player.ins.t!=='hall'||(player.z||0)<30)return null;let best=null,bd=34;for(const d of IN.hall.doors){const dd=Math.hypot(player.x-d.x,player.y-(d.y+12));if(dd<bd){bd=dd;best=d}}return best}
function whoBehind(d){const k=player.ins.k,fs=friendsIn(k);if(d.room===0)return k==='commonwealth'?'mine':null;if(d.friend==='b')return fs[0]||null;if(d.friend==='c')return fs[1]||null;return null}
function roomDoor(d){const who=whoBehind(d);faceTo(d.x,d.y);player.vx=player.vy=0;
 if(who==='mine'){doAct('door',1,{fn:()=>{d.want=d.want?0:1;sfx.door(d.want)}});return}
 doAct('knock',1.3,{tick:a=>{const n=Math.floor(a.t/.38);if(n>(a.n||0)&&n<=3){a.n=n;sfx.knock()}},fn:()=>doAct('wait',1.4,{lock:true,fn:()=>answerDoor(d,who)})})}
function answerDoor(d,who){if(!who){say(player,'Nobody\'s home',1.4);toast(pick(['No answer.','Silence. Whoever lives here is out.','You hear music, but nobody comes.']));return}
 const f=FRIENDS[who],p=NAMED[who],g=routine(p),t=tod()/60;
 if(g.sleep&&g.k===f.home){addRel(who,-3);say(player,'Sorry!',1);toast(f.n+' (from inside): "Who is knocking at this hour? I\'m sleeping!" Friendship '+Math.round(rel(who)));sfx.door(0);return}
 if(g.k!==f.home){toast('No answer. '+f.n+' isn\'t in. Try calling.');return}
 d.want=1;sfx.door(1);const q={x:d.x,y:d.y-14,a:Math.PI/2,z:40,hash:p.hash,name:f.n,look:p.look||ensureLook(p),indoor:'hall',inside:1,visit:who};IN.hall.people.push(q);q.lookAt=player;q.act={k:'wave',t:0,d:1.6};
 setTimeout(()=>{const r=rel(who);card(f.n,r>=50?'"Ah, come in! What\'s up?"':r>=20?'"Oh, hi. What is it?"':'"What do you want?"',[
   {t:'Chat for a while',d:'20 minutes · +3 friendship',fn:()=>{if(st.flags['visit'+who]===dayN()){toast(f.n+': "We just talked today, haha."');return}st.flags['visit'+who]=dayN();passTime(20);addRel(who,3);addSt({rep:1,en:2});q.happyT=4;toast('You caught up with '+f.n+'. Friendship '+Math.round(rel(who)))}},
   {t:'Study together',d:'1 hour · +4 academic, +1 friendship',fn:()=>{passTime(60);addSt({ac:4*studyEff(),en:-6});addRel(who,1);toast('You studied with '+f.n+'. Academic '+Math.round(st.ac)+'%')}}],f.c,()=>{})
  const end=()=>{d.want=0;const i=IN.hall.people.indexOf(q);if(i>=0)IN.hall.people.splice(i,1)};
  setTimeout(()=>{const w=()=>{if(mode==='actCard')return setTimeout(w,300);setTimeout(end,1500)};w()},300)},900)}

/* ---------- what E does right now, shown on the button ---------- */
function interactNow(){if(mode!=='play'||photoOn||player.veh)return null;
 if(player.pose)return{l:'Stand up',b:'STAND',fn:()=>standUp()};
 if(player.sw)return Swim.action();
 if(nearCharger())return{l:'Pick up your phone',b:'PHONE',fn:unplug};
 if(player.ins){const I=IN[player.ins.t];
  if(Math.hypot(player.x-I.exit.x,player.y-I.exit.y)<40)return{l:'Go outside',b:'EXIT',fn:goOut};
  const rd=nearRoomDoor();if(rd){const w=whoBehind(rd);return w==='mine'?{l:rd.want?'Close your door':'Open your door',b:'DOOR',fn:()=>roomDoor(rd)}:{l:'Knock'+(w?' on '+FRIENDS[w].n+'\'s door':''),b:'KNOCK',fn:()=>roomDoor(rd)}}
  if(I.L.till){const t={x:I.o.x+I.L.till.x,y:I.o.y+I.L.till.y};if(Math.hypot(player.x-t.x,player.y-t.y)<40)return{l:cart.length?'Pay at the till':'Till',b:'PAY',fn:tillCard}}
  const sh=nearShelf();if(sh)return{l:'Take '+sh.n+' '+fmtM(sh.p),b:'TAKE',fn:()=>takeShelf(sh)};
  if(I.L.food){const f={x:I.o.x+I.L.food.x,y:I.o.y+I.L.food.y};if(Math.hypot(player.x-f.x,player.y-f.y)<46)return{l:'Order food',b:'ORDER',fn:()=>eatCard('mall')}}}
 const a=nearATM();if(a)return{l:'Use the ATM',b:'ATM',fn:()=>atmUse(a)};
 const s=nearSocket(),seat0=nearSeat();if(s&&!(seat0&&!chg&&dseat(seat0)<Math.hypot(player.x-s.x,player.y-s.y)))return{l:s.label,b:'CHARGE',fn:()=>plugIn(s)};
 if(player.ins&&player.ins.t==='hall'&&player.ins.k==='commonwealth'&&(player.z||0)>30){const I=IN.hall,b=I.L.bed;if(Math.abs(player.x-(I.o.x+b.x+b.w/2))<40&&Math.abs(player.y-(I.o.y+b.y+b.h/2))<50)return{l:'Lie on your bed',b:'BED',fn:lieDown}}
 const seat=nearSeat();if(seat)return{l:seat.bench?'Sit on the bench':'Sit down',b:'SIT',fn:()=>sitDown(seat)};
 const d=nearBDoor();if(d)return{l:'Open the door to '+BK[d.k].s,b:'OPEN',fn:()=>goIn(d)};
 return Swim.action()}
function lieDown(){const I=IN.hall,b=I.L.bed;player.vx=player.vy=0;doAct('wait',.4,{fn:()=>{player.x=I.o.x+b.x+b.w/2;player.y=I.o.y+b.y+b.h/2;player.a=Math.PI/2;player.pose='lie';player.bedH=12;player.seat=null;
 card('Your bed','Energy '+Math.round(st.en)+'%.',[{t:'Take a nap',d:'2 hours · +22 energy',fn:()=>{sleep(120);setTimeout(standUp,1200)}},{t:tod()>=20*60||tod()<5*60?'Sleep until 6:30 AM':'Sleep for 8 hours',fn:()=>{const t=tod(),m=t>=20*60||t<5*60?((6*60+30)-t+1440)%1440:480;sleep(m);setTimeout(standUp,1200)}},{t:'Just lie here a bit',d:'Rest slowly',fn:()=>{}}],'#6366f1',()=>{})}})}
// spots inside rooms that use F (study at library tables, your desk)
spotFns.push(()=>{if(!player.ins)return null;const I=IN[player.ins.t];
 if(player.ins.t==='lib'&&player.pose==='sit'&&player.seat&&player.seat.study)return{k:'balme',kind:'study',label:'Study here',x:player.x,y:player.y,r:40};
 if(player.ins.t==='hall'&&player.ins.k==='commonwealth'&&player.pose==='sit'&&player.seat&&player.seat.mine)return{k:'commonwealth',kind:'study',label:'Study at your desk',x:player.x,y:player.y,r:40,desk:1};
 return null});
// resting on a bench or chair slowly brings back energy
function seatTick(dt){if(player.pose==='sit')addSt({en:dt*8/60});if(player.pose==='lie')addSt({en:dt*14/60})
 for(const k in DOORS){const d=DOORS[k];d.open+=(d.want-d.open)*Math.min(1,dt*5)}for(const d of IN.hall.doors)d.open+=(d.want-d.open)*Math.min(1,dt*5);
 const o=player.veh||player;for(const k in DOORS){const d=DOORS[k];if(!d.want&&d.open<.02)continue;if(Math.hypot(o.x-d.ox,o.y-d.oy)>70&&!player.act)d.want=0}
 // people in the rooms move a little
 if(player.ins)for(const q of IN[player.ins.t].people){if(q.act&&q.act.d<1e8){q.act.t+=dt;if(q.act.t>=q.act.d)q.act=null}if(q.happyT>0)q.happyT-=dt}}
function interactTick(dt){actTick(dt);batTick(dt);seatTick(dt);bagPillT-=dt;if(bagPillT<=0){bagPillT=1;bagPill()}
 const h=$('bHorn');if(h){const n=player.veh?'HORN':Swim.label()||'JUMP';if(h.textContent!==n)h.textContent=n}}
let bagPillT=0;
