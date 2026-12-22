// Campus security: the wanted stars and the guards who chase you, all on foot.
//
// A guard who sees you break a campus rule gives you a star (up to three). With each star more
// guards come after you. Get out of their sight and the stars blink; stay hidden until the
// countdown ends and they give up. If a guard reaches you, you pay, plead, or go to the post.
// Guards see in a cone in front of them, not through buildings, and less far at night.
// When somebody calls security, the guards know where you are for a few seconds and come to you.

const SEC={w:0,hide:0,seen:false,last:null,list:[],cool:0,min:null,why:'',call:0,heat:0};
const SEC_MAX=3,SEC_FINE=[0,10,25,50],SEC_RUN=[0,118,126,134],SEC_NAMES=['Mr. Addo','Mr. Tawiah','Madam Naa'];
const secHideTime=()=>8+4*SEC.w;
const secHidden=()=>!!player.ins||!!(player.sw&&player.sw.m==='under');

/* ---------- the guards ---------- */
function spawnGuards(){SEC_NAMES.forEach((n,i)=>{const f=i===2,at=P.balme;
 const g={x:at.x,y:at.y+60,a:0,spd:52,c:'#1e3a5f',sk:SKINS[i],pant:'#111827',state:'idle',t:1,tx:at.x,ty:at.y,bub:null,step:0,cool:0,st:0,
  guard:1,named:'guard',name:n+' (Security)',trait:'friendly',home:'police',dept:'balme',food:'bush',friend:'balme',hash:101+i*53,rel:30,mem:{},hidden:i>0,
  s:'patrol',path:null,pathT:0,tire:0,wait:0};
 const L=randLook(rngOf(700+i*91),f?'f':'m');Object.assign(L,{top:'shirt',topCol:'#1e3a5f',bottom:'trousers',botCol:'#111827',shoes:'loafers',shoeCol:'#111111',bag:'none',hair:'cap',capCol:'#0f1f38',glasses:false,build:i===1?'heavy':'athletic'});
 g.look=L;peds.push(g);SEC.list.push(g)})}
const guardsOut=()=>SEC.list.filter(g=>!g.hidden);

/* ---------- what a guard can see ---------- */
function secBlocked(ax,ay,bx,by){ // does a building stand between two points?
 const dx=bx-ax,dy=by-ay,hits=b=>{let t0=0,t1=1;
  for(const[p,d,lo,hi]of[[ax,dx,b.x,b.x+b.w],[ay,dy,b.y,b.y+b.h]]){
   if(Math.abs(d)<1e-6){if(p<lo||p>hi)return false;continue}
   let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}
  return true},inside=(b,x,y)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
 // in a forecourt or a courtyard only the walls hide you, not the whole plot
 return B.some(b=>hits(b)&&(inside(b,ax,ay)||inside(b,bx,by)?b.walls.some(hits):true))}
const secRange=()=>360-150*Math.min(1,darkness()/.6);
function guardSees(g){if(g.hidden||g.state==='fallen'||secHidden())return false;const o=player.veh||player,d=dist(g,o);
 if(d>secRange())return false;
 if(d>70&&Math.abs(angDiff(Math.atan2(o.y-g.y,o.x-g.x),g.a))>(g.s==='patrol'?1.05:1.5))return false;
 return !secBlocked(g.x,g.y,o.x,o.y)}
const secWatching=()=>SEC.list.some(guardSees);

