// Fist fights: you can punch and block, and students fight back, run away or give up.
//
// R (or the PUNCH button) throws a punch and holding C (or BLOCK) guards your face. Who fights
// and who runs depends on their personality. Nobody is badly hurt: people who lose sit out for a
// few seconds, and so do you. Punching somebody makes a witness call security, so a fight always
// starts a chase (js/security.js). No weapons.

const FT={cd:0,combo:0,comboT:0,side:1,pend:null,on:false,block:false,hot:0,witT:0};
const FT_REACH=36,FT_HP=75;
// how likely each kind of student is to fight back
const BRAVE={sporty:.95,party:.85,hustler:.85,friendly:.65,studious:.35,shy:.25};
sfx.whoosh=()=>burst(900,.8,.12,.03);
sfx.punch=big=>{burst(big?150:210,.7,.16,big?.16:.11,'lowpass');burst(1500,1,.05,.05);tone(big?80:110,.09,'square',.04,45)};
sfx.blocked=()=>burst(420,1.2,.08,.07);

const fighters=()=>peds.filter(p=>p.fight&&!p.hidden);
const canFight=()=>mode==='play'&&!player.veh&&!player.ins&&!player.sw&&!photoOn&&player.pose!=='fallen';
// the nearest person you could hit, looking all round you (or only in front in first person)
function fightTarget(r){let best=null,bd=r||70;for(const p of peds){if(p.hidden||p.state==='fallen'||Math.abs((p.z||0)-(player.z||0))>20)continue;let d=dist(p,player);if(d>bd)continue;
  const off=Math.abs(angDiff(Math.atan2(p.y-player.y,p.x-player.x),player.a));if(view==='fp'&&off>1)continue;
  d+=off*8-(p.fight?25:0);if(d<bd){bd=d;best=p}}return best}

/* ---------- your punches ---------- */
function punch(){if(!canFight()||busy()||FT.cd>0)return;if(player.pose)standUp();if(st.sta===undefined)st.sta=staminaMax();
 if(st.sta<5){if(!player.bub)say(player,'*huff*',.8);return}
 st.sta-=5;addSt({en:-.15});const big=FT.combo%3===2;FT.combo=FT.comboT>0?FT.combo+1:1;FT.comboT=1;FT.side*=-1;FT.cd=big?.62:.38;FT.hot=5;
 const t=fightTarget();if(t&&view!=='fp')faceTo(t.x,t.y);
 player.act={k:'punch',t:0,d:big?.42:.32,lock:false,side:FT.side,big};player.hold=null;FT.pend={t:.11,big};sfx.whoosh()}
function punchLands(big){let hit=null,bd=FT_REACH;for(const p of peds){if(p.hidden||p.state==='fallen')continue;const d=dist(p,player);if(d<bd&&Math.abs(angDiff(Math.atan2(p.y-player.y,p.x-player.x),player.a))<1.1){bd=d;hit=p}}
 if(hit)hitPed(hit,big)}
function knock(o,from,n){const a=Math.atan2(o.y-from.y,o.x-from.x);o.x+=Math.cos(a)*n;o.y+=Math.sin(a)*n;collide(o,o===player?8:7)}
function hitPed(p,big){
 if(p.fixed){sfx.blocked();say(p,'Ei! Have you gone mad? Security!',2.4);if(!p.shoutT||p.shoutT<tNow){p.shoutT=tNow+12;addSt({rep:-4});offence(1,'You attacked '+p.name+'.',1)}return}
 if(p.follow||p.hold){say(p,'Ei! I need help, not a fight!',2);return}
 // a student who is ready can block too
 if(p.fight&&!p.act&&Math.random()<(p.trait==='sporty'?.3:.15)){sfx.blocked();p.act={k:'guard',t:0,d:.4};p.fc=Math.min(p.fc||0,.35);return}
 sfx.punch(big);shake=big?5:3;if(p.pose==='sit'){if(p.seat)p.seat.occ=null;p.pose=null;p.seat=null}
 knock(p,player,big?14:6);puff(p.x,p.y,landH(p.x,p.y)+24,'dust',big?6:3);p.angryT=6;
 // a light punch doesn't stop one already on its way to you; a heavy one does
 if(big||!p.fp){p.act={k:'stagger',t:0,d:big?.5:.26};p.fp=null}
 if(p.fhp===undefined||!(p.fightT>tNow))p.fhp=p.guard?45:FT_HP;p.fightT=tNow+40;p.fhp-=(big?19:11)*(.85+st.fit/300);
 if(p.guard)return hitGuard(p);
 if(!p.fight&&p.state!=='flee'||p.beat!==1){p.beat=1;startFight(p)}
 if(p.fhp<=0)return knockOut(p);
 if(p.fight&&p.fhp<18&&p.trait!=='sporty'&&Math.random()<.4){runAway(p,pick(['Okay, okay! I\'m done!','I give up!','Chale, leave me!']))}
 else if(p.fight)p.fc=Math.max(p.fc||0,.12);else if(p.state==='flee')p.t=2.4}
