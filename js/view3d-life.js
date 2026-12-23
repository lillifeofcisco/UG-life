// More of the 3D view: skinned people (you and everyone else), your hands in first
// person, the rooms inside buildings with doors that swing, benches and ATMs, rain,
// puddles, wet roads, wind in the trees, dust and skid marks, and the three cameras
// (first person, behind you, and from above), which all look at the same 3D world.

let pRig=null,fpArms=null,rainLines=null,puddleM=null,fxPts=null,skidM=null,SW=null,asphM=null,roomSign=null,phoneOnCharge=null,lastSkidN=-1,puddleT=0;
const ceilings=[],inMesh=new Map(),doorMesh={},roomDoorMesh=[],CV={};
const VIEWS=['tp','fp','top'],VNAME={tp:'Camera: behind',fp:'Camera: eyes',top:'Camera: above'};

/* ---------- wind in the trees and bushes ---------- */
function swayMat(m,amp){if(!SW)SW={uTime:{value:0},uWind:{value:.3},uDir:{value:{x:1,y:0,isVector2:true}}};
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=SW.uTime;sh.uniforms.uWind=SW.uWind;
  sh.vertexShader='uniform float uTime;uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec4 swP=instanceMatrix*vec4(0.,0.,0.,1.);\n#else\nvec4 swP=vec4(0.);\n#endif\nfloat swH=max(position.y+.6,0.);float swS=sin(uTime*1.9+swP.x*.045+swP.z*.03)+.45*sin(uTime*3.7+swP.z*.07);\ntransformed.x+=swS*uWind*swH*'+(.09*amp).toFixed(3)+';transformed.z+=cos(uTime*1.3+swP.x*.03)*uWind*swH*'+(.05*amp).toFixed(3)+';')};
 m.customProgramCacheKey=()=>'sway'+amp;return m}

/* ---------- people ---------- */
function mkPedRig(p){const L=p.look||ensureLook(p),r=mkRig(L);r.traverse(m=>{if(m.isMesh)m.castShadow=true;
 // a roomy ball round the whole body in any pose, so people behind you aren't drawn
 if(m.isSkinnedMesh){m.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,18,0),48);m.frustumCulled=true}});scene.add(r);return restWhenHidden(r)}
// what's in someone's right hand
function heldMeshes(){const g=new T.Group(),it={};const add=(k,geo,col,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(geo,lam(col));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.visible=false;g.add(m);it[k]=m};
 add('food',G3.box,'#f3e3c3',1,-2.4,0,3.4,1.8,2.6);add('drink',G3.cyl,'#d14b3a',.6,-2.2,0,.9,3.6,.9);add('phone',G3.box,'#111827',.9,-2.2,0,.35,3.2,1.7);add('card',G3.box,'#1f6aa5',.8,-2.3,0,.12,1.3,2.1);add('book',G3.box,'#7c3aed',1.2,-2.4,0,2.6,3.4,.7);
 g.userData.it=it;return g}
function showHeld(g,k){const it=g.userData.it;for(const n in it)it[n].visible=n===k}
function rebuildPlayerRig(){if(!scene)return;if(pRig)scene.remove(pRig);pRig=mkRig(player.swimwear?swimLook(playerLook()):playerLook());pRig.traverse(m=>{if(m.isMesh)m.castShadow=true});const h=heldMeshes();pRig.userData.B.haR.add(h);pRig.userData.held=h;scene.add(pRig);buildArms()}
function placeRig(m,o,z,dt){const floor=typeof zAt==='function'?zAt(o.x,o.y):0,baseY=Number.isFinite(z)?z:floor;
 m.position.set(o.x,baseY,o.y);m.rotation.set(0,-o.a,0);if(o.anim)poseRig(m,o.anim.c);
 const pose=o.pose||(o.state==='fallen'?'fallen':null);
 if(pose==='sit'||pose==='sitfloor'||pose==='lie'||pose==='fallen'||baseY>floor+.5){m.userData.groundCorrection=null;return}
 const target=Math.max(m.userData.soleOffset,floor-rigSoleHeight(m)),current=m.userData.groundCorrection;
 m.userData.groundCorrection=!Number.isFinite(current)?target:target>current?target:current+(target-current)*Math.min(1,(dt||1/60)*14);
 m.position.y=baseY+m.userData.groundCorrection;m.updateMatrixWorld(true)}
function standingSurfaceY(mapX,mapY){if(!Number.isFinite(mapX)||!Number.isFinite(mapY)||mapX<WX||mapX>W||mapY<0||mapY>H)return NaN;
 const height=zAt(mapX,mapY);return Number.isFinite(height)?height:NaN}

/* ---------- your student on the motorbike ---------- */
// where the body meets the okada, in the bike's own space (x forward, y up, z to the right)
const RIDE={seatX:-3.2,seatXPax:-1.2,seatTop:14.7,gripX:6.1,gripY:18,gripZ:6.2,pegX:1.6,pegY:5.6,pegZ:4.4};
// bend a two-bone arm or leg so its end reaches a point; bend is +1 for elbows, -1 for knees
function reachLimb(rig,up,low,end,l1,l2,x,y,z,bend){const B=rig.userData.B,q=RIDE.q||(RIDE.q=new T.Vector3());
 rig.updateMatrixWorld(true);q.set(x,y,z);rig.localToWorld(q);B[up].parent.worldToLocal(q);q.sub(B[up].position);
 const down=Math.hypot(q.y,q.z),d=clamp(Math.hypot(q.x,down),Math.abs(l1-l2)+.01,l1+l2-.01);
 const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),k=Math.PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));
 B[up].rotation.set(Math.atan2(-q.z,-q.y),0,Math.atan2(q.x,down)-bend*a);B[low].rotation.set(0,0,bend*k);B[end].rotation.set(0,0,0)}