/* ---------- finding a way round buildings ---------- */
// a grid of 16-unit squares, checked only where a guard walks and then remembered
const SGRID={s:16,nx:Math.ceil((W-WX)/16),ny:Math.ceil(H/16)};SGRID.c=new Uint8Array(SGRID.nx*SGRID.ny);
function secOpen(i,j){if(i<0||j<0||i>=SGRID.nx||j>=SGRID.ny)return false;const c=j*SGRID.nx+i;if(!SGRID.c[c])SGRID.c[c]=free(WX+(i+.5)*16,(j+.5)*16,8)?1:2;return SGRID.c[c]===1}
const secI=x=>Math.floor((x-WX)/16),secJ=y=>Math.floor(y/16);
function secClear(ax,ay,bx,by){const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/8));for(let k=1;k<=n;k++)if(!secOpen(secI(ax+(bx-ax)*k/n),secJ(ay+(by-ay)*k/n)))return false;return true}
// A* from one point to another. If it can't get there it returns the way to the nearest square it reached.
function secPath(ax,ay,bx,by,max){const nx=SGRID.nx,gi=secI(bx),gj=secJ(by),s0=secJ(ay)*nx+secI(ax),G=new Map([[s0,0]]),from=new Map(),shut=new Set(),heap=[];
 const h=(i,j)=>{const a=Math.abs(i-gi),b=Math.abs(j-gj);return Math.max(a,b)+.41*Math.min(a,b)};
 const push=(f,c)=>{let i=heap.push([f,c])-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const r=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i,a=2*i+1;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(a+1<heap.length&&heap[a+1][0]<heap[m][0])m=a+1;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return r};
 let best=s0,bh=h(s0%nx,s0/nx|0),n=0;push(bh,s0);
 while(heap.length&&n++<(max||2200)){const c=pop()[1];if(shut.has(c))continue;shut.add(c);const i=c%nx,j=c/nx|0,hh=h(i,j);if(hh<bh){bh=hh;best=c}if(hh<1.5){best=c;break}
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(!secOpen(a,b)||di&&dj&&!(secOpen(i+di,j)&&secOpen(i,j+dj)))continue;
   const e=b*nx+a,g=G.get(c)+(di&&dj?1.41:1);if(g<(G.has(e)?G.get(e):1e9)){G.set(e,g);from.set(e,c);push(g+h(a,b),e)}}}
 const out=[];for(let c=best;c!==undefined&&c!==s0;c=from.get(c))out.push({x:WX+(c%nx+.5)*16,y:((c/nx|0)+.5)*16});return out.reverse()}
// walk (or run) one step towards a point
function guardGo(g,tx,ty,spd,dt){let to=hillWay(g,tx,ty,dt);
 if(!to){if(secClear(g.x,g.y,tx,ty)){to={x:tx,y:ty};g.path=null}
  else{g.pathT-=dt;const moved=!g.path||Math.hypot(g.path.tx-tx,g.path.ty-ty)>40;
   if(!g.path||g.pathT<=0&&(moved||g.path.length<2&&(!g.path[0]||Math.hypot(g.path[0].x-g.x,g.path[0].y-g.y)<12))){g.path=secPath(g.x,g.y,tx,ty);g.path.tx=tx;g.path.ty=ty;g.pathT=.5}
   const p=g.path;while(p.length>1&&(Math.hypot(p[0].x-g.x,p[0].y-g.y)<10||secClear(g.x,g.y,p[1].x,p[1].y)))p.shift();
   to=p[0]||{x:tx,y:ty}}}
 const dx=to.x-g.x,dy=to.y-g.y,d=Math.hypot(dx,dy);if(d<2){g.state='idle';return}
 const m=Math.min(d,spd*dt),ox=g.x,oy=g.y;g.x+=dx/d*m;g.y+=dy/d*m;g.a+=clamp(angDiff(Math.atan2(dy,dx),g.a),-dt*9,dt*9);g.step+=dt*spd*.16;g.state='walk';
 pushOffVeh(g,7);collide(g,7);
 // something the grid can't see (a parked car) is in the way: think again
 if(Math.hypot(g.x-ox,g.y-oy)<spd*dt*.3){g.stuck=(g.stuck||0)+dt;if(g.stuck>.6){g.stuck=0;g.path=null;const s=Math.random()<.5?1:-1;g.x+=-dy/d*s*14;g.y+=dx/d*s*14;collide(g,7)}}else g.stuck=0}