function startFight(p){if(p.mem){p.mem.beat=1;p.rel=Math.max(0,(p.rel||30)-25)}if(FRIENDS[p.named])addRel(p.named,-20);p.want=null;addSt({rep:-3});
 if(st.hs&&st.hs.on&&p.home)addLoyal(p.home,-6);
 const brave=p.lect?0:p.named==='kojo'?1:p.named==='esi'||p.named==='abena'?.2:BRAVE[p.trait]??.5;
 if(Math.random()<brave){p.fight=1;p.fc=.45;p.path=null;p.pathT=0;say(p,pick(['You want to fight? Come!','Ei! You dey craze?','Herh! You will see!','Today today!']),2)}
 else runAway(p,p.lect?'Security! Security!':pick(['Ei! What did I do?','Help! Security!','Somebody help me!']));
 crowd(p);offence(p.lect?2:1,p.lect?'You hit a lecturer.':'You started a fight.',1)}
function runAway(p,line){p.fight=0;const a=Math.atan2(p.y-player.y,p.x-player.x)+(Math.random()-.5)*.6;p.fx=Math.cos(a);p.fy=Math.sin(a);p.state='flee';p.t=2.6;p.act=null;if(line)say(p,line,2)}
function knockOut(p){p.fight=0;p.beat=0;p.act=null;p.state='fallen';p.t=8;p.fhp=undefined;say(p,pick(['Ah... okay, you win.','Chale... I\'m tired.','My head...']),2.4);sfx.land(90);shake=6;
 addSt({rep:-3,fit:.6});floats.push({x:p.x,y:p.y-24,text:'Knocked down!',c:'#fcd116',t:1.6});offence(1,'You knocked down '+(p.mem&&p.mem.met||p.named?p.name:'a student')+'.',1)}
function hitGuard(g){g.wait=Math.max(g.wait,.9);if(!(g.hitT>tNow)){g.hitT=tNow+20;addSt({rep:-4});say(g,'You hit an officer?!',1.8);offence(1,'You hit a guard.',1)}
 if(g.fhp<=0){g.fhp=undefined;g.act=null;g.state='fallen';g.t=7;say(g,'Ah! My back!',2);sfx.land(90);floats.push({x:g.x,y:g.y-24,text:'Run!',c:'#fcd116',t:1.6});offence(1,'You knocked down a guard.',1)}}
// people nearby stop and shout
function crowd(p){if(FT.witT>tNow)return;FT.witT=tNow+6;let n=0;for(const q of peds){if(n>=4)break;if(q===p||q.hidden||q.guard||q.fight||q.fixed||q.follow||q.hold||q.state==='fallen'||q.pose||dist(q,player)>260)continue;n++;
  q.state='idle';q.t=4+Math.random()*3;q.a=Math.atan2(player.y-q.y,player.x-q.x);if(n<=2)say(q,pick(['Fight! Fight!','Ei! Separate them!','Somebody call security!','Chale, stop it!']),2.4);else q.act={k:'phone',t:0,d:3}}}

/* ---------- students who fight back ---------- */
function calm(p,line){p.fight=0;p.fp=null;p.act=null;p.state='idle';p.t=1.5;p.path=null;p.gk=null;if(line)say(p,line,2)}
function calmAll(line){fighters().forEach((p,i)=>calm(p,i?null:line));FT.pend=null;FT.hot=0}
function fightPed(p,dt){p.cool-=dt;if(p.bub){p.bub.t-=dt;if(p.bub.t<=0)p.bub=null}
 if(p.act){p.act.t+=dt;if(p.act.t>=p.act.d)p.act=null}
 p.angryT=1;const d=dist(p,player);p.fc=(p.fc||0)-dt;
 if(p.act&&p.act.k==='stagger'){p.state='idle';return}
 if(player.pose==='fallen'){calm(p,pick(['Next time, respect yourself!','Go and sleep!','Finished!']));return}
 if(player.veh||player.ins||player.sw||d>380||!(p.fightT>tNow)){calm(p,pick(['Come back here!','Coward!','Yes, run!']));return}
 // a punch on its way: you can see it coming and block or step back
 if(p.fp){p.fp.t-=dt;p.state='idle';if(p.fp.t<=0){p.fp=null;if(d<FT_REACH)takeHit(p)}return}
 if(d>27){guardGo(p,player.x,player.y,d>90?150:105,dt);return}
 p.state='idle';p.a+=clamp(angDiff(Math.atan2(player.y-p.y,player.x-p.x),p.a),-dt*10,dt*10);
 // two people at most swing at the same time
 if(p.fc<=0&&fighters().filter(q=>q.fp).length<2){p.fc=.95+Math.random()*.8;p.fp={t:.34};p.sd=-(p.sd||1);p.act={k:'punch',t:0,d:.52,wind:.3,side:p.sd,big:false}}}