// sit your own student on the bike, moving and leaning with it: hands on the bars, feet on the pegs
function placeRider(m,v,bike){const{B,D}=m.userData,hs=D.hs,c={};for(const k of PK)c[k]=0;
 c.lean=.3+clamp(Math.abs(v.spd)/v.max,0,1)*.12;c.hy=-(v.steer||0)*.35;c.smile=.3;c.hem=.9;c.hair=-clamp(Math.abs(v.spd)/v.max,0,1)*.5;
 const seat=v.pax>0?RIDE.seatXPax:RIDE.seatX;c.y=RIDE.seatTop+1.5*hs-D.hipY;
 m.position.set(seat,0,0).applyQuaternion(bike.quaternion).add(bike.position);m.quaternion.copy(bike.quaternion);m.userData.groundCorrection=null;
 poseRig(m,c);
 for(const[s,n]of[[1,'R'],[-1,'L']]){
  reachLimb(m,'sh'+n,'el'+n,'ha'+n,D.up,D.fore+1.1*hs,RIDE.gripX-seat,RIDE.gripY,s*RIDE.gripZ,1);
  reachLimb(m,'th'+n,'kn'+n,'ft'+n,D.thigh,D.shin,RIDE.pegX-seat,RIDE.pegY+1.4*hs,s*RIDE.pegZ,-1);
  B['ft'+n].rotation.z=-(B['th'+n].rotation.z+B['kn'+n].rotation.z)}
 m.updateMatrixWorld(true)}

/* ---------- your arms in first person ---------- */
function buildArms(){if(fpArms)cam.remove(fpArms);const L=player.swimwear?swimLook(playerLook()):playerLook(),sk=LK.skin[L.skin],bare=L.top==='bare'||L.top==='swimsuit',long=L.top==='shirt'||L.top==='hoodie',tc=L.top==='kente'?'#d4ac0d':L.top==='dress'?L.topCol:L.topCol;
 fpArms=new T.Group();const arm=s=>{const g=new T.Group(),skM=lam(sk);
  const fore=new T.Mesh(new T.CylinderGeometry(.85,1.05,9,10),long?lam(tc):skM);fore.rotation.x=Math.PI/2;fore.position.set(0,0,-2.5);g.add(fore);
  if(bare){}else if(!long){const cuff=new T.Mesh(new T.CylinderGeometry(1.25,1.3,3,10),lam(tc));cuff.rotation.x=Math.PI/2;cuff.position.set(0,0,2.6);g.add(cuff)}
  else{const wr=new T.Mesh(new T.CylinderGeometry(.82,.82,1.4,10),skM);wr.rotation.x=Math.PI/2;wr.position.set(0,0,-7.4);g.add(wr)}
  const hand=new T.Group();hand.position.set(0,0,-8);hand.scale.setScalar(.85);g.add(hand);
  const palm=new T.Mesh(G3.box,skM);palm.scale.set(2.3,1.1,2.6);palm.position.z=-1.2;hand.add(palm);
  for(let i=0;i<4;i++){const f=new T.Mesh(G3.box,skM);f.scale.set(.5,.62,1.9);f.position.set(-.85+i*.57,-.1,-3.2+Math.abs(i-1.5)*.18);f.rotation.x=.25;hand.add(f)}
  const th=new T.Mesh(G3.box,skM);th.scale.set(.6,.6,1.6);th.position.set(1.4*s,-.15,-1.4);th.rotation.y=-.6*s;hand.add(th);
  g.userData.hand=hand;return g};
 const R=arm(1),Lf=arm(-1);const h=heldMeshes();h.rotation.x=-Math.PI/2;h.position.set(0,.8,-1.8);R.userData.hand.add(h);
 fpArms.add(R,Lf);fpArms.userData={R,L:Lf,held:h};fpArms.traverse(m=>{if(m.isMesh){m.castShadow=false;m.renderOrder=5}});cam.add(fpArms)}
function poseArms(dt){const A=fpArms.userData,a=player.act,ph=player.anim?player.anim.ph:0,sp=player.anim?player.anim.spd:0,w=clamp(sp/120,0,1),hold=player.hold;
 const tgt=(x,y,z,rx,ry)=>({x,y,z,rx:rx||0,ry:ry||0});
 let r=tgt(7,-8.2,-8,.24,.4),l=tgt(-7,-10,-7,.24,-.4);
 if(hold)r=tgt(5.2,-6.4,-9,.42,.32);
 if(w>.05&&!a){const s=Math.sin(ph);r.y+=Math.abs(s)*.5*w;r.z+=s*1.3*w;l.y+=Math.abs(Math.cos(ph))*.5*w+(w>.6?2.5:0);l.z-=s*1.3*w;if(w>.6){l=tgt(-6,-7.6+Math.abs(Math.cos(ph))*.6,-5-s*1.6,.3,-.1)}}
 if(mode==='phone'){r=tgt(2.2,-4.6,-9,.95,.1);showHeld(A.held,'phone')}
 else showHeld(A.held,hold?hold.k:null);
 if(player.sw&&player.sw.m!=='wade'&&mode==='play')[r,l]=swimArms();
 if(player.fist){const b=player.fist===2;r=tgt(b?2.4:4,b?-2.6:-4.6,b?-6.5:-7.5,b?1.1:.7,.2);l=tgt(b?-2.4:-4,b?-2.6:-4.6,b?-6.5:-7.5,b?1.1:.7,-.2)}
 if(a){const u=clamp(a.t/a.d,0,1),k=a.k;
  if(k==='eat'||k==='drink'){const c=(a.t%1.5)/1.5,up=k==='drink'?bump(u):Math.max(0,Math.sin(c*Math.PI));r=tgt(4-up*2.5,-6+up*3.6,-7+up*2.2,.4+up*.7,.15)}
  else if(k==='knock'){const kk=Math.max(0,Math.sin(a.t*16));r=tgt(2.2,-3.2,-10-kk*1.5,1.2,0)}
  else if(k==='door'){r=tgt(2.6,-5,-11+bump(u)*1.5,.5,.1)}
  else if(['pay','take','atm','cash','plug','pick'].includes(k)){const e=bump(u);r=tgt(3.6,-5.6+e*1.2,-8-e*3.5,.35+e*.25,.1)}
  else if(k==='read'){r=tgt(3,-5.4,-8.6,.9,.2);l=tgt(-3,-5.4,-8.6,.9,-.2)}
  else if(k==='bagoff'||k==='bagon'){l=tgt(-5,-6+bump(u)*2,-4,.2,-.2)}
  else if(k==='punch'){const e=Math.min(1,Math.sin(Math.min(1,u*1.25)*Math.PI)*1.5),q=a.side>0?r=tgt(4-e*2.6,-4.6+e*1.6,-8-e*7,.35-e*.2,.1):l=tgt(-4+e*2.6,-4.6+e*1.6,-8-e*7,.35-e*.2,-.1);if(a.side>0)l=tgt(-4,-4.6,-7,.7,-.2);else r=tgt(4,-4.6,-7,.7,.2)}
  else if(k==='wave'){r=tgt(5,-1+Math.sin(a.t*10)*.6,-8,1.3,0)}}
 if(player.pose==='lie'){r.y-=3;l.y-=3}
 const k2=1-Math.exp(-dt*(a&&a.k==='punch'?28:12));for(const[g,t]of[[A.R,r],[A.L,l]]){g.position.x+=(t.x-g.position.x)*k2;g.position.y+=(t.y-g.position.y)*k2;g.position.z+=(t.z-g.position.z)*k2;g.rotation.x+=(t.rx-g.rotation.x)*k2;g.rotation.y+=(t.ry-g.rotation.y)*k2}}