// put a guard somewhere near you but out of view
function guardPlace(g,r0,r1){const o=player.ins?{x:player.ins.door.ox,y:player.ins.door.oy}:player.veh||player;let alt=null;
 for(let i=0;i<60;i++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;
  if(x<WX+30||y<30||x>W-30||y>H-30||!free(x,y,9)||onRoad(x,y)||!hillOpen(x,y))continue;
  // not in a closed yard: there must be a way from there to you
  const w=hillWay({x,y},o.x,o.y,0)?null:secPath(x,y,o.x,o.y),e=w&&w[w.length-1];if(w&&(!e||Math.hypot(e.x-o.x,e.y-o.y)>110))continue;
  alt=alt||{x,y};if(!secBlocked(x,y,o.x,o.y))continue;alt={x,y};break}
 if(!alt)return false;g.x=alt.x;g.y=alt.y;g.path=null;g.gx=undefined;g.hidden=false;g.state='idle';g.a=Math.atan2(o.y-g.y,o.x-g.x)+2;return true}

/* ---------- stars ---------- */
// called: somebody phoned security, so guards start close and know where to go
const SEC_CALL=14;
function offence(n,why,called){if(!st||mode==='title')return;const w0=SEC.w;SEC.w=Math.min(SEC_MAX,SEC.w+n);SEC.hide=secHideTime();SEC.why=why;const o=player.veh||player;SEC.last={x:o.x,y:o.y};if(called)SEC.call=SEC_CALL;SEC.heat=0;
 if(SEC.w>w0){sfx.whistle();toast((SEC.w>1?SEC.w+' stars! ':'Security is after you! ')+why)}
 let near=null,bd=1e9;for(const g of SEC.list){if(g.hidden)continue;const d=dist(g,o);if(d<bd){bd=d;near=g}}
 if(near&&bd<420&&!near.bub)say(near,pick(['Hey! You there!','Stop right there!','Ei! Come here!']),1.8);
 // one more guard for each star
 for(let i=0;i<SEC.w;i++){const g=SEC.list[i];if(g.hidden||dist(g,o)>(called?620:900))guardPlace(g,430,620);if(g.s==='patrol'){g.s='chase';g.wait=called&&dist(g,o)>200?2.5:.7}}
 secHud()}
function secClearAll(text){const had=SEC.w;SEC.w=0;SEC.hide=0;SEC.call=0;SEC.seen=false;SEC.last=null;for(const g of SEC.list){g.s='patrol';g.gx=undefined;g.path=null;g.tire=0}secHud();if(had&&text)toast(text)}
sfx.whistle=()=>{tone(2100,.16,'square',.035,2350);tone(2100,.32,'square',.035,2350,.2)};

/* ---------- each frame ---------- */
function guardUpdate(g,dt){if(g.hidden)return;g.cool-=dt;if(g.bub){g.bub.t-=dt;if(g.bub.t<=0)g.bub=null}
 if(g.state==='fallen'){g.t-=dt;if(g.t<=0)g.state='idle';return}
 const pv=player.veh;if(pv&&Math.abs(pv.spd)>55&&g.cool<=0&&dist(g,pv)<pv.len*.42+9){g.state='fallen';g.t=3;g.cool=6;shake=5;say(g,'Ah! My leg!',2);offence(2,'You knocked down a guard.');return}
 if(g.wait>0){g.wait-=dt;g.state='idle';const o=pv||player;g.a+=clamp(angDiff(Math.atan2(o.y-g.y,o.x-g.x),g.a),-dt*6,dt*6);return}
 if(g.s==='chase'&&SEC.w){
  const o=SEC.seen?pv||player:SEC.last||player;
  // guards get tired too
  g.tire+=dt;const puff=g.tire>13;if(g.tire>16)g.tire=0;if(puff&&!g.bub&&g.tire<13.1)say(g,'*huff*... wait!',1.6);
  if(SEC.seen||dist(g,o)>34&&!g.atLast){guardGo(g,o.x,o.y,puff?62:SEC_RUN[SEC.w],dt);if(!SEC.seen&&dist(g,o)<40)g.atLast=1}
  else{ // looking around the place you were last seen
   if(g.gx===undefined||Math.hypot(g.gx-g.x,g.gy-g.y)<16||(g.lk=(g.lk||0)-dt)<0){g.lk=4;for(let k=0;k<8;k++){const x=o.x+(Math.random()-.5)*340,y=o.y+(Math.random()-.5)*340;if(free(x,y,9)){g.gx=x;g.gy=y;break}}}
   if(g.gx!==undefined)guardGo(g,g.gx,g.gy,84,dt)}
  if(SEC.seen)g.atLast=0;return}
 // on patrol, from place to place near you
 g.t-=dt;if(g.t>0&&g.state==='idle')return;
 if(g.gx===undefined||Math.hypot(g.gx-g.x,g.gy-g.y)<30||(g.lk=(g.lk||0)-dt)<0){if(g.gx!==undefined&&g.state==='walk'){g.state='idle';g.t=1.5+Math.random()*3}g.lk=40;
  const o=player.ins?{x:player.ins.door.ox,y:player.ins.door.oy}:player,near=Object.values(P).filter(p=>dist(p,o)<1000&&Math.hypot(p.x-g.x,p.y-g.y)>90),p=near.length?pick(near):o;
  g.gx=p.x+(Math.random()-.5)*120;g.gy=p.y+(Math.random()-.5)*120;if(!free(g.gx,g.gy,9)){g.gx=p.x;g.gy=p.y}g.path=null;return}
 guardGo(g,g.gx,g.gy,g.spd,dt)}

