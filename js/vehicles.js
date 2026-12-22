// Vehicles: kinds (car, taxi, trotro, okada), the road network for traffic, and how
// cars drive, crash and follow the roads.

/* ---------- vehicles ---------- */
const VK={car:{len:44,wid:22,max:430,acc:270,turn:2.7},taxi:{len:44,wid:22,max:400,acc:250,turn:2.7},trotro:{len:62,wid:28,max:300,acc:170,turn:2.0},okada:{len:30,wid:11,max:390,acc:330,turn:3.6}};
const NAMES={car:'car',taxi:'taxi',trotro:'trotro',okada:'okada'};
// the real models on campus roads (their shapes are in vehicles3d.js). Handed out in turn
const MODELS={car:['corolla','vitz','rav4'],taxi:['astra','vitz','picanto'],trotro:['207','sprinter']};
const MODEL_N={corolla:'Toyota Corolla',vitz:'Toyota Vitz',rav4:'Toyota RAV4',astra:'Opel Astra',picanto:'Kia Picanto','207':'Mercedes 207',sprinter:'Mercedes Sprinter'};
function vehName(v){const m=MODEL_N[v.model];return !m?NAMES[v.kind]:v.kind==='car'?m:m+' '+NAMES[v.kind]}
const SLOGANS=['GOD DEY','NO KING AS GOD','SEE ME','SIKA ASEM','ONE MAN NO CHOP','PATIENCE'];
const veh=[];
function addVeh(kind,x,y,a,color,npc){const v=Object.assign({kind,x,y,a,spd:0,color,npc,bub:null,wait:0,stoppedFor:0,blockedFor:0,blockedBy:null,stuckFor:0,rerouteCooldown:0,back:null,backCooldown:0,backFail:0,force:0,stripe:pick(['#1f6fd1','#e74c3c','#16a085','#8e44ad']),slogan:pick(SLOGANS),pax:0},VK[kind]);const M=MODELS[kind];if(M)v.model=M[veh.filter(o=>o.kind===kind).length%M.length];veh.push(v);return v}
function parkAt(k,kind,color,side){const p=P[k];const x=p.x+p.dx*20-p.dy*side,y=p.y+p.dy*20+p.dx*side;const v=addVeh(kind,x,y,Math.atan2(p.dy,p.dx)+Math.PI/2,color);v.parked=true;vehCollide(v);return v}
const nodes=[],nkey=new Map();
function nodeOf(p){const k=Math.round(p.x)+','+Math.round(p.y);if(!nkey.has(k)){nkey.set(k,nodes.length);nodes.push({x:p.x,y:p.y,adj:[]})}return nkey.get(k)}
roads.forEach(r=>{if(r.quiet)return;const ids=r.pts.map(nodeOf);for(let i=0;i<ids.length-1;i++){const a=ids[i],b=ids[i+1];if(a===b)continue;nodes[a].adj.push({to:b,w:r.w});nodes[b].adj.push({to:a,w:r.w})}});
function nextNode(n,prev){const o=nodes[n].adj.filter(e=>e.to!==prev);return o.length?pick(o).to:prev}
function edgeW(a,b){const e=nodes[a].adj.find(e=>e.to===b);return e?e.w:60}
// roundabouts by node: the traffic tests load this file without a map
const nodeRound=nodes.map(n=>typeof ROUND==='undefined'?null:ROUND.find(c=>Math.hypot(c.x-n.x,c.y-n.y)<3)||null);
const NPCK=['taxi','trotro','car','taxi','car','trotro','taxi','car','okada','taxi','car','trotro','okada','car'];
const NPCC={taxi:['#c0392b','#2c3e50','#7f8c8d','#1e5f8c'],trotro:['#f4f1ea','#f2a51e','#2f6fae','#3aa08c'],car:['#ecf0f1','#34495e','#16a085','#7d3c98','#b7950b'],okada:['#e67e22','#2e86c1']};
function laneOff(w,v){return Math.max(0,Math.min(w/4+3,w/2-(v?v.wid/2:0)-2))}