/* ---------- rooms inside buildings ---------- */
const ROOMH={hall:92,mall:62,shop:50,lib:66};
function boxM(g,x,y,z,w,h,d,mat,ry){const m=new T.Mesh(G3.box,mat);m.scale.set(w,h,d);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=false;m.receiveShadow=false;g.add(m);return m}
function buildRooms(){const tile=cvTex(64,64,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2)});
 const spines=cvTex(128,64,(g,w,h)=>{let x=0;while(x<w){const bw=4+Math.random()*7;g.fillStyle=['#7b2d26','#1f4e79','#2e7d32','#c49a2c','#5b3a8c','#333','#a0522d'][Math.floor(Math.random()*7)];g.fillRect(x,4+Math.random()*8,bw-1,h);x+=bw}g.fillStyle='#5a3d22';g.fillRect(0,0,w,4);g.fillRect(0,h/2-2,w,4)});
 for(const k in IN){const I=IN[k],o=I.o,L=I.L,g=new T.Group(),H=ROOMH[k];
  const ft=tile.clone();ft.needsUpdate=true;ft.repeat.set(o.w/24,o.h/24);boxM(g,o.x+o.w/2,.4,o.y+o.h/2,o.w,.8,o.h,lam(L.floor,{map:ft}));
  const wm=lam(L.wall),trim=lam(shade(L.wall,-.25));
  for(const s of I.solids){if(!s.wall)continue;let y0=0,y1=H;if(s.hgt){y1=s.hgt}else if(k==='hall'&&s.y+s.h<o.y+250&&s.x>o.x+2&&s.x+s.w<o.x+o.w-2&&s.y>o.y+2){y0=40}
   boxM(g,s.x+s.w/2,(y0+y1)/2,s.y+s.h/2,s.w,y1-y0,s.h,wm);boxM(g,s.x+s.w/2,y0+1.5,s.y+s.h/2,s.w+.6,3,s.h+.6,trim)}
  // ceiling, shown only in first person so the other cameras can look in
  const ce=boxM(g,o.x+o.w/2,H+1,o.y+o.h/2,o.w,2,o.h,lam('#f4f1ea'));ceilings.push(ce);
  for(let i=0;i<Math.floor(o.w/120);i++)for(let j=0;j<Math.floor(o.h/120);j++){const lt=boxM(g,o.x+60+i*120,H-.4,o.y+60+j*120,26,.8,8,new T.MeshBasicMaterial({color:LIN('#fffbe8')}));ceilings.push(lt)}
  // the exit door with an exit sign
  boxM(g,I.exit.x,13,o.y+o.h-7.2,22,26,1.2,lam('#5a3d2b'));boxM(g,I.exit.x,30,o.y+o.h-7.4,12,4,.8,new T.MeshBasicMaterial({color:LIN('#16a34a')}));
  const lb=(t,x,y,z,s)=>{const sp=textSprite(t,s||.55);sp.position.set(x,y,z);g.add(sp);return sp};lb('Exit',I.exit.x,40,o.y+o.h-12,.38);
  const wood=lam('#8a5a36'),dark=lam('#3b2a1e'),metal=std('#9ca3af',.4,.6),white=lam('#f3f4f6');
  for(const s of I.solids){if(s.wall)continue;const cx=s.x+s.w/2,cz=s.y+s.h/2,zf=zAt(cx,cz);
   if(s.kind==='desk'){boxM(g,cx,zf+11,cz,s.w,1.6,s.h,wood);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])boxM(g,s.x+2+a*(s.w-4),zf+5,s.y+2+b*(s.h-4),1.4,10,1.4,dark);if(k==='hall'&&zf<1){boxM(g,cx,zf+6,cz,s.w,12,s.h,wood);lb('Porter',cx,zf+26,cz)}}
   else if(s.kind==='bed'){boxM(g,cx,zf+4,cz,s.w,8,s.h,dark);boxM(g,cx,zf+9.5,cz,s.w-2,3,s.h-2,lam('#f5f5f4'));boxM(g,cx,zf+11.2,cz+s.h*.12,s.w-1,1.2,s.h*.7,lam(playerLook().topCol));boxM(g,cx,zf+11.5,s.y+8,s.w*.6,2.4,9,white)}
   else if(s.kind==='shelf'){boxM(g,cx,16,cz,s.w,32,s.h,lam('#cbd5e1'));const cols=['#ef4444','#f59e0b','#10b981','#3b82f6','#a855f7','#f97316'];
    for(let r=0;r<3;r++)for(let i=0;i<Math.floor(Math.max(s.w,s.h)/9);i++){const along=s.w>s.h,px=along?s.x+5+i*9:cx,pz=along?cz:s.y+5+i*9;boxM(g,px,6+r*10,pz,along?6:s.w+1.5,6,along?s.h+1.5:6,lam(cols[(i+r*2)%6]))}}
   else if(s.kind==='till'||s.kind==='counter'){boxM(g,cx,6.5,cz,s.w,13,s.h,lam(s.kind==='till'?'#334155':'#b45309'));boxM(g,cx,13.4,cz,s.w+2,1,s.h+2,lam('#e5e7eb'));if(s.kind==='till'){boxM(g,cx,17,cz,6,7,1,lam('#111827'));lb(k==='shop'?'Till':'Checkout',cx,32,cz,.38)}else lb('Food court',cx,34,cz,.38)}
   else if(s.kind==='table'){const round=k==='mall';if(round){const m=new T.Mesh(G3.cyl,wood);m.scale.set(s.w/2+2,1.4,s.h/2+2);m.position.set(cx,11,cz);g.add(m);boxM(g,cx,5.5,cz,2,11,2,metal)}else{boxM(g,cx,11,cz,s.w,1.6,s.h,wood);for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])boxM(g,s.x+3+a*(s.w-6),5,s.y+3+b*(s.h-6),1.6,10,1.6,dark);boxM(g,cx,13,cz,s.w*.5,1.6,2,lam('#15803d'))}}
   else if(s.kind==='books'){const bt=spines.clone();bt.needsUpdate=true;bt.repeat.set(s.h/40,2);boxM(g,cx,22,cz,s.w,44,s.h,lam('#ffffff',{map:bt}))}}
  for(const s of I.seats){const z=s.z||0;if(s.bench){mkBenchGeo(g,s.x,s.y,s.a,z);continue}
   const bx=s.x-Math.cos(s.a)*3.5,bz=s.y-Math.sin(s.a)*3.5;boxM(g,s.x,z+s.seatH-.8,s.y,8,1.4,8,wood);boxM(g,bx,z+s.seatH+5,bz,Math.abs(Math.cos(s.a))>.5?1.2:8,10,Math.abs(Math.cos(s.a))>.5?8:1.2,wood);boxM(g,s.x,z+(s.seatH-1)/2,s.y,1.4,s.seatH-1,1.4,dark)}
  if(L.atm){const ax=o.x+L.atm.x-10,az=o.y+L.atm.y;boxM(g,ax,11,az,7,22,10,lam('#1f6aa5'));boxM(g,ax+3.6,16,az,.4,5,6,new T.MeshBasicMaterial({color:LIN('#7dd3fc')}));lb('ATM',ax,30,az)}
  if(L.kiosk){const kx=o.x+L.kiosk.x,kz=o.y+L.kiosk.y;boxM(g,kx,8,kz-8,22,16,8,lam('#16a34a'));lb('Phone charging',kx,26,kz-8,.45)}
  for(const so of(L.sockets||[]).concat(L.socket?[L.socket]:[])){const z=so.z||0;boxM(g,o.x+so.x,z+(L.socket===so?20:13.4),o.y+so.y,2.4,1.6,1.4,white)}
  if(k==='hall'){const u=L.up;
   boxM(g,o.x+o.w/2,u.z-2,o.y+u.y/2,o.w-16,4,u.y-8,lam(L.floor,{map:ft}));
   const n=StairIK.steps,sx=o.x+u.sx+u.sw/2,landingEnd=u.y-4;
   if(u.sy1>landingEnd)boxM(g,sx,u.z-2,o.y+(u.sy1+landingEnd)/2,u.sw,4,u.sy1-landingEnd,lam(L.floor,{map:ft}));
   for(let i=0;i<n;i++){const y1=u.sy0-(i+1)*(u.sy0-u.sy1)/n,y0=u.sy0-i*(u.sy0-u.sy1)/n,h=(i+1)*u.z/n;boxM(g,sx,h/2,o.y+(y0+y1)/2,u.sw,h,y0-y1,lam(i%2?'#a8937a':'#b59f84'))}
   boxM(g,o.x+u.sx-2,u.z+5,o.y+u.y+4,4,10,4,dark);
   I.doors.forEach((d,i)=>{const piv=new T.Group();piv.position.set(d.x-d.w/2,40,d.y);const pn=new T.Mesh(G3.box,lam(i===0?'#6b4423':'#7a4f2a'));pn.scale.set(d.w-1,46,1.6);pn.position.set(d.w/2-.5,23,0);piv.add(pn);g.add(piv);roomDoorMesh[i]=piv;
    const no=textSprite(String(101+i),.35);no.position.set(d.x,40+52,d.y+2);g.add(no)})}
  scene.add(g);I.g=g}
 phoneOnCharge=new T.Group();const ph=new T.Mesh(G3.box,lam('#111827'));ph.scale.set(1.8,.3,3.2);phoneOnCharge.add(ph);const led=new T.Mesh(G3.box,new T.MeshBasicMaterial({color:LIN('#22c55e')}));led.scale.set(.5,.4,.5);led.position.set(0,.3,1.2);phoneOnCharge.add(led);phoneOnCharge.visible=false;scene.add(phoneOnCharge)}
