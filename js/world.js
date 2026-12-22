// The world: puts the cars and people on the map, then updates everything each frame.

// spawn the world's vehicles and people now that the helpers exist
// the car park in front of Commonwealth Hall: your ride for the first mission is the blue one, and a red van waits by the wall.
// The bays right in front of the steps stay empty so people can get by
for(const[u,kind,col]of[[93.3,'car','#2f6fd6'],[-93.3,'car','#d9dde0'],[-120,'car','#7f8c8d'],[120,'car','#23282d'],[-173.3,'car','#8e1b1b'],[146.7,'car','#ecf0f1'],[200,'car','#4a5a66']]){const v=addVeh(kind,527,HY+u,Math.PI,col);v.parked=true;vehCollide(v)}
{const v=addVeh('trotro',615,HY-70,Math.PI/2,'#9b2436');v.parked=true;vehCollide(v)}
parkAt('balme','taxi','#c0392b',-240); // in the car park beside the terrace
parkAt('jqb','car','#8e1b1b',40);
parkAt('sarbah','okada','#d35400',-30);
parkAt('akuafo','okada','#16a085',30);
// The Main Gate trotro waits just off the southbound lane, so passing traffic
// is never stuck behind it at the junction.
{const t=addVeh('trotro',mx(1249)-14,my(563),Math.PI,'#f4f1ea');vehCollide(t)}
// Spawn only into a free lane footprint. The old deterministic node formula
// repeated some directed edges and could put NPCs on top of each other.
NPCK.forEach((k,i)=>{
 const v=addVeh(k,0,0,0,pick(NPCC[k]),true);v.cruise=k==='trotro'?150:R(160,215);
 let placed=false;
 for(let attempt=0;attempt<nodes.length*3&&!placed;attempt++){
  const n=(i*37+11+attempt)%nodes.length,adj=nodes[n].adj;if(!adj.length)continue;
  const e=adj[attempt%adj.length],A=nodes[n],Bn=nodes[e.to],t=R(.15,.85);
  const dx=Bn.x-A.x,dy=Bn.y-A.y,L=Math.hypot(dx,dy)||1,off=laneOff(e.w,v);
  if(t*L<trafficJunctionRadius(n)+v.len/2||(1-t)*L<trafficJunctionRadius(e.to)+v.len/2)continue;
  v.x=A.x+dx*t-dy/L*off;v.y=A.y+dy*t+dx/L*off;v.a=Math.atan2(dy,dx);
  // The player and peds already exist before world.js is loaded.
  if(!trafficObstacle(v,v.x,v.y,v.a)){v.from=n;v.to=e.to;v.lw=e.w;placed=true}
 }
 if(!placed)veh.splice(veh.indexOf(v),1);
});
{const pl=Object.values(P);for(let i=0;i<70;i++){let x,y,ok=false;for(let k=0;k<30&&!ok;k++){const p=pl[i%pl.length];x=p.x+R(-320,320);y=p.y+R(-260,260);ok=x>WX+20&&y>20&&x<W-20&&y<H-20&&free(x,y,9)&&!onRoad(x,y)}
 if(ok)peds.push({x,y,a:R(0,6.28),spd:R(38,62),c:pick(SHIRTS),sk:pick(SKINS),state:'idle',t:R(0,3),tx:x,ty:y,bub:null,step:R(0,6),cool:0,st:0,pant:pick(['#1f2a44','#2c3e50','#5d4037','#111'])})}}
for(let i=0;i<22;i++){const n={x:0,y:0,t:0};placeNote(n);notes.push(n)}
spawnPeople();spawnGuards();npcTick(0,true);

// keep a body's skeleton moving: expression, then the pose for this frame
function animate(o,dt,mood){if(!o.look){if(o===player)playerLook();else ensureLook(o)}const D=o._dims||(o._dims=dimsOf(o.look));o.expr=mood;animBody(o,dt);o.anim.hipY=D.hipY}
function update(dt){tNow+=dt;
 for(const v of veh){if(v.npc)npcUpdate(v,dt);else if(v.bub){v.bub.t-=dt;if(v.bub.t<=0)v.bub=null}suspUpdate(v,dt)}
 const o=player.veh||player;
 for(const p of peds){if(Math.abs(p.x-o.x)<1500&&Math.abs(p.y-o.y)<1200){pedUpdate(p,dt);if(!p.hidden&&Math.abs(p.x-o.x)<700&&Math.abs(p.y-o.y)<700){pedAware(p,dt);animate(p,dt,pedMood(p))}}}
 weatherUpdate(dt);fxUpdate(dt);poolTick(dt);
 if(player.ins)for(const q of IN[player.ins.t].people)animate(q,dt,q.happyT>0?'happy':q.visit?'talk':'neutral');
 if(mode!=='play'){if(!player.veh)animate(player,dt,playerMood());return}
 gameMin+=dt*.5;
 if(player.veh){driveUpdate(player.veh,dt);player.x=player.veh.x;player.y=player.veh.y}else{footUpdate(dt);bumpPeds(dt)}
 interactTick(dt);if(player.hurtT>0)player.hurtT-=dt;if(player.happyT>0)player.happyT-=dt;
 if(!player.veh)animate(player,dt,playerMood());
 if(!look.on&&player.veh&&view==='fp'){look.yaw*=Math.max(0,1-3*dt);look.pitch*=Math.max(0,1-2*dt)}
 if(player.bub){player.bub.t-=dt;if(player.bub.t<=0)player.bub=null}
 for(const n of notes){if(n.t>0){n.t-=dt;if(n.t<=0)placeNote(n);continue}if(Math.hypot(n.x-o.x,n.y-o.y)<26){cash(2,null,'Found money on the ground');n.t=45;n.x=-999}}
 if(mis)misUpdate(dt);
 studentUpdate(dt);npcTick(dt);needTick(dt);callTick(dt);hustleTick(dt);fightTick(dt);securityTick(dt);
 for(const f of floats){f.t-=dt;f.y-=30*dt}while(floats.length&&floats[0].t<=0)floats.shift();
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.display='none'}
 if(banT>0){banT-=dt;if(banT<=0)$('banner').style.display='none'}}

