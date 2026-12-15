// Vehicles: kinds (car, taxi, trotro, okada), the road network for traffic, and how
// cars drive, crash and follow the roads.

/* ---------- vehicles ---------- */
const VK={car:{len:44,wid:22,max:430,acc:270,turn:2.7},taxi:{len:44,wid:22,max:400,acc:250,turn:2.7},trotro:{len:62,wid:28,max:300,acc:170,turn:2.0},okada:{len:30,wid:11,max:390,acc:330,turn:3.6}};
const NAMES={car:'car',taxi:'taxi',trotro:'trotro',okada:'okada'};
const SLOGANS=['GOD DEY','NO KING AS GOD','SEE ME','SIKA ASEM','ONE MAN NO CHOP','PATIENCE'];
const veh=[];
function addVeh(kind,x,y,a,color,npc){const v=Object.assign({kind,x,y,a,spd:0,color,npc,bub:null,wait:0,force:0,stripe:pick(['#1f6fd1','#e74c3c','#16a085','#8e44ad']),slogan:pick(SLOGANS),pax:0},VK[kind]);veh.push(v);return v}
function parkAt(k,kind,color,side){const p=P[k];const x=p.x+p.dx*20-p.dy*side,y=p.y+p.dy*20+p.dx*side;const v=addVeh(kind,x,y,Math.atan2(p.dy,p.dx)+Math.PI/2,color);vehCollide(v);return v}
const nodes=[],nkey=new Map();
function nodeOf(p){const k=Math.round(p.x)+','+Math.round(p.y);if(!nkey.has(k)){nkey.set(k,nodes.length);nodes.push({x:p.x,y:p.y,adj:[]})}return nkey.get(k)}
roads.forEach(r=>{const ids=r.pts.map(nodeOf);for(let i=0;i<ids.length-1;i++){const a=ids[i],b=ids[i+1];if(a===b)continue;nodes[a].adj.push({to:b,w:r.w});nodes[b].adj.push({to:a,w:r.w})}});
function nextNode(n,prev){const o=nodes[n].adj.filter(e=>e.to!==prev);return o.length?pick(o).to:prev}
function edgeW(a,b){const e=nodes[a].adj.find(e=>e.to===b);return e?e.w:60}
const NPCK=['taxi','trotro','car','taxi','car','trotro','taxi','car','okada','taxi','car','trotro','okada','car'];
const NPCC={taxi:['#c0392b','#2c3e50','#7f8c8d','#1e5f8c'],trotro:['#f4f1ea'],car:['#ecf0f1','#34495e','#16a085','#7d3c98','#b7950b'],okada:['#e67e22','#2e86c1']};
function laneOff(w){return w/4+3}