function setRoomSign(){if(!scene||!player.ins)return;const I=IN[player.ins.t];if(roomSign)I.g.remove(roomSign);if(roomSign&&roomSign.parent)roomSign.parent.remove(roomSign);
 roomSign=textSprite(BK[player.ins.k].n,.5);roomSign.position.set(I.o.x+I.o.w/2,player.ins.t==='hall'?34:ROOMH[player.ins.t]-12,I.o.y+(player.ins.t==='hall'?250:30));I.g.add(roomSign)}
// where the phone lies while it charges: on top of the mall's charging kiosk (16 high,
// set 8 behind its socket point), otherwise on the desk or table by the socket
function chargeSpot(c){const K=c.t==='mall'&&IN.mall&&IN.mall.L.kiosk;
 if(K){const kx=IN.mall.o.x+K.x,kz=IN.mall.o.y+K.y;if(Math.hypot(c.x-kx,c.y-kz)<2)return{x:kx,y:(c.z||0)+16.2,z:kz-8}}
 return{x:c.x,y:(c.z||0)+(c.ins==='commonwealth'?12:11.6),z:c.y}}

/* ---------- benches, ATMs and outdoor doors ---------- */
function mkBenchGeo(g,x,y,a,z,white){const ca=Math.cos(a),sa=Math.sin(a),at=(lx,lz)=>[x+lx*ca-lz*sa,y+lx*sa+lz*ca],parts=[];
 const wood=white?'#f1efe9':'#9a6b3f',iron=white?'#dcd9d1':'#2b2b2b';const P2=(geo,col,lx,yy,lz,sx,sy,sz)=>{const[wx,wz]=at(lx,lz);parts.push(part(geo,col,wx,(z||0)+yy,wz,0,-a,0,sx,sy,sz))};
 for(const lz of[-11,0,11])P2(G3.box,wood,lz===0?0:0,8.2,lz,9,1.1,10.6);for(const lz of[-14,14]){P2(G3.box,iron,2.5,4,lz,1,8,1);P2(G3.box,iron,-3.5,8,lz,1,16,1)}
 P2(G3.box,wood,-4.3,13,0,1,2.4,33);P2(G3.box,wood,-4.3,16.6,0,1,2.4,33);
 const m=new T.Mesh(merge(parts),pedMat);m.castShadow=m.receiveShadow=true;g.add(m);return m}