function securityTick(dt){if(!SEC.list.length)return;
 // sleeping, a ride or a lecture takes long enough for them to give up
 if(SEC.min!==null&&Math.abs(gameMin-SEC.min)>9&&SEC.w)secClearAll('Security has stopped looking for you');SEC.min=gameMin;
 const o=player.ins?{x:player.ins.door.ox,y:player.ins.door.oy}:player.veh||player;
 if(!SEC.w){const g=SEC.list[0];if(g.hidden||dist(g,o)>1150)guardPlace(g,650,850);
  for(let i=1;i<SEC.list.length;i++){const q=SEC.list[i];if(!q.hidden&&(dist(q,o)>500&&secBlocked(q.x,q.y,o.x,o.y)||dist(q,o)>800))q.hidden=true}
  if(SEC.hudW)secHud();return}
 for(let i=0;i<SEC.w;i++){const g=SEC.list[i];if(g.s!=='chase'){g.s='chase';g.wait=.3}if(g.hidden)guardPlace(g,430,620)}
 const was=SEC.seen;SEC.seen=secWatching();
 if(SEC.seen){SEC.call=0;SEC.last={x:o.x,y:o.y};SEC.hide=secHideTime();if(!was)SEC.list.forEach(g=>{g.path=null;g.atLast=0})}
 else if(SEC.call>0&&!secHidden()){SEC.call-=dt;SEC.last={x:o.x,y:o.y};SEC.hide=secHideTime();for(const g of SEC.list)g.atLast=0}
 else{SEC.hide-=dt;if(SEC.hide<=0){secClearAll('You lost security. Sharp!');return}}
 secHud();
 if(mode==='play'&&!busy()&&!photoOn&&!secHidden()&&(!player.veh||Math.abs(player.veh.spd)<45))for(const g of SEC.list)if(!g.hidden&&g.wait<=0&&g.state!=='fallen'&&dist(g,o)<(player.veh?player.veh.len/2+16:24)){secCaught(g);break}}

