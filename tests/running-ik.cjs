// Run from repository root: node tests/running-ik.cjs /path/to/three.min.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
 LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),tNow:0};
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),src('running-ik'),src('walking-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const a=globalThis.player={x:0,y:0,a:0,z:0,vz:0,vx:0,vy:0};
 const pos=b=>b.getWorldPosition(new T.Vector3()),ground=()=>0;
 let cases=0,locked=0,flight=0,drift=0,penetration=0,contact=0,reach=0,minCoverage=1;
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   a.look={...randLook(rngOf(73),sex),build,h,shoes};
   const rig=mkRig(a.look),{B,D,mesh}=rig.userData,L=D.thigh+D.shin;
   const feet=['L','R'].map(s=>{
     const th=B['th'+s],kn=B['kn'+s],ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<mesh.geometry.attributes.skinIndex.count;i++)if(mesh.geometry.attributes.skinIndex.getX(i)===id)vertices.push(i);
     return {th,kn,ft,vertices};
   });
   for(const heading of [0,.72,-Math.PI/2])for(const fps of [30,60])for(const pace of [2.05,3.35]){
     a.x=100;a.y=100;a.a=heading;a.anim=newAnim();a.anim.ph=0;
     WalkingIK.setEnabled(true);RunningIK.setEnabled(true);
     const cap=WalkingIK.limitSpeed(a,165,true),dt=1/fps;
     assert.ok(Math.abs(cap-L*3.35)<1e-9);
     const speed=L*pace;let prev=null,active=0,total=0,flights=0,steps=0,oldIndex=null;
     for(let i=0;i<Math.ceil(fps*1.7);i++){
       a.x+=Math.cos(heading)*speed*dt;a.y+=Math.sin(heading)*speed*dt;
       a.vx=Math.cos(heading)*speed;a.vy=Math.sin(heading)*speed;
       animBody(a,dt);rig.rotation.y=-heading;rig.position.set(a.x,.55*D.hs,a.y);poseRig(rig,a.anim.c);
       RunningIK.apply(rig,a,dt,ground);rig.updateMatrixWorld(true);
       const w=RunningIK.weight,G=RunningIK.gait;
       const vals=feet.map(({th,kn,ft,vertices},j)=>{
         const hp=pos(th),kp=pos(kn),fp=pos(ft);
         reach=Math.max(reach,Math.abs(hp.distanceTo(kp)-D.thigh),Math.abs(kp.distanceTo(fp)-D.shin));
         assert.ok((j?1:-1)*rig.worldToLocal(kp.clone()).z>0);
         let floor=Infinity;
         if(w===1){
           assert.ok(kn.rotation.z<0&&kn.rotation.z>=-1.95-1e-7);
           for(const k of vertices)floor=Math.min(floor,mesh.boneTransform(k,new T.Vector3()).applyMatrix4(mesh.matrixWorld).y);
           penetration=Math.max(penetration,-floor);
           if(G.feet[j].planted)contact=Math.max(contact,Math.abs(floor-.018));
         }
         return {fp,w,planted:G?.feet[j]?.planted,floor};
       });
       if(i>=fps*.25){
         total++;if(w===1)active++;
         if(w===1&&!vals[0].planted&&!vals[1].planted){
           assert.ok(vals[0].floor>.018&&vals[1].floor>.018);flights++;flight++;
         }
       }
       if(prev)for(let j=0;j<2;j++)if(prev[j].w===1&&vals[j].w===1&&prev[j].planted&&vals[j].planted){
         drift=Math.max(drift,prev[j].fp.distanceTo(vals[j].fp));locked++;
       }
       if(G){
         const actual=WalkingIK.footstep(a,a.anim.ph).index;
         const expected=Math.floor(G.phase*2+1e-10);
         assert.ok(Math.abs(actual-expected)<=0,JSON.stringify({actual,expected}));
         if(oldIndex!==null&&actual!==oldIndex)steps++;
         oldIndex=actual;
       }
       prev=vals;
     }
     minCoverage=Math.min(minCoverage,active/total);
     if(active/total<.98||flights<2||steps<3)throw Error(JSON.stringify({sex,h,build,shoes,heading,fps,pace,active,total,flights,steps}));
     cases++;
   }
   mesh.geometry.dispose();
 }
 console.log({cases,locked,flight,drift,penetration,contact,reach,minCoverage});
 assert.ok(drift<1e-6&&penetration<1e-6&&contact<1e-6&&reach<1e-7);
 // Measured variable-speed runs: acceleration then deceleration, exact stance
 // locks at full weight, no bone distortion, and fallback on unsupported terrain.
 const rig=mkRig(a.look),{B,D}=rig.userData,L=D.thigh+D.shin,dt=1/60;
 a.a=0;a.x=a.y=0;a.anim=newAnim();WalkingIK.setEnabled(true);RunningIK.setEnabled(true);
 const signature=()=>Object.values(B).map(b=>[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]);
 function frame(sp,run=true,height=ground){
   WalkingIK.limitSpeed(a,run?165:90,run);
   a.x+=Math.cos(a.a)*sp*dt;a.y+=Math.sin(a.a)*sp*dt;
   animBody(a,dt);rig.rotation.y=-a.a;rig.position.set(a.x,.55*D.hs,a.y);
   poseRig(rig,a.anim.c);const before=signature();
   const ok=RunningIK.apply(rig,a,dt,height);
   if(!ok)assert.deepEqual(signature(),before);
   rig.updateMatrixWorld(true);return ok;
 }
 let prev=null,dynamicLocked=0,dynamicDrift=0,peak=0,cap=0;
 for(let i=0;i<160;i++){
   const run=i<95,speed=i<60?L*(1.35+2*i/60):i<95?L*3.35:L*Math.max(0,3.35-(i-95)*.046);
   frame(speed,run);peak=Math.max(peak,RunningIK.weight);
   const g=RunningIK.gait;
   const now=['L','R'].map((s,j)=>({p:pos(B['ft'+s]),w:RunningIK.weight,planted:g?.feet[j]?.planted}));
   if(g)cap=Math.max(cap,g.S/L);
   if(prev)for(let j=0;j<2;j++)if(prev[j].w===1&&now[j].w===1&&prev[j].planted&&now[j].planted){
     dynamicDrift=Math.max(dynamicDrift,prev[j].p.distanceTo(now[j].p));dynamicLocked++;
   }
   prev=now;
 }
 assert.equal(peak,1);assert.equal(RunningIK.weight,0);assert.ok(dynamicLocked>30&&dynamicDrift<1e-6&&cap<=.96+1e-9);
 const settle=()=>{for(let i=0;i<25;i++)frame(L*3.35);assert.equal(RunningIK.weight,1)};
 settle();assert.equal(frame(L*3.35,true,()=>NaN),false);settle();
 assert.equal(frame(L*3.35,true,(x,y)=>.1*(x-a.x)),false);settle();
 a.a=.1;assert.equal(frame(L*3.35),false);settle();
 for(const props of [{ins:{t:'hall'}},{veh:{}},{pose:'sit'},{act:{}},{hold:{}},{rainCover:true},{vz:9},{z:2},{land:.1},{state:'fallen'}]){
   Object.assign(a,props);assert.equal(frame(L*3.35),false);
   for(const k of Object.keys(props))delete a[k];a.z=0;a.vz=0;settle();
 }
 assert.equal(RunningIK.exerting(a,L*3,true,true,false),true);
 assert.equal(RunningIK.heavyStep(a,L*3,true,true,false),true);
 assert.ok(RunningIK.acceleration(a,720,true,L*3,0,true)<720);
 RunningIK.setEnabled(false);assert.equal(WalkingIK.limitSpeed(a,165,true),165);
 assert.equal(RunningIK.acceleration(a,720,true,165,0,true),720);
 assert.equal(RunningIK.exerting(a,60,true,true,false),false);
 assert.equal(frame(L*3.35),false);
 RunningIK.setEnabled(true);WalkingIK.setEnabled(false);assert.equal(RunningIK.enabled,false);assert.equal(WalkingIK.limitSpeed(a,165,true),165);
 RunningIK.setEnabled(true);assert.equal(RunningIK.enabled,false);
 assert.equal(RunningIK.limitSpeed({},165,true,true),null);
 console.log({dynamicLocked,dynamicDrift,maxStrideRatio:cap,guards:'passed'});
}