let outdoorG=null;
function buildOutdoor(){const g=outdoorG=new T.Group();for(const b of benches)mkBenchGeo(g,b.x,b.y,b.a,landH(b.x,b.y)+(b.z||0),b.white);
 for(const a of ATMS){const ca=Math.cos(a.a),sa=Math.sin(a.a),x=a.x+ca*8,z=a.y+sa*8,g0=landH(a.x,a.y);const box=boxM(g,x,g0+11,z,8,22,8,lam('#1f6aa5'),-a.a);box.castShadow=true;boxM(g,x-ca*4.1,g0+16,z-sa*4.1,.4,5,6,new T.MeshBasicMaterial({color:LIN('#7dd3fc')}),-a.a);const s=textSprite('ATM',.5);s.position.set(x,g0+30,z);g.add(s)}
 for(const k in DOORS){const d=DOORS[k],m=blueprint(BK[k]),z0=BK[k].z0+(m.lift||0),piv=new T.Group(),mat=std(m.doorCol,.55),pn=new T.Mesh(G3.box,mat);pn.castShadow=true;
  // hung on the left post, just in front of the wall it stands against
  const o=d.s*(m.dz+1);if(d.ax==='z'){piv.position.set(d.x+o,z0+.6,d.y-10);pn.scale.set(1.4,m.dh,20);pn.position.set(0,m.dh/2,10)}else{piv.position.set(d.x-10,z0+.6,d.y+o);pn.scale.set(20,m.dh,1.4);pn.position.set(10,m.dh/2,0)}
  piv.add(pn);for(const s of[-1,1]){const kn=new T.Mesh(G3.box,lam('#d4b15a'));if(d.ax==='z'){kn.scale.set(.8,2.4,.8);kn.position.set(s*1,16,17)}else{kn.scale.set(.8,2.4,.8);kn.position.set(17,16,s*1)}piv.add(kn)}g.add(piv);doorMesh[k]=piv;
  // a dark opening behind the door
  const q=d.s*(m.dz+.15);if(d.ax==='z')boxM(g,d.x+q,z0+m.dh/2+.6,d.y,.3,m.dh,19.4,lam('#1b140f'));else boxM(g,d.x,z0+m.dh/2+.6,d.y+q,19.4,m.dh,.3,lam('#1b140f'))}
 scene.add(g)}

/* ---------- rain, puddles, dust and skid marks ---------- */
const RAIN_N=1100;
function buildWeather(){const p=new Float32Array(RAIN_N*6);for(let i=0;i<RAIN_N;i++){const x=R(-260,260),y=R(0,260),z=R(-260,260);p.set([x,y,z,x+1,y-9,z],i*6)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));rainLines=new T.LineSegments(g,new T.LineBasicMaterial({color:LIN('#b9c6d4'),transparent:true,opacity:.0,depthWrite:false}));rainLines.frustumCulled=false;rainLines.visible=false;scene.add(rainLines);
 const pg=new T.CircleGeometry(1,22);pg.rotateX(-Math.PI/2);puddleM=new T.InstancedMesh(pg,new T.MeshLambertMaterial({color:LIN('#a3bdd1'),transparent:true,opacity:.0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),wx.puddles.length||1);
 puddleM.receiveShadow=true;puddleM.visible=false;scene.add(puddleM);
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(new Float32Array(300*3),3));fg.setAttribute('color',new T.BufferAttribute(new Float32Array(300*3),3));
 fxPts=new T.Points(fg,new T.PointsMaterial({size:3.2,vertexColors:true,transparent:true,opacity:.85,depthWrite:false}));fxPts.frustumCulled=false;scene.add(fxPts);
 const sg=new T.PlaneGeometry(1,1);sg.rotateX(-Math.PI/2);skidM=new T.InstancedMesh(sg,new T.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),420);skidM.count=0;scene.add(skidM);
 CV.d=new T.Object3D();CV.dust=new T.Color('#c2a27a');CV.spark=new T.Color('#ffb347');CV.splash=new T.Color('#cfe3f2');CV.grey=new T.Color('#6f7b86');CV.grey2=new T.Color('#9aa5ae');CV.v=new T.Vector3();CV.t=new T.Vector3();CV.asphC=new T.Color('#ffffff');CV.asphW=new T.Color('#7e858c')}