function driveUpdate(v,dt){let thr=0,steer=0;const k=kb(),chase=v3==='ready'&&(view==='fp'||view==='tp');
 if(k.x||k.y){thr=-k.y;steer=k.x}
 else if(joy.on&&joy.m>.2){if(chase){steer=clamp(joy.x*1.3,-1,1);thr=clamp(-joy.y*1.3,-1,1);if(Math.abs(thr)<.15)thr=0}
  else{const df=angDiff(Math.atan2(joy.y,joy.x),v.a);steer=clamp(df*2.2,-1,1);thr=joy.m*(Math.abs(df)>1.7?.35:1)}}
 let brake=!!keys[' '];
 if(!brake&&held.run){if(v.spd>15)brake=true;else{thr=-1;if(!chase&&joy.on&&joy.m>.2)steer=-steer}}
 const ox=v.x,oy=v.y;drivePhysics(v,dt,thr,steer,brake,brake&&!!keys[' ']&&Math.abs(steer)>.5);
 const bx=v.x,by=v.y;if(vehCollide(v)){crashWall(v,bx,by)}
 for(const o of veh){if(o===v)continue;const dx=v.x-o.x,dy=v.y-o.y,d=Math.hypot(dx,dy),m=v.len*.36+o.len*.36;
  if(d<m&&d>.01){const p=m-d;v.x+=dx/d*p*(o.npc?.75:.6);v.y+=dy/d*p*(o.npc?.75:.6);o.x-=dx/d*p*(o.npc?.25:.4);o.y-=dy/d*p*(o.npc?.25:.4);vehCollide(o);
   const imp=crashVeh(v,o);if(imp>130){hurt(imp+40);if(o.npc&&!o.bub)say(o,pick(['Chale!','Herh, my car!','Massa, take time!','Who taught you?']),1.6)}vehCollide(v)}}}
function vehCollide(v){const ca=Math.cos(v.a),sa=Math.sin(v.a),off=v.len*.27,r=v.wid*.6;let hit=0;
 for(const s of[-1,1]){const bx=v.x+ca*off*s,by=v.y+sa*off*s,o={x:bx,y:by,car:1};const h=collide(o,r);if(h){v.x+=o.x-bx;v.y+=o.y-by;hit+=h}}return hit}