function takeHit(p){const front=Math.abs(angDiff(Math.atan2(p.y-player.y,p.x-player.x),player.a))<1.3;FT.hot=5;
 if(FT.block&&front){sfx.blocked();st.sta=Math.max(0,(st.sta||0)-4);p.fc+=.35;return}
 const dmg=Math.min({sporty:7,party:5}[p.trait]||5,Math.max(0,st.hp-5));sfx.punch(false);shake=6;player.hurtT=.6;player.act=null;FT.pend=null;FT.cd=Math.max(FT.cd,.25);knock(player,p,7);
 addSt({hp:-dmg});floats.push({x:player.x,y:player.y-30,text:'-'+Math.round(dmg)+' health',c:'#ff7676',t:1});
 if(st.hp<=12)loseFight(p)}
// you lose: a few seconds on the ground, then you get up with a little health
function loseFight(p){say(p,'Sit down there!',2);player.vx=player.vy=0;player.pose='fallen';player.hold=null;sfx.lose();banner('Knocked down!','Eat, rest or see a doctor to get your health back',1);addSt({rep:-2});
 player.act={k:'down',t:0,d:3.4,lock:true,lbl:'Getting up...',fn:()=>{player.pose=null;addSt({hp:Math.max(0,25-st.hp)});st.sta=staminaMax()*.6;say(player,'Ouch...',1.2)}}}

/* ---------- each frame ---------- */
function fightTick(dt){FT.cd=Math.max(0,FT.cd-dt);FT.hot=Math.max(0,FT.hot-dt);if(FT.comboT>0){FT.comboT-=dt;if(FT.comboT<=0)FT.combo=0}
 if(FT.pend){FT.pend.t-=dt;if(FT.pend.t<=0){const b=FT.pend.big;FT.pend=null;if(canFight())punchLands(b)}}
 for(const g of SEC.list)if(g.act){g.act.t+=dt;if(g.act.t>=g.act.d)g.act=null}
 const F=fighters().filter(p=>dist(p,player)<260);
 FT.on=canFight()&&(F.length>0||FT.hot>0);FT.block=FT.on&&!busy()&&!!(keys.c||held.block);
 if(FT.block){const k=Math.exp(-dt*7);player.vx=(player.vx||0)*k;player.vy=(player.vy||0)*k}
 player.fist=FT.on&&!player.pose?FT.block?2:1:0;for(const p of peds)if(p.fight||p.fist)p.fist=p.fight?1:0;
 // the camera behind you slides to one side so you can see who you're fighting
 if(view==='tp'&&F.length&&!look.on){const q=F.reduce((a,b)=>dist(a,player)<dist(b,player)?a:b),df=angDiff(cam3.yaw,Math.atan2(q.y-player.y,q.x-player.x));if(dist(q,player)<70&&Math.abs(df)<.75)cam3.yaw+=(df<0?-1:1)*dt*1.6}
 // a guard who arrives ends it for the others: now it is about you
 if(F.length&&SEC.w&&SEC.list.some(g=>!g.hidden&&g.s==='chase'&&g.state!=='fallen'&&dist(g,player)<75))calmAll('Officer, this one started it!')}
function sorryCard(p){const nm=p.mem&&p.mem.met||p.named?p.name:'the student';card('Fighting '+nm,'"'+pick(['What is your problem?','You want more?'])+'"',[
 {t:'Say sorry',d:'They may forgive you, or not',fn:()=>{if(Math.random()<.45+st.rep/250){calm(p,'Hmm. Don\'t try it again.');p.beat=0;addSt({rep:1})}else{say(p,'Sorry for yourself!',1.8);p.fc=.4}}}],'#b91c1c',null,'Keep fighting')}

/* ---------- on the screen ---------- */
// the bar over somebody you're fighting
function foeBar(p,x,y){const w=46,k=clamp((p.fhp===undefined?FT_HP:p.fhp)/FT_HP,0,1);ctx.fillStyle='rgba(0,0,0,.7)';rr(x-w/2-2,y-5,w+4,10,4);ctx.fill();ctx.fillStyle=k<.35?'#facc15':'#ef4444';if(k>.02){rr(x-w/2,y-3,w*k,6,3);ctx.fill()}}
function fightBtns(){const on=canFight()&&!busy();$('bHit').style.visibility=on&&(FT.on||fightTarget(95))?'visible':'hidden';$('bBlock').style.visibility=on&&FT.on?'visible':'hidden'}
hold('bHit',()=>punch());hold('bBlock',()=>{held.block=true},()=>{held.block=false});
// during a fight a mouse click punches too (dragging still turns the camera)
{let c=null;cv.addEventListener('pointerdown',e=>{c=e.pointerType==='mouse'&&e.button===0&&FT.on?{x:e.clientX,y:e.clientY,t:tNow}:null});
 addEventListener('pointerup',e=>{if(c&&Math.hypot(e.clientX-c.x,e.clientY-c.y)<7&&tNow-c.t<.35)punch();c=null})}