function weather3D(dt,camX,camZ){const rain=wx.rain,inside=!!player.ins;SW.uTime.value=tNow;SW.uWind.value=wx.wind*(.6+rain*.5);
 rainLines.visible=rain>.03&&!inside;if(rainLines.visible){rainLines.position.set(camX,cam.position.y-130,camZ);rainLines.material.opacity=Math.min(.55,rain*.7);const p=rainLines.geometry.attributes.position.array,fall=dt*(420+rain*180),wx2=Math.cos(wx.windA)*wx.wind*40*dt,wz=Math.sin(wx.windA)*wx.wind*40*dt;
  for(let i=0;i<RAIN_N;i++){const j=i*6;p[j+1]-=fall;p[j]+=wx2;p[j+2]+=wz;if(p[j+1]<0){p[j+1]+=260;p[j]=R(-260,260);p[j+2]=R(-260,260)}if(p[j]>260)p[j]-=520;if(p[j]<-260)p[j]+=520;if(p[j+2]>260)p[j+2]-=520;if(p[j+2]<-260)p[j+2]+=520;p[j+3]=p[j]+Math.cos(wx.windA)*wx.wind*2;p[j+4]=p[j+1]-9;p[j+5]=p[j+2]+Math.sin(wx.windA)*wx.wind*2}
  rainLines.geometry.attributes.position.needsUpdate=true}
 puddleT-=dt;if(puddleT<=0){puddleT=.5;const s=Math.min(1,wx.wet*1.4);puddleM.visible=s>.04;if(puddleM.visible){wx.puddles.forEach((q,i)=>{CV.d.position.set(q.x,1.45+landH(q.x,q.y),q.y);CV.d.rotation.set(0,q.a,0);CV.d.scale.set(q.r*s,1,q.r*s*q.e);CV.d.updateMatrix();puddleM.setMatrixAt(i,CV.d.matrix)});puddleM.instanceMatrix.needsUpdate=true;puddleM.material.opacity=.45+.3*s}
  if(asphM){asphM.color.copy(CV.asphC).lerp(CV.asphW,wx.wet*.65);asphM.roughness=.9-.55*wx.wet}}
 // dust, sparks and splashes
 const fp=fxPts.geometry.attributes.position,fc=fxPts.geometry.attributes.color;let n=0;for(const f of fx){if(n>=300)break;fp.setXYZ(n,f.x,f.z,f.y);const c=CV[f.k]||CV.dust;fc.setXYZ(n,c.r,c.g,c.b);n++}for(let i=n;i<300;i++)fp.setXYZ(i,0,-999,0);fp.needsUpdate=fc.needsUpdate=true;
 if(skids.length!==lastSkidN||Math.random()<.02){lastSkidN=skids.length;let i=0;for(const s of skids){const dx=s.x2-s.x1,dy=s.y2-s.y1,l=Math.hypot(dx,dy);if(l<.5)continue;CV.d.position.set((s.x1+s.x2)/2,1.42+landH((s.x1+s.x2)/2,(s.y1+s.y2)/2),(s.y1+s.y2)/2);CV.d.rotation.set(0,-Math.atan2(dy,dx),0);CV.d.scale.set(l+1,1,2.6*Math.max(.2,s.t));CV.d.updateMatrix();skidM.setMatrixAt(i++,CV.d.matrix);if(i>=420)break}skidM.count=i;skidM.instanceMatrix.needsUpdate=true}}

/* ---------- start-up ---------- */
function initLife3D(){if(!SW)swayMat(new T.MeshBasicMaterial(),1);buildRooms();buildOutdoor();buildWeather();rebuildPlayerRig();CV.ok=1}

/* ---------- the three cameras ---------- */
function camBlocked(x,z,y){if(player.ins){const I=IN[player.ins.t],o=I.o;if(x<o.x+6||x>o.x+o.w-6||z<o.y+6||z>o.y+o.h-6)return true;
  if(y<(ROOMH[player.ins.t]-4))for(const s of I.solids)if(s.wall&&x>s.x-3&&x<s.x+s.w+3&&z>s.y-3&&z<s.y+s.h+3){if(!s.hgt||y<s.hgt)return true}return false}
 if(y<landH(x,z)+7)return true;
 for(const b of B)if(y<b.z0+b.h3+4&&x>b.x-3&&x<b.x+b.w+3&&z>b.y-3&&z<b.y+b.h+3)for(const q of b.walls)if((q.top===undefined||y<b.z0+q.top+4)&&x>q.x-3&&x<q.x+q.w+3&&z>q.y-3&&z<q.y+q.h+3)return true;return false}