function pushOffVeh(p,r){for(const v of veh){const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),m=r+v.len*.34;if(d<m&&d>.01){p.x+=dx/d*(m-d);p.y+=dy/d*(m-d)}}}
// Traffic keeps a real footprint even at rest. SAT fits narrow okadas much
// better than a large circular radius (and works for angled vehicles too).
function trafficOverlap(x,y,a,v,o){
 const dx=o.x-x,dy=o.y-y,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(o.a),sb=Math.sin(o.a);
 if(Math.hypot(dx,dy)>(Math.hypot(v.len,v.wid)+Math.hypot(o.len,o.wid))/2+4)return 0;
 let depth=Infinity;
 for(const [ux,uy] of [[ca,sa],[-sa,ca],[cb,sb],[-sb,cb]]){
  const r1=(v.len/2+1)*Math.abs(ux*ca+uy*sa)+(v.wid/2+1)*Math.abs(-ux*sa+uy*ca);
  const r2=(o.len/2+1)*Math.abs(ux*cb+uy*sb)+(o.wid/2+1)*Math.abs(-ux*sb+uy*cb);
  const d=r1+r2-Math.abs(dx*ux+dy*uy);if(d<=0)return 0;depth=Math.min(depth,d);
 }return depth;
}
function trafficTouchesPerson(x,y,a,v,p,r){
 const dx=p.x-x,dy=p.y-y,ca=Math.cos(a),sa=Math.sin(a),f=dx*ca+dy*sa,l=-dx*sa+dy*ca;
 return Math.hypot(Math.max(0,Math.abs(f)-v.len/2),Math.max(0,Math.abs(l)-v.wid/2))<r+2;
}
// Return the actual obstruction, never a flag that can be disabled by a timer.
function trafficObstacle(v,x,y,a,allowEscape=false){
 const ca=Math.cos(a),sa=Math.sin(a),r=v.wid*.6;
 // Test the footprint against map solids; use the same two circles as vehCollide.
 for(const s of [-1,1])if(!free(x+ca*v.len*.27*s,y+sa*v.len*.27*s,r))return 'map';
 // Keep the vehicle centre on the road. The nose can swing past a
 // junction edge while turning; the solid-footprint test above still applies.
 if(!onRoad(x,y,0))return 'road';
 for(const o of veh){if(o===v)continue;
  const depth=trafficOverlap(x,y,a,v,o);if(depth>0){
   // If a player crash left an overlap, permit only a move that reduces it.
   if(allowEscape&&depth<trafficOverlap(v.x,v.y,v.a,v,o)-.001)continue;
   return o;
  }
 }
 if(!player.veh&&!player.ins&&trafficTouchesPerson(x,y,a,v,player,8))return 'person';
 for(const p of peds)if(!p.hidden&&trafficTouchesPerson(x,y,a,v,p,7))return 'person';
 return null;
}
// Sample the complete proposed motion, not just its destination. Also useful
// for checking a passing corridor before committing to the manoeuvre.
function trafficSweep(v,x,y,a,distance,allowEscape=false,moveA=a){
 const ca=Math.cos(moveA),sa=Math.sin(moveA),n=Math.max(1,Math.ceil(distance/4));
 for(let i=1;i<=n;i++){
  const d=distance*i/n,hit=trafficObstacle(v,x+ca*d,y+sa*d,a,allowEscape);
  if(hit)return {hit,clear:distance*(i-1)/n};
 }return {hit:null,clear:distance};
}
function trafficSegment(v){
 const A=nodes[v.from],B=nodes[v.to],len=Math.hypot(B.x-A.x,B.y-A.y)||1;
 const dx=(B.x-A.x)/len,dy=(B.y-A.y)/len;
 return {A,B,len,dx,dy,s:(v.x-A.x)*dx+(v.y-A.y)*dy,l:-(v.x-A.x)*dy+(v.y-A.y)*dx};
}
function trafficGoal(g,s,l){return {x:g.A.x+g.dx*s-g.dy*l,y:g.A.y+g.dy*s+g.dx*l}}
// A vehicle nobody is driving counts as stopped for good: parked cars, the
// Main Gate trotro and any car the player leaves in the road.
function trafficStationary(o){
 if(!o||typeof o!=='object')return false;
 if(o.parked)return true;
 if(!o.npc)return o!==player.veh&&Math.abs(o.spd||0)<7;
 return o.stoppedFor>=2.5;
}
// How far a driver has strayed from its own lane: heading error plus
// sideways error. In a stand-off, the driver further out of line backs off.
function trafficMisalign(v){
 if(v.from===undefined||v.to===undefined)return 0;
 const g=trafficSegment(v),l=v.pass?v.pass.l:laneOff(v.lw,v);
 return Math.abs(angDiff(v.a,Math.atan2(g.dy,g.dx)))+Math.abs(g.l-l)/Math.max(20,v.lw);
}
// Two stopped NPCs nose to nose never clear by waiting. Exactly one of them
// reverses a short way: the one more out of line, or the other if that one
// has just failed to reverse. Ties go by spawn order, so both never back off.
function trafficShouldBack(v,o){
 if(!o||typeof o!=='object'||!o.npc||o.back||Math.abs(o.spd)>6||o.wait<1)return false;
 if(o.ring)return true; // nobody reverses round a roundabout
 if(o.backFail>0&&!(v.backFail>0))return true;
 if(v.backFail>0&&!(o.backFail>0))return false;
 const a=trafficMisalign(v),b=trafficMisalign(o);
 if(Math.abs(a-b)>.05)return a>b;
 return veh.indexOf(v)>veh.indexOf(o);
}
// A pass is a short, pre-checked route on the current road, with a clear merge
// point. A moving oncoming vehicle is never treated as a parked obstruction.
function trafficPass(v,g,o){
 if(!trafficStationary(o))return null;
 const along=(o.x-g.A.x)*g.dx+(o.y-g.A.y)*g.dy;
 const ol=-(o.x-g.A.x)*g.dy+(o.y-g.A.y)*g.dx;
 if(along<g.s-2)return null;
 const outer=v.lw/2-v.wid/2-2,normal=laneOff(v.lw,v);
 const opposition=Math.cos(o.a)*g.dx+Math.sin(o.a)*g.dy<-.3;
 const end=along+o.len/2+v.len/2+10;
 if(end+20>g.len-(nodeRound[v.to]?nodeRound[v.to].o:0))return null;
 // First prefer our own right-hand side. Only pass left around a stopped
 // same-direction or parked vehicle; never claim the oncoming lane head-on.
 const offsets=opposition?[normal,outer]:[normal,outer,-normal,-outer];
 for(const l of offsets){
  if(Math.abs(l-ol)<(v.wid+o.wid)/2+3||Math.abs(l-g.l)<3)continue;
  const entry=trafficGoal(g,Math.min(along-5,g.s+28),l);
  const exit=trafficGoal(g,end,l);
  const ea=Math.atan2(entry.y-v.y,entry.x-v.x),ed=Math.hypot(entry.x-v.x,entry.y-v.y);
  if(ed<2||ed>80||Math.abs(angDiff(ea,v.a))>Math.PI*.65)continue;
  if(trafficSweep(v,v.x,v.y,ea,ed).hit)continue;
  const forward=Math.atan2(g.dy,g.dx);
  if(trafficSweep(v,entry.x,entry.y,forward,Math.hypot(exit.x-entry.x,exit.y-entry.y)).hit)continue;
  // Do not enter the corridor if moving oncoming traffic could reach it.
  if(l<0&&veh.some(q=>q!==v&&q.pass&&((q.from===v.from&&q.to===v.to)||(q.from===v.to&&q.to===v.from))&&dist(v,q)<end-g.s+80))continue;
  if(l<0&&veh.some(q=>q!==v&&q!==o&&q.npc&&q.from===v.to&&q.to===v.from&&
    (q.x-g.A.x)*g.dx+(q.y-g.A.y)*g.dy>=g.s-10&&
    (q.x-g.A.x)*g.dx+(q.y-g.A.y)*g.dy<=end+Math.max(90,q.spd*2)))continue;
  return {l,end,entryS:Math.min(along-5,g.s+28),started:false,obstacle:o};
 }return null;
}
// Hold one junction reservation until the owner clears its outgoing lane.
// This prevents two NPCs from blocking each other's turn in the intersection.
const trafficJunctions=new Map();
function trafficJunctionRadius(n){
 const A=nodes[n];if(nodeRound[n])return nodeRound[n].o+20;
 return Math.min(66,...A.adj.map(e=>dist(A,nodes[e.to])*.32));
}
function trafficJunctionLimit(v,g){
 if(v.junction!==undefined&&v.junction!==null){
  const n=v.junction,r=trafficJunctionRadius(n);
  if((v.from===n&&g.s>=Math.min(r+v.len/2,g.len*.45))||dist(v,nodes[n])>r+v.len/2+85){
   if(trafficJunctions.get(n)===v)trafficJunctions.delete(n);v.junction=null;
  }
 }
 if(nodeRound[v.to])return trafficRingEntry(v,g);
 const n=v.to,r=trafficJunctionRadius(n),left=g.len-g.s,stop=Math.min(r+v.len/2,g.len*.45);
 if(left>stop+Math.max(25,v.spd*v.spd/840+15)||v.junction===n)return Infinity;
 let owner=trafficJunctions.get(n);
 if(owner&&(!owner.npc||!veh.includes(owner))){trafficJunctions.delete(n);owner=null}
 if(!owner&&(v.junction===null||v.junction===undefined)){
  trafficJunctions.set(n,v);v.junction=n;return Infinity;
 }
 if(owner===v)return Infinity;
 // An owner stuck for a long time hands the junction on. The footprint checks
 // still keep both apart; this only stops a queue waiting on it forever.
 if(owner&&owner.stuckFor>8&&(v.junction===null||v.junction===undefined)){
  trafficJunctions.set(n,v);v.junction=n;return Infinity;
 }
 return Math.sqrt(840*Math.max(0,left-stop));
}
// ---------- roundabouts ----------
// A driver waits at the edge until there is a gap, then follows a line round the island to its exit.
// Everyone goes anticlockwise (Ghana drives on the right). A small circle takes one vehicle at a time.
const TAU=Math.PI*2;
function trafficRingEntry(v,g){
 // on a narrow road wait further back, so a trotro coming off the circle can swing past
 const c=nodeRound[v.to],n=v.to,left=g.len-g.s,stop=c.o+v.len/2+(v.lw>60?4:34);
 if(left>stop+Math.max(25,v.spd*v.spd/840+15))return Infinity;
 if(trafficRingFree(v,g,c,n)){
  if(left<=stop+8)trafficRingStart(v,n,nextNode(n,v.from));
  return Infinity;
 }
 return Math.sqrt(840*Math.max(0,left-stop));
}
// where a road meets the circle, for a lane l to the right of its middle: ux,uy points from the circle out along the road
function ringAngle(c,ux,uy,l,out){const k=Math.asin(Math.min(.9,l/c.r)),a=Math.atan2(uy,ux);return out?a+k:a-k}
function trafficRingFree(v,g,c,n){
 const on=veh.filter(o=>o!==v&&o.ring&&o.ring.n===n);
 if(on.length>=Math.max(1,Math.floor(TAU*c.r/170)))return false;
 const at=ringAngle(c,-g.dx,-g.dy,laneOff(v.lw,v),false);
 return on.every(o=>{const a=Math.atan2(o.y-c.y,o.x-c.x),up=((a-at)%TAU+TAU)%TAU*c.r;return up>120&&TAU*c.r-up>75});
}
function trafficRingStart(v,n,to){
 const c=nodeRound[n],F=nodes[v.from],T=nodes[to],unit=q=>{const l=Math.hypot(q.x-c.x,q.y-c.y)||1;return[(q.x-c.x)/l,(q.y-c.y)/l]};
 const[ix,iy]=unit(F),[ox,oy]=unit(T),w=edgeW(n,to),l=laneOff(w,v);
 // from the road, or from wherever on the circle the driver already is
 const r0=Math.hypot(v.x-c.x,v.y-c.y),on=r0<c.r+12,a0=on?Math.atan2(v.y-c.y,v.x-c.x):ringAngle(c,ix,iy,laneOff(v.lw,v),false)-(c.r>60?.18:0);
 let a1=ringAngle(c,ox,oy,l,true)+(c.r>60?.18:0),turn=((a0-a1)%TAU+TAU)%TAU;if(turn>TAU-.6)turn=0;
 const p=[],m=Math.max(1,Math.ceil(turn*c.r/12));
 for(let i=0;i<=m;i++){const a=a0-turn*i/m;p.push({x:c.x+Math.cos(a)*c.r,y:c.y+Math.sin(a)*c.r})}
 for(const d of[c.o-6,c.o+16])p.push({x:c.x+ox*d-oy*l,y:c.y+oy*d+ox*l});
 v.ring={n,to,p,i:0,t:0};v.from=n;v.to=to;v.lw=w;v.pass=null;v.back=null;v.wait=0;
}
function trafficRing(v,dt){
 const q=v.ring,L=q.p;q.t+=dt;
 while(q.i<L.length-1&&(Math.hypot(L[q.i].x-v.x,L[q.i].y-v.y)<14||Math.hypot(L[q.i+1].x-v.x,L[q.i+1].y-v.y)<Math.hypot(L[q.i+1].x-L[q.i].x,L[q.i+1].y-L[q.i].y)))q.i++;
 const goal=L[q.i],d=Math.hypot(goal.x-v.x,goal.y-v.y);
 if(q.i===L.length-1&&d<14){v.ring=null;v.wait=0;return}
 const da=Math.atan2(goal.y-v.y,goal.x-v.x),turn=angDiff(da,v.a);let a=v.a+clamp(turn,-dt*4,dt*4);
 if(trafficObstacle(v,v.x,v.y,a,true))a=v.a;
 const want=Math.abs(turn)>.9?20:Math.min(v.cruise||90,nodeRound[q.n].r>60?95:70);
 const scan=trafficSweep(v,v.x,v.y,a,Math.min(d,Math.max(16,v.spd*v.spd/840+12)),true,da);
 let speed=Math.max(0,v.spd+clamp(Math.min(want,scan.hit?Math.sqrt(840*Math.max(0,scan.clear-6)):want)-v.spd,-420*dt,160*dt));
 const step=Math.min(d,speed*dt),move=trafficSweep(v,v.x,v.y,a,step,true,da);
 if(!move.hit&&step>0){v.x+=Math.cos(da)*step;v.y+=Math.sin(da)*step;v.a=a;v.spd=speed}else{v.spd=0;if(!trafficObstacle(v,v.x,v.y,a,true))v.a=a}
 if(scan.hit&&v.spd<8){v.wait+=dt;if(v.wait>1.3&&!v.bub&&Math.random()<.02)say(v,pick(['Pii pii!','Move small!','Herh!']),1.2);
  // pushed off the line by a crash: find the way again from here
  if(v.wait>5){trafficRingStart(v,q.n,q.to)}}
 else v.wait=Math.max(0,v.wait-dt*2);
}
function rerouteBlockedTraffic(v,g){
 if(!nodes[v.from].adj.some(e=>e.to!==v.to))return false;
 const target=trafficGoal(g,0,-laneOff(v.lw,v)),dx=target.x-v.x,dy=target.y-v.y,distance=Math.hypot(dx,dy);
 const angle=Math.atan2(dy,dx);
 if(trafficSweep(v,v.x,v.y,v.a,Math.min(distance,40),true,angle).hit)return false;
 if(v.junction!==undefined&&trafficJunctions.get(v.junction)===v)trafficJunctions.delete(v.junction);
 const from=v.from;v.from=v.to;v.to=from;v.lw=edgeW(v.from,v.to);v.pass=null;v.junction=null;
 v.wait=0;v.blockedFor=0;v.blockedBy=null;v.rerouteCooldown=4;return true;
}
function npcUpdate(v,dt){
 if(v.bub){v.bub.t-=dt;if(v.bub.t<=0)v.bub=null}
 v.stoppedFor=Math.abs(v.spd)<6?v.stoppedFor+dt:0;
 // Time without real forward progress, counting stops and reversing alike.
 v.stuckFor=v.spd>8?Math.max(0,(v.stuckFor||0)-dt*2):(v.stuckFor||0)+dt;
 if(v.rerouteCooldown>0)v.rerouteCooldown=Math.max(0,v.rerouteCooldown-dt);
 if(v.backCooldown>0)v.backCooldown=Math.max(0,v.backCooldown-dt);
 if(v.backFail>0)v.backFail=Math.max(0,v.backFail-dt);
 if(v.dazed>0){v.dazed-=dt;v.spd*=Math.max(0,1-dt*3);v.pass=null;v.back=null;return}
 if(v.ring){trafficRing(v,dt);return}
 const g=trafficSegment(v);let normal=laneOff(v.lw,v);
 // Two wide vehicles (trotro and trotro) do not fit side by side in their
 // normal lanes on a narrow road, so both keep closer to their own kerb.
 for(const o of veh){
  if(o===v||!o.npc||o.from!==v.to||o.to!==v.from)continue;
  const os=(o.x-g.A.x)*g.dx+(o.y-g.A.y)*g.dy,need=(v.wid+o.wid)/2+8;
  if(os>g.s-10&&os<g.s+220&&normal+laneOff(o.lw,o)<need)normal=Math.max(normal,Math.min(v.lw/2-1,need/2+.5));
 }
 // Reversing out of a stand-off: slowly, checked like any other move, and
 // turning the nose back towards the lane so the next try is straighter.
 if(v.back){
  const b=v.back;b.t+=dt;
  const step=Math.min(b.left,32*dt),ra=v.a+Math.PI;
  let a=v.a+clamp(angDiff(Math.atan2(g.dy,g.dx),v.a),-dt*.9,dt*.9);
  if(trafficObstacle(v,v.x,v.y,a,true))a=v.a;
  const move=trafficSweep(v,v.x,v.y,a,step,true,ra);
  if(move.hit){if(b.left>b.total-4)v.backFail=6;v.back=null;v.spd=0;v.backCooldown=2;v.wait=Math.min(v.wait,1.5);return}
  v.x+=Math.cos(ra)*step;v.y+=Math.sin(ra)*step;v.a=a;v.spd=-step/dt;b.left-=step;
  if(b.left<=0||b.t>3){v.back=null;v.spd=0;v.backCooldown=3;v.wait=0}
  return;
 }
 if(v.pass&&(g.s>=v.pass.end||v.pass.obstacle===player.veh))v.pass=null;
 const endpoint=trafficGoal(g,g.len,normal);
 const junctionLimit=trafficJunctionLimit(v,g);
 if(v.ring)return;
 if(junctionLimit===Infinity&&!v.pass&&(dist(v,endpoint)<Math.max(14,v.len*.48)||g.s>=g.len-Math.max(8,v.len*.4)-(nodes[v.to].adj.length===1?v.len*.55+10:0))){
  const f=v.from;v.from=v.to;v.to=nextNode(v.to,f);v.lw=edgeW(v.from,v.to);v.wait=0;return;
 }
 // Track a point ahead on the assigned lane rather than aiming at the end
 // of the entire road, which can leave riders drifting across lanes.
 let l=v.pass?v.pass.l:normal,look=Math.max(24,Math.min(65,v.spd*.35));
 let s=Math.min(g.len,Math.max(look,g.s+look));
 if(v.pass&&!v.pass.started){s=v.pass.entryS;if(Math.abs(g.l-l)<3||g.s>=s-3){v.pass.started=true;s=Math.min(g.len,g.s+look)}}
 const goal=trafficGoal(g,s,l),da=Math.atan2(goal.y-v.y,goal.x-v.x);
 const turn=angDiff(da,v.a);let a=v.a+clamp(turn,-dt*5,dt*5);
 if(trafficObstacle(v,v.x,v.y,a,true))a=v.a;
 const cruise=v.cruise*(v.lw>90?1.25:1),maxSpeed=v.pass?Math.min(cruise,55):cruise;
 const desired=Math.abs(turn)>.9?Math.min(maxSpeed,18):maxSpeed*(Math.abs(turn)>.75?.25:Math.abs(turn)>.35?.55:1);
 // Leave braking space; if an obstacle appears suddenly, the swept check
 // below is a separate hard stop so even a large frame cannot tunnel.
 const horizon=Math.max(18,v.spd*v.spd/(2*420)+15);
 // Escape-aware: two vehicles left touching may still move apart.
 const scan=trafficSweep(v,v.x,v.y,a,horizon,true,da);
 const safeSpeed=scan.hit?Math.sqrt(2*420*Math.max(0,scan.clear-8)):desired;
 let speed=v.spd+clamp(Math.min(desired,safeSpeed,junctionLimit)-v.spd,-420*dt,160*dt);
 speed=Math.max(0,Math.min(speed,junctionLimit));
 const step=Math.min(Math.hypot(goal.x-v.x,goal.y-v.y),speed*dt);
 const move=trafficSweep(v,v.x,v.y,a,step,true,da);
 // Rotate only into clear space; a stationary vehicle remains an obstacle.
 if(!move.hit&&step>0){v.x+=Math.cos(da)*step;v.y+=Math.sin(da)*step;v.a=a;v.spd=speed;}
 else{v.spd=0;if(!trafficObstacle(v,v.x,v.y,a,true))v.a=a}
 const blocked=scan.hit&&(v.spd<8||move.hit);
 const obstruction=scan.hit&&typeof scan.hit==='object'?scan.hit:null;
 const stationaryBlocker=trafficStationary(obstruction);
 if(blocked&&stationaryBlocker){
  if(v.blockedBy===obstruction)v.blockedFor+=dt;else{v.blockedBy=obstruction;v.blockedFor=dt}
 }else{v.blockedBy=null;v.blockedFor=0}
 if(blocked){
  v.wait+=dt;
  if(v.wait>1.3&&!v.bub&&Math.random()<.02)say(v,pick(['Pii pii!','Move small!','Herh!']),1.2);
  // A crooked driver pinned against something that will not move (a parked
  // car, a wall, the kerb) also backs off and straightens up before retrying.
  const pinned=(stationaryBlocker||scan.hit==='map'||scan.hit==='road')&&v.wait>=3.5&&!v.backFail&&trafficMisalign(v)>.15;
  if(v.wait>=2.5&&!v.pass&&!v.backCooldown&&(pinned||trafficShouldBack(v,obstruction))){
   v.back={left:30,total:30,t:0};v.pass=null;v.blockedFor=0;return;
  }
  if(v.blockedFor>=5&&!v.pass&&stationaryBlocker&&junctionLimit===Infinity){
   const pass=trafficPass(v,g,obstruction);v.blockedFor=0;if(pass){v.pass=pass;v.wait=0}
  }
  // A newly blocked pass is cancelled and reassessed, never forced through.
  if(v.wait>=4&&v.pass){v.pass=null;v.wait=1.5}
  // At a junction, retry a different connected road if the selected turn
  // leads into a fixed obstruction. No teleport or backwards lane jump.
  if(v.wait>=5&&!v.pass&&!nodeRound[v.from]&&g.s<v.len*1.5&&(scan.hit==='map'||scan.hit==='road'||v.junction===v.from)){
   const options=nodes[v.from].adj.filter(e=>e.to!==v.to);
   for(const e of options){
    const B=nodes[e.to],dx=B.x-g.A.x,dy=B.y-g.A.y,L=Math.hypot(dx,dy)||1,off=laneOff(e.w,v);
    const x=g.A.x+dx/L*40-dy/L*off,y=g.A.y+dy/L*40+dx/L*off;
    const angle=Math.atan2(y-v.y,x-v.x),distance=Math.hypot(x-v.x,y-v.y);
    if(!trafficSweep(v,v.x,v.y,angle,Math.min(distance,30)).hit){v.to=e.to;v.lw=e.w;v.wait=0;break}
   }
  }
  // A blocked edge may terminate at the map boundary or run too close to a
  // solid building. After a sustained geometry stop, try a checked U-turn.
  if(v.wait>=8&&!v.pass&&(scan.hit==='map'||scan.hit==='road')&&g.s>v.len&&g.s<g.len){
   const goal=trafficGoal(g,Math.max(0,g.s-32),-normal);
   const angle=Math.atan2(goal.y-v.y,goal.x-v.x),distance=Math.hypot(goal.x-v.x,goal.y-v.y);
   if(!trafficSweep(v,v.x,v.y,v.a,Math.min(22,distance),false,angle).hit){
    if(v.junction===v.to&&trafficJunctions.get(v.to)===v){trafficJunctions.delete(v.to);v.junction=null}
    const f=v.from;v.from=v.to;v.to=f;v.wait=0;
   }
  }
  if(v.wait>=10&&!v.pass&&stationaryBlocker&&!v.rerouteCooldown){
   if(rerouteBlockedTraffic(v,g))return;
   v.rerouteCooldown=3;
  }
 }else{v.wait=Math.max(0,v.wait-dt*2);v.blockedBy=null;v.blockedFor=0}
}