/* ---------- getting caught ---------- */
function secCaught(g){calmAll();const w=SEC.w,f=SEC_FINE[w];if(player.veh)player.veh.spd=0;player.vx=player.vy=0;held.run=false;
 if(w>=SEC_MAX)return secPost(g,f,'They were tired of chasing you.');
 const nm=g.name.replace(' (Security)','');
 card('Caught by '+nm,'"'+pick(['So you think you can run from me?','Student, where is your ID card?','Ah, I have got you.'])+'" '+SEC.why,[
  {t:'Pay the fine  '+fmtM(f),d:'You walk free',dis:save.money<f,why:'Not enough MoMo',fn:()=>{if(pay(f,'Security fine')){secClearAll();secSettle(g,'Good. Don\'t let me see you again.')}}},
  {t:'Plead with '+nm,d:'Your reputation helps. If it fails, you go to the post',fn:()=>{if(Math.random()<clamp(.2+st.rep/200-.15*(w-1),.1,.7)){secClearAll();secSettle(g,'Okay. Because it is you. Go!');toast(nm+' let you go with a warning')}else secPost(g,f,nm+' was not moved.')}},
  {t:'Run for it!',d:'One more star',fn:()=>{g.wait=2.2;for(const q of SEC.list)q.wait=Math.max(q.wait,1.2);say(g,'Ei! Come back here!',1.8);offence(1,'You ran from a guard.')}}],
 '#1e3a5f',()=>secPost(g,f,'You kept quiet.'),'Go to the post')}
function secSettle(g,line){say(g,line,2.6);for(const q of SEC.list)q.wait=2.5}
function secPost(g,f,why){sfx.lose();secClearAll();fade(()=>{const bill=Math.min(save.money,f),p=P.police;if(player.pose)standUp();Swim.leave();if(player.veh){player.veh.spd=0;player.veh=null}player.act=null;if(mis){toast('Mission dropped');endMis()}
  setDown(p.x+p.dx*26,p.y+p.dy*26);player.a=cam3.yaw=Math.atan2(-p.dy,-p.dx)+.6;cx=player.x;cy=player.y;passTime(60);SEC.min=gameMin;if(bill>0)cash(-bill,null,'Security fine');addSt({rep:-3});guardPlace(SEC.list[0],650,850);npcTick(0,true);
  banner('Caught!',why+' One hour at the Legon Police Station'+(bill>0?' · fine '+fmtM(bill):''),1)})}
function guardCard(g){const nm=g.name.replace(' (Security)','');card(nm,SEC.w?'"Stay where you are!"':'"Good day, student. No selling, no fighting, and drive gently. I am watching."',[
 {t:'Greet him politely',d:'+1 reputation, once a day',fn:()=>{if(st.flags.secHi===dayN())return say(g,'Yes, yes. Move along.',1.8);st.flags.secHi=dayN();addSt({rep:1});say(g,'Good. A respectful student.',2)}}],'#1e3a5f')}

/* ---------- on the screen ---------- */
function secHud(){const e=$('wanted');SEC.hudW=SEC.w;const key=SEC.w?SEC.w+(SEC.seen?'s':SEC.call>0?'c':'h'+Math.ceil(SEC.hide)):'';if(key===SEC.hudK)return;SEC.hudK=key;
 e.classList.toggle('show',!!SEC.w);e.classList.toggle('hiding',!!SEC.w&&!SEC.seen&&SEC.call<=0);$('mini').classList.toggle('chased',!!SEC.w);document.body.classList.toggle('wantedOn',!!SEC.w);if(!SEC.w)return;
 $('wStars').innerHTML=[1,2,3].map(i=>'<span'+(i<=SEC.w?' class="on"':'')+'>★</span>').join('');$('wText').textContent=SEC.seen?'Security sees you':SEC.call>0?'Security is coming':'Stay hidden: '+Math.ceil(SEC.hide)}
// guards on the minimap, with the cone they can see
function secMini(g,pt,o){const wd=secRange()*MS;for(const q of SEC.list){if(q.hidden||!SEC.w&&dist(q,o)>620)continue;const p=pt(q.x,q.y),ha=q.s==='patrol'?1.05:1.5;
  g.fillStyle=SEC.w?'rgba(239,68,68,.35)':'rgba(96,165,250,.38)';g.beginPath();g.moveTo(p.x,p.y);g.arc(p.x,p.y,wd,q.a-ha,q.a+ha);g.closePath();g.fill();
  mDot(g,p.x,p.y,4.5,SEC.w&&Math.floor(tNow*4)%2?'#ef4444':'#2563eb',1)}}