let camD=64;
function cameraLife(dt,o){const v=player.veh;let ex,ey,ez,tx,ty,tz;
 if(view==='top'){const hgt=player.ins?330:330,back=player.ins?150:250,z0=player.ins?player.z||0:v&&v.gz?v.gz.y:landH(o.x,o.y);tx=o.x;ty=z0;tz=o.y-10;ex=o.x;ey=z0+hgt;ez=o.y+back;cam.position.set(ex,ey,ez);cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);return}
 if(player.sw&&!v&&poolCam(dt))return;swimCam.y=null;
 // behind you: follows where you're heading unless you're dragging the camera around
 const sp=v?Math.abs(v.spd):(player.anim?player.anim.spd:0),head=v?(v.spd<-20?v.a+Math.PI:v.a):player.a;
 if(!look.on){cam3.idle+=dt;if(sp>(v?15:30)&&cam3.idle>.6){cam3.yaw+=angDiff(head,cam3.yaw)*Math.min(1,dt*(v?2.6:1.5))}if(v)cam3.pitch+=(.22-cam3.pitch)*Math.min(1,dt*1.5)}else cam3.idle=0;
 const want=v?v.len*1.25+52+Math.min(30,Math.abs(v.spd)*.06):cam3.dist*(player.ins?.75:1),pz=v?(v.gz?v.gz.y:0):pRig?pRig.position.y:player.z||0;
 tx=o.x;ty=v?pz+(v.kind==='trotro'?26:16):pz+(player.pose==='sit'?17:player.pose==='lie'?14:25);tz=o.y;
 const cp=Math.cos(cam3.pitch),spch=Math.sin(cam3.pitch),dx=-Math.cos(cam3.yaw)*cp,dz=-Math.sin(cam3.yaw)*cp;
 // pull the camera in when a wall is in the way
 let d=want;for(let i=1;i<=14;i++){const f=i/14*want;if(camBlocked(tx+dx*f,tz+dz*f,ty+spch*f+6)){d=Math.max(12,f-8);break}}
 camD=d<camD?d:camD+(d-camD)*Math.min(1,dt*3);ex=tx+dx*camD;ey=Math.max(pz+4,ty+spch*camD+6);ez=tz+dz*camD;
 let sx=0,sy=0;if(shake>.2){sx=(Math.random()-.5)*shake*.7;sy=(Math.random()-.5)*shake*.7;shake*=.88}
 cam.position.set(ex+sx,ey+sy,ez);cam.lookAt(tx,ty+(v?4:2),tz)}

/* ---------- each frame: people, rooms and weather ---------- */
function life3D(o,hi){const dt=Math.min(.05,Math.max(0,tNow-(CV.lt||tNow)));CV.lt=tNow;const fp=view==='fp',pr=gfxOf().people;
 for(const p of peds){let m=pMesh.get(p);if(!m){m=mkPed(p);pMesh.set(p,m)}const far=p.hidden||Math.abs(p.x-o.x)>pr||Math.abs(p.y-o.y)>pr;m.visible=!far&&!player.ins;if(!m.visible)continue;placeRig(m,p,Number.isFinite(p.z)?p.z:zAt(p.x,p.y),dt)}
 // people inside the room you're in
 for(const k in IN){const I=IN[k],here=!!player.ins&&player.ins.t===k;if(I.g)I.g.visible=here||(Math.abs(I.o.x-o.x)<900&&Math.abs(I.o.y-o.y)<900);
  for(const q of I.people){let m=inMesh.get(q);if(!m){m=restWhenHidden(mkRig(q.look,{noBag:1}));scene.add(m);inMesh.set(q,m)}m.visible=here;if(here)placeRig(m,q,q.z||zAt(q.x,q.y),dt)}}
 for(const[q,m]of inMesh)if(q.visit&&!IN.hall.people.includes(q)){scene.remove(m);inMesh.delete(q)}
 for(const c of ceilings)c.visible=fp;
 for(const k in DOORS){const d=DOORS[k],m=doorMesh[k];if(m)m.rotation.y=(d.ax==='z'?d.s:-d.s)*d.open*1.5}
 IN.hall.doors.forEach((d,i)=>{const m=roomDoorMesh[i];if(m)m.rotation.y=-d.open*1.55});
 // your body: shown from behind and above, your arms in first person
 const showMe=!fp&&!player.veh,riding=!fp&&!!player.veh&&player.veh.kind==='okada';pRig.visible=showMe||riding;if(riding){placeRider(pRig,player.veh,vMesh.get(player.veh));showHeld(pRig.userData.held,null)}
 // in the water the swimmer's pose comes from js/pool3d.js; standing in the shallows it's an ordinary walk with the arms out
 const sw=showMe?player.sw:null,afloat=sw&&sw.m!=='wade';
 if(showMe){if(afloat)SwimRig.pose(pRig,dt);else placeRig(pRig,player,player.z||0,dt);showHeld(pRig.userData.held,player.hold?player.hold.k:mode==='phone'||(player.act&&/phone|call/.test(player.act.k))?'phone':null)}
 if(showMe&&mode==='play'&&!afloat){
  const stair=StairIK.apply(pRig,player,dt,zAt);
  const running=!stair&&RunningIK.apply(pRig,player,dt,standingSurfaceY);
  const walking=!stair&&!running&&WalkingIK.apply(pRig,player,dt,standingSurfaceY);
  if(stair||running||walking)StandingIK.reset();else StandingIK.apply(pRig,player,dt,standingSurfaceY);
 }else{StandingIK.reset();WalkingIK.reset()}
 if(showMe){if(sw&&!afloat)SwimRig.wade(pRig,dt);SwimRig.blend(pRig,!sw?'land':['wade','air','climb'].includes(sw.m)?sw.m:'swim',dt)}else SwimRig.reset();
 fpArms.visible=fp&&!player.veh&&mode!=='title';if(fpArms.visible)poseArms(dt);
 phoneOnCharge.visible=!!chg;if(chg){const q=chargeSpot(chg);phoneOnCharge.position.set(q.x,q.y,q.z);phoneOnCharge.children[1].material.color.set(st.bat>=100?'#22c55e':'#f59e0b').convertSRGBToLinear()}
 return dt}

