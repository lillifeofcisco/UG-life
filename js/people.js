// People: students walking around, their chat lines, and how you and they move on foot.

/* ---------- people ---------- */
const SHIRTS=['#e74c3c','#3498db','#f1c40f','#9b59b6','#1abc9c','#ecf0f1','#e67e22','#2ecc71','#34495e','#ff6f91','#d4ac0d'];
const SKINS=['#5b3a26','#6b4630','#4a2e1e','#7a5236','#3d2516'];
const DODGE=['Ei!','Chale!','Herh, slow down!','Massa, take time!','Eiii!','Driver, small small!'];
const CHAT=['Have you seen the timetable?','Jollof later?','Chale, exams dey come','I go Balme now','Who get the slides?','Sharp!','Bush canteen?','JQB is full again'];
const peds=[];
const player={x:0,y:0,a:-Math.PI/2,veh:null,step:0,bub:null,c:'#fcd116',sk:'#5b3a26',pant:'#1f2a44',cool:0};
const notes=[];
function placeNote(n){for(let k=0;k<60;k++){const x=R(80,W-80),y=R(80,H-80);if(free(x,y,14)){n.x=x;n.y=y;n.t=0;return}}}


function footUpdate(dt){const k=kb(),run=(keys.shift||held.run)&&canRun(),sp=(run?245*runMul():140)*walkMul();let moved=false;
 if(view==='fp'){let f=0,t=0;if(k.x||k.y){f=-k.y;t=k.x}else if(joy.on&&joy.m>.12){f=-joy.y;t=joy.x}
  player.a+=t*2.4*dt;if(Math.abs(f)>.05){moved=true;player.x+=Math.cos(player.a)*f*sp*dt;player.y+=Math.sin(player.a)*f*sp*dt;player.step+=dt*sp*Math.abs(f)*.11}}
 else{let mx2=0,my2=0;
  if(k.x||k.y){const l=Math.hypot(k.x,k.y);mx2=k.x/l;my2=k.y/l}else if(joy.on&&joy.m>.12){mx2=joy.x;my2=joy.y}
  const m=Math.hypot(mx2,my2);
  if(m){moved=true;player.x+=mx2*sp*dt;player.y+=my2*sp*dt;player.a=Math.atan2(my2,mx2);player.step+=dt*sp*m*.11}}
 if(run&&moved)player.ran=true;
 pushOffVeh(player,8);collide(player,8)}

function pedUpdate(p,dt){if(p.hidden)return;if(specialPed(p,dt)){p.cool-=dt;return}p.cool-=dt;if(p.bub){p.bub.t-=dt;if(p.bub.t<=0)p.bub=null}
 if(p.state==='fallen'){p.t-=dt;if(p.t<=0){p.state='idle';p.t=1}return}
 const pv=player.veh;
 if(pv&&Math.abs(pv.spd)>55){const dx=p.x-pv.x,dy=p.y-pv.y,d=Math.hypot(dx,dy);
  if(d<pv.len*.42+7){if(p.cool<=0){p.state='fallen';p.t=2.2;say(p,pick(['Ah! My jollof!','Ei! My phone!','Ow, chale!','My slides!']),2);cash(-5,'You paid '+fmtM(5)+' to say sorry'+(p.name&&p.mem&&p.mem.met?' to '+p.name:''),'Sorry money');if(p.mem){p.mem.hit=(p.mem.hit||0)+1;p.rel=Math.max(0,(p.rel||30)-15)}addSt({rep:-4,hp:0});p.cool=5;shake=5}else{p.x+=dx/d*12;p.y+=dy/d*12}return}
  const s=Math.sign(pv.spd),ca=Math.cos(pv.a)*s,sa=Math.sin(pv.a)*s,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;
  if(f>0&&f<150&&Math.abs(l)<42&&p.state!=='flee'){p.state='flee';p.t=.7;const sd=l>=0?1:-1;p.fx=-sa*sd;p.fy=ca*sd;if(p.cool<=0&&Math.random()<.6){say(p,pick(DODGE),1.4);p.cool=2.5}}}
 if(p.state==='flee'){p.t-=dt;p.x+=p.fx*170*dt;p.y+=p.fy*170*dt;p.a=Math.atan2(p.fy,p.fx);p.step+=dt*16;collide(p,7);if(p.t<=0){p.state='idle';p.t=R(.4,1.4)}return}
 if(p.state==='idle'){p.t-=dt;if(p.t<=0){pickTarget(p);p.state='walk';p.st=0;if(Math.random()<.04&&!p.bub)say(p,pick(CHAT),2.2)}return}
 const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
 if(d<8){p.state='idle';p.t=R(1,4);return}
 const ox=p.x,oy=p.y;p.x+=dx/d*p.spd*dt;p.y+=dy/d*p.spd*dt;p.a=Math.atan2(dy,dx);p.step+=dt*p.spd*.16;
 pushOffVeh(p,7);collide(p,7);
 if(Math.hypot(p.x-ox,p.y-oy)<p.spd*dt*.3){p.st+=dt;if(p.st>1.2){p.state='idle';p.t=.3}}}
function pickTarget(p){if(routineTarget(p))return;for(let k=0;k<10;k++){const x=p.x+R(-320,320),y=p.y+R(-320,320);if(x<40||y<40||x>W-40||y>H-40)continue;if(!free(x,y,9))continue;if(onRoad(x,y)&&Math.random()<.85)continue;p.tx=x;p.ty=y;return}p.tx=p.x;p.ty=p.y}

