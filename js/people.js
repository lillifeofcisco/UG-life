// People: students walking around, their chat lines, and how you and they move on foot.

/* ---------- people ---------- */
const SHIRTS=['#e74c3c','#3498db','#f1c40f','#9b59b6','#1abc9c','#ecf0f1','#e67e22','#2ecc71','#34495e','#ff6f91','#d4ac0d'];
const SKINS=['#5b3a26','#6b4630','#4a2e1e','#7a5236','#3d2516'];
const DODGE=['Ei!','Chale!','Herh, slow down!','Massa, take time!','Eiii!','Driver, small small!'];
const CHAT=['Have you seen the timetable?','Jollof later?','Chale, exams dey come','I go Balme now','Who get the slides?','Sharp!','Bush canteen?','JQB is full again'];
const peds=[];
const player={x:0,y:0,a:-Math.PI/2,veh:null,step:0,bub:null,c:'#fcd116',sk:'#5b3a26',pant:'#1f2a44',cool:0,wet:true}; // wet: the pool doesn't stop you, you can go in
const notes=[];
function placeNote(n){for(let k=0;k<60;k++){const x=R(80,W-80),y=R(80,H-80);if(free(x,y,14)){n.x=x;n.y=y;n.t=0;return}}}


function footUpdate(dt){const k=kb();let dx=0,dy=0,mag=0;
 // what you're doing with your hands or body (opening a door, eating, sitting) holds you still
 if(player.act&&player.act.lock){footPhysics(dt,0,0,0,false);if(player.ins)inCollide(player,8);else collide(player,8);return}
 const vm=v3==='ready'?view:'top';
 if(vm==='fp'){let f=0,t=0;if(k.x||k.y){f=-k.y;t=k.x}else if(joy.on&&joy.m>.12){f=-joy.y;t=joy.x}
  player.a+=t*Math.min(2.4,Swim.turn())*dt;if(Math.abs(f)>.05){dx=Math.cos(player.a)*Math.sign(f);dy=Math.sin(player.a)*Math.sign(f);mag=Math.min(1,Math.abs(f))}}
 else{let ix=0,iy=0;if(k.x||k.y){const l=Math.hypot(k.x,k.y);ix=k.x/l;iy=k.y/l}else if(joy.on&&joy.m>.12){ix=joy.x;iy=joy.y}
  const m=Math.min(1,Math.hypot(ix,iy));
  if(m>.05){if(vm==='tp'){const ya=cam3.yaw,fx=Math.cos(ya),fy=Math.sin(ya);dx=fx*-iy+-fy*ix;dy=fy*-iy+fx*ix}else{dx=ix;dy=iy}
   const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;mag=m;
   // turn toward where you're going, quickly but not instantly
   const want=Math.atan2(dy,dx),df=angDiff(want,player.a),tr=Swim.turn();player.a+=clamp(df,-dt*tr,dt*tr)}}
 if(mag>0&&player.pose){standUp()}
 if(player.pose){footPhysics(dt,0,0,0,false);return}
 const run=(keys.shift||held.run)&&canRun()&&!player.puffT&&(st.sta===undefined||st.sta>1);
 // in the pool, the water decides how you move (js/pool.js)
 const al=dx*Math.cos(player.a)+dy*Math.sin(player.a);if(Swim.step(dt,vm==='fp'&&al<0?0:mag,run,mag?al:1))return;
 footPhysics(dt,dx,dy,mag,run);
 pushOffVeh(player,8);const hb=player.ins?inCollide(player,8):collide(player,8);if(hb){const sp=Math.hypot(player.vx,player.vy);if(sp>200&&!player.bonkT){player.bonkT=.8;shake=4;sfx.bump();player.hurtT=.6;say(player,'Ouch!',1);player.vx*=-.25;player.vy*=-.25}}
 if(player.bonkT)player.bonkT=Math.max(0,player.bonkT-dt)}