/* ---------- labels, arrows and speech drawn over the 3D view ---------- */
function proj(x,h,y){CV.t.set(x,h,y).project(cam);if(CV.t.z>1||CV.t.z<-1)return null;return{x:(CV.t.x+1)/2*vw,y:(1-CV.t.y)/2*vh}}
function pill(t,x,y,bg,fg){ctx.font='800 13px Nunito,sans-serif';const w=ctx.measureText(t).width+16;ctx.fillStyle=bg;rr(x-w/2,y-12,w,24,9);ctx.fill();ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function outl(t,x,y,size,col){ctx.font=`900 ${size}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='#000';ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
function hud3D(){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,vw,vh);if(mode==='title'){hud();return}
 const o=player.ins?{x:player.ins.door.ox,y:player.ins.door.oy}:(player.veh||player),me=player.veh||player;cam.getWorldDirection(CV.v);const cyaw=view==='top'?-Math.PI/2:Math.atan2(CV.v.z,CV.v.x);
 // where to go next: an arrow that points the way from the camera's point of view
 let tg=guideT(),col=guideCol(),lbl=!mis&&st.wp?st.wp.n:'';
 if(!tg&&!player.ins){let bd=1e9;for(const m of MIS){if(done.has(m.id))continue;const d=dist(o,m.at);if(d<bd){bd=d;tg=m.at;col=m.col;lbl=m.name}}}
 if(player.ins&&tg){lbl='Exit, then '+(lbl||'follow the arrow')}
 if(tg){const ang=player.ins?angDiff(Math.atan2(IN[player.ins.t].exit.y-me.y,IN[player.ins.t].exit.x-me.x),cyaw):angDiff(Math.atan2(tg.y-o.y,tg.x-o.x),cyaw),x=vw/2,y=Math.max(130,vh-(touchUI?270:124));
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle=col;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(16,12);ctx.lineTo(0,4);ctx.lineTo(-16,12);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  outl((lbl?lbl+' · ':'')+Math.round(dist(o,tg)*UNIT_M)+' m',x,y+32,14)}
 if(!player.ins){
  // places you can use, and people who need help
  for(const sp of allSpots()){const d=dist(me,sp);if(d>520||d<20)continue;const q=proj(sp.x,30+landH(sp.x,sp.y),sp.y);if(!q)continue;ctx.globalAlpha=clamp(1.3-d/520,.35,1);ctx.fillStyle='rgba(14,18,26,.75)';ctx.beginPath();ctx.arc(q.x,q.y,15,0,7);ctx.fill();ctx.strokeStyle=sp.kind==='lecture'||sp.kind==='job'||sp.kind==='meet'?'#fcd116':'#fff';ctx.lineWidth=2;ctx.stroke();ctx.font='15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(KIND_ICON[sp.kind]||'•',q.x,q.y+1);ctx.globalAlpha=1}
  for(const p of peds){if(!p.need||p.hidden)continue;const d=dist(me,p);if(d>500)continue;const q=proj(p.x,landH(p.x,p.y)+44+Math.abs(Math.sin(tNow*5))*3,p.y);if(!q)continue;ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(q.x,q.y,11,0,7);ctx.fill();outl('?',q.x,q.y+1,15,'#111')}
  for(const p of peds)if(!p.hidden&&!p.need&&(p.named||p.lect)&&dist(me,p)<220){const q=proj(p.x,40+landH(p.x,p.y),p.y);if(q)outl(p.name,q.x,q.y,12)}
  // students who want to buy data from you
  for(const p of buyers()){const d=dist(me,p);if(d>420)continue;const q=proj(p.x,landH(p.x,p.y)+45,p.y);if(q){ctx.globalAlpha=clamp(1.4-d/420,.45,1);buyerMark(q.x,q.y,p.want.gb);ctx.globalAlpha=1}}
  for(const p of peds)if(!p.hidden&&(p.fight||p.guard&&p.fhp!==undefined&&p.fightT>tNow)&&dist(me,p)<300){const q=proj(p.x,landH(p.x,p.y)+40,p.y);if(q)foeBar(p,q.x,q.y)}
  if(!mis)for(const m of MIS)if(dist(me,m.at)<110){const q=proj(m.at.x,60+landH(m.at.x,m.at.y),m.at.y);if(q)outl(m.name+(done.has(m.id)?' (done)':''),q.x,q.y,16)}}
 else{const I=IN[player.ins.t];for(const q0 of I.people)if(q0.name&&dist(me,q0)<160){const q=proj(q0.x,(q0.z||0)+(q0.pose==='sit'?34:42),q0.y);if(q)outl(q0.name,q.x,q.y,12)}}
 let shown=0;for(const p of[...(player.ins?IN[player.ins.t].people:peds),...(player.ins?[]:veh)]){if(!p.bub||p===player.veh||shown>=3)continue;const d=dist(me,p);if(d>320)continue;const q=proj(p.x,(p.z||(player.ins?0:landH(p.x,p.y)))+(p.len?30:48),p.y);if(!q)continue;pill(p.bub.text,q.x,q.y,'rgba(255,255,255,.95)','#111');shown++}
 if(player.bub){const q=view==='fp'||player.veh?{x:vw/2,y:vh*.6}:proj(player.x,player.sw?player.sw.y+26:(player.z||0)+50,player.y);if(q)pill(player.bub.text,q.x,q.y,'rgba(252,209,22,.95)','#111')}
 for(const f of floats){ctx.globalAlpha=clamp(f.t,0,1);outl(f.text,vw/2,vh*.5-(1.4-f.t)*40,22,f.c);ctx.globalAlpha=1}
 if(view==='fp'&&!player.veh&&mode==='play'){ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(vw/2,vh/2,2.2,0,7);ctx.fill()}
 drawMini();hud()}