function driveUpdate(v,dt){let thr=0,steer=0;const k=kb();
 if(k.x||k.y){thr=-k.y;steer=k.x}
 else if(joy.on&&joy.m>.2){if(view==='fp'){steer=clamp(joy.x*1.3,-1,1);thr=clamp(-joy.y*1.3,-1,1);if(Math.abs(thr)<.15)thr=0}
  else{const df=angDiff(Math.atan2(joy.y,joy.x),v.a);steer=clamp(df*2.2,-1,1);thr=joy.m*(Math.abs(df)>1.7?.35:1)}}
 const off=!onRoad(v.x,v.y),max=v.max*(off?(v.kind==='okada'?.8:.58):1)*driveMul();
 if(keys[' ']){if(Math.abs(v.spd)>10)v.spd-=Math.sign(v.spd)*750*dt;else v.spd=0}
 else if(held.run){if(v.spd>15)v.spd-=750*dt;else{v.spd=Math.max(v.spd-v.acc*.7*dt,-v.max*.3);if(view==='top'&&joy.on&&joy.m>.2){steer=-steer}}}
 else if(thr>0)v.spd+=(v.spd<0?v.acc*2.5:v.acc)*thr*dt;
 else if(thr<0)v.spd+=(v.spd>0?-v.acc*2.5:-v.acc*.7)*-thr*dt;
 else v.spd-=v.spd*1.2*dt;
 if(v.spd>max)v.spd=Math.max(max,v.spd-500*dt);if(v.spd<-v.max*.3)v.spd=-v.max*.3;
 let tf=clamp(Math.abs(v.spd)/110,0,1)*Math.sign(v.spd);if(thr>0&&Math.abs(v.spd)<50)tf=Math.max(tf,.45);
 v.a+=steer*v.turn*tf*dt*(1-.3*Math.min(Math.abs(v.spd)/v.max,1));
 v.x+=Math.cos(v.a)*v.spd*dt;v.y+=Math.sin(v.a)*v.spd*dt;
 const before=Math.abs(v.spd);
 if(vehCollide(v)){if(before>180){shake=Math.min(12,before/35);sfx.bump();hurt(before)}v.spd*=-.25}
 for(const o of veh){if(o===v)continue;const dx=v.x-o.x,dy=v.y-o.y,d=Math.hypot(dx,dy),m=v.len*.36+o.len*.36;
  if(d<m&&d>.01){const p=m-d;v.x+=dx/d*p*(o.npc?1:.6);v.y+=dy/d*p*(o.npc?1:.6);if(!o.npc){o.x-=dx/d*p*.4;o.y-=dy/d*p*.4;vehCollide(o)}
   if(Math.abs(v.spd)>130){shake=Math.min(10,Math.abs(v.spd)/40);sfx.bump();hurt(Math.abs(v.spd));if(o.npc&&!o.bub)say(o,pick(['Chale!','Herh, my car!','Massa, take time!','Who taught you?']),1.6)}v.spd*=.5;vehCollide(v)}}}
function vehCollide(v){const ca=Math.cos(v.a),sa=Math.sin(v.a),off=v.len*.27,r=v.wid*.6;let hit=0;
 for(const s of[-1,1]){const bx=v.x+ca*off*s,by=v.y+sa*off*s,o={x:bx,y:by};const h=collide(o,r);if(h){v.x+=o.x-bx;v.y+=o.y-by;hit+=h}}return hit}

function pushOffVeh(p,r){for(const v of veh){const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy),m=r+v.len*.34;if(d<m&&d>.01){p.x+=dx/d*(m-d);p.y+=dy/d*(m-d)}}}
function npcUpdate(v,dt){const A=nodes[v.from],Bn=nodes[v.to];let dx=Bn.x-A.x,dy=Bn.y-A.y;const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;
 const off=laneOff(v.lw),tx=Bn.x-dy*off,ty=Bn.y+dx*off,ex=tx-v.x,ey=ty-v.y,d=Math.hypot(ex,ey);
 if(d<14){const f=v.from;v.from=v.to;v.to=nextNode(v.to,f);v.lw=edgeW(v.from,v.to);return}
 if(v.bub){v.bub.t-=dt;if(v.bub.t<=0)v.bub=null}
 let block=false;const ca=Math.cos(v.a),sa=Math.sin(v.a);
 const chk=(ox,oy,rad)=>{const rx=ox-v.x,ry=oy-v.y,f=rx*ca+ry*sa,l=-rx*sa+ry*ca;return f>0&&f<v.len/2+46+rad&&Math.abs(l)<v.wid/2+rad+3};
 if(v.force>0)v.force-=dt;else{
  for(const o of veh)if(o!==v&&chk(o.x,o.y,o.wid/2)){block=true;break}
  if(!block&&!player.veh&&chk(player.x,player.y,8))block=true;
  if(!block)for(const p of peds)if(!p.hidden&&chk(p.x,p.y,7)){block=true;break}}
 if(block){v.wait+=dt;if(v.wait>1.3&&!v.bub&&Math.random()<.02)say(v,pick(['Pii pii!','Move small!','Herh!']),1.2);if(v.wait>3){v.force=1.4;v.wait=0}}else v.wait=Math.max(0,v.wait-dt);
 const tgt=block?0:v.cruise*(v.lw>90?1.25:1);v.spd+=clamp(tgt-v.spd,-420*dt,160*dt);
 const da=Math.atan2(ey,ex);v.a+=angDiff(da,v.a)*Math.min(1,7*dt);
 const step=Math.min(d,v.spd*dt);v.x+=ex/d*step;v.y+=ey/d*step}