function pedUpdate(p,dt){if(p.hidden)return;if(p.guard)return guardUpdate(p,dt);if(p.fight&&p.state!=='fallen')return fightPed(p,dt);if(specialPed(p,dt)){p.cool-=dt;return}p.cool-=dt;if(p.bub){p.bub.t-=dt;if(p.bub.t<=0)p.bub=null}
 if(p.state==='fallen'){p.t-=dt;if(p.t<=0){p.state='idle';p.t=1}return}
 if(pedSit(p,dt))return;
 if(p.act&&p.act.d<1e8){p.act.t+=dt;if(p.act.t>=p.act.d)p.act=null}
 const pv=player.veh;
 if(pv&&Math.abs(pv.spd)>55){const dx=p.x-pv.x,dy=p.y-pv.y,d=Math.hypot(dx,dy);
  if(d<pv.len*.42+7){if(p.cool<=0){p.state='fallen';p.t=2.2;say(p,pick(['Ah! My jollof!','Ei! My phone!','Ow, chale!','My slides!']),2);cash(-5,'You paid '+fmtM(5)+' to say sorry'+(p.name&&p.mem&&p.mem.met?' to '+p.name:''),'Sorry money');if(p.mem){p.mem.hit=(p.mem.hit||0)+1;p.rel=Math.max(0,(p.rel||30)-15)}addSt({rep:-4,hp:0});p.cool=5;shake=5;offence(1,'You knocked somebody down.')}else{p.x+=dx/d*12;p.y+=dy/d*12}return}
  const s=Math.sign(pv.spd),ca=Math.cos(pv.a)*s,sa=Math.sin(pv.a)*s,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;
  if(f>0&&f<150&&Math.abs(l)<42&&p.state!=='flee'){p.state='flee';p.t=.7;const sd=l>=0?1:-1;p.fx=-sa*sd;p.fy=ca*sd;if(p.cool<=0&&Math.random()<.6){say(p,pick(DODGE),1.4);p.cool=2.5}}}
 if(p.state==='flee'){p.t-=dt;p.x+=p.fx*170*dt;p.y+=p.fy*170*dt;p.a=Math.atan2(p.fy,p.fx);p.step+=dt*16;collide(p,7);if(p.t<=0){p.state='idle';p.t=R(.4,1.4)}return}
 if(p.state==='idle'){pushOffVeh(p,7);p.t-=dt;if(p.t<=0){pickTarget(p);p.state='walk';p.st=0;if(Math.random()<.04&&!p.bub)say(p,pick(CHAT),2.2)}return}
 let dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
 if(d<8){p.state='idle';p.t=R(1,4);return}
 // on Legon Hill people follow the stairs and paths (js/hill-paths.js); everywhere else they walk straight
 const way=hillWay(p,p.tx,p.ty,dt);if(way){dx=way.x-p.x;dy=way.y-p.y;d=Math.max(1,Math.hypot(dx,dy))}
 const ox=p.x,oy=p.y;p.x+=dx/d*p.spd*dt;p.y+=dy/d*p.spd*dt;p.a=Math.atan2(dy,dx);p.step+=dt*p.spd*.16;
 pushOffVeh(p,7);collide(p,7);
 if(Math.hypot(p.x-ox,p.y-oy)<p.spd*dt*.3){p.st+=dt;if(p.st>1.2){p.state='idle';p.t=.3}}}
function pickTarget(p){if(routineTarget(p))return;for(let k=0;k<10;k++){const x=p.x+R(-320,320),y=p.y+R(-320,320);if(x<WX+40||y<40||x>W-40||y>H-40)continue;if(!free(x,y,9))continue;if((onHill(x,y)||onHill(p.x,p.y))&&!(hillOpen(x,y)&&hillClear(p.x,p.y,x,y)))continue;if(onRoad(x,y)&&Math.random()<.85)continue;p.tx=x;p.ty=y;return}p.tx=p.x;p.ty=p.y}

