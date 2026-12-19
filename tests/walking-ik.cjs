// Run from repo: node tests/walking-ik.cjs /path/to/three.min.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
 LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),tNow:0};
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),src('walking-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const a=globalThis.player={x:0,y:0,a:0,z:0,vz:0,vx:0,vy:0};
 const pos=b=>b.getWorldPosition(new T.Vector3());let count=0,locked=0,drift=0,contact=0,reach=0;
 const testGround=()=>0;
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   a.look={...randLook(rngOf(73),sex),build,h,shoes};
   const rig=mkRig(a.look),{B,D,mesh}=rig.userData;
   const feet=['L','R'].map(s=>{
     const ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<mesh.geometry.attributes.skinIndex.count;i++)if(mesh.geometry.attributes.skinIndex.getX(i)===id)vertices.push(i);
     return {s,th:B['th'+s],kn:B['kn'+s],ft,vertices};
   });
   for(const angle of [0,.72,Math.PI/2,-2.35,Math.PI])for(const fps of [30,60]){
     a.x=100;a.y=100;a.a=angle;a.anim=newAnim();a.anim.ph=0;
     WalkingIK.setEnabled(true);const speed=WalkingIK.limitSpeed(a,90,false);
     const S=.60*(D.thigh+D.shin),dt=1/fps;
     assert.ok(speed<30&&speed>15);
     let prev=null,active=0;
     for(let i=0;i<Math.ceil(fps*1.5);i++){
       a.x+=Math.cos(angle)*speed*dt;a.y+=Math.sin(angle)*speed*dt;a.vx=Math.cos(angle)*speed;a.vy=Math.sin(angle)*speed;
       animBody(a,dt);
       rig.rotation.y=-angle;rig.position.set(a.x,.55*D.hs,a.y);
       poseRig(rig,a.anim.c);
       WalkingIK.apply(rig,a,dt,testGround);
       rig.updateMatrixWorld(true);
       const w=WalkingIK.weight;
       const values=feet.map(({th,kn,ft,vertices},j)=>{
         const hp=pos(th),kp=pos(kn),fp=pos(ft);
         reach=Math.max(reach,Math.abs(hp.distanceTo(kp)-D.thigh),Math.abs(kp.distanceTo(fp)-D.shin));
         assert.ok((j?1:-1)*rig.worldToLocal(kp.clone()).z>0);
         const path=WalkingIK.path(a.anim.ph/(2*Math.PI)-.25+j*.5,S,D.hs);
         if(w===1){
           assert.ok(kn.rotation.z<0&&kn.rotation.z>=-1.40);
           let floor=Infinity;
           for(const k of vertices)floor=Math.min(floor,mesh.boneTransform(k,new T.Vector3()).applyMatrix4(mesh.matrixWorld).y);
           contact=Math.max(contact,Math.abs(floor-(.012+path.lift)));
         }
         return {fp,planted:path.planted,w};
       });
       if(w===1)active++;
       if(prev)for(let j=0;j<2;j++){
         if(prev[j].w===1&&values[j].w===1&&prev[j].planted&&values[j].planted){
           const p=prev[j].fp,q=values[j].fp;
           drift=Math.max(drift,Math.hypot(p.x-q.x,p.z-q.z));locked++;
         }
       }
       prev=values;
     }
     assert.ok(active>fps*.95,JSON.stringify({angle,fps,h,build,shoes,active,weight:WalkingIK.weight}));
     count++;
   }
   mesh.geometry.dispose();
 }
 assert.ok(drift<1e-6&&contact<1e-4&&reach<1e-7,JSON.stringify({drift,contact,reach}));
 assert.ok(locked>1000);
 console.log({count,locked,drift,contact,reach});
 // Test fresh source poses, abrupt turns and discontinuities. No failed
 // solve may mutate the rig, and re-enabling must settle again.
 const rig=mkRig(a.look);
 const poseSignature=()=>Object.values(rig.userData.B).map(b=>[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]);
 function frame(source=()=>0,delta=0){
   a.a+=delta;
   const speed=WalkingIK.limitSpeed(a,90,false);
   a.x+=Math.cos(a.a)*speed/60;a.y+=Math.sin(a.a)*speed/60;
   animBody(a,1/60);rig.rotation.y=-a.a;rig.position.set(a.x,.55*rig.userData.D.hs,a.y);
   poseRig(rig,a.anim.c);const before=poseSignature();
   const ok=WalkingIK.apply(rig,a,1/60,source);
   if(!ok)assert.deepEqual(poseSignature(),before);
   return ok;
 }
 function settle(){for(let i=0;i<45;i++)frame();assert.equal(WalkingIK.weight,1)}
 settle();
 assert.equal(frame(()=>0,.1),false);settle();
 assert.equal(frame(()=>NaN),false);settle();
 assert.equal(frame((x,y)=>.1*(x-a.x)),false);settle();
 for(const props of [{ins:{}},{veh:{}},{pose:'sit'},{act:{}},{vz:9},{z:2},{land:.1},{state:'fallen'}]){
   Object.assign(a,props);assert.equal(frame(),false);
   for(const k of Object.keys(props))delete a[k];
   settle();
 }
 // A stationary frame must not continue moving the gait.
 animBody(a,1/60);poseRig(rig,a.anim.c);const before=poseSignature();
 assert.equal(WalkingIK.apply(rig,a,1/60,testGround),false);
 assert.deepEqual(poseSignature(),before);assert.equal(WalkingIK.weight,0);
 console.log('Fallback/transition guards passed');
 // Sprint, original mode and NPC speed are unaffected.
 assert.equal(WalkingIK.limitSpeed(a,165,true),165);
 WalkingIK.setEnabled(false);assert.equal(WalkingIK.limitSpeed(a,90,false),90);
 assert.equal(WalkingIK.limitSpeed({},90,false),90);
 WalkingIK.setEnabled(true);
 a.look={...randLook(rngOf(73),'m'),build:'average',h:1};a.x=0;a.y=0;a.a=0;a.z=0;a.vz=0;a.anim=newAnim();
 a.anim.px=-.3;a.anim.py=0;WalkingIK.limitSpeed(a,90,false);
 WalkingIK.advancePhase(a,a.anim,1/60,0);
 a.anim.px=0;a.x=.3;WalkingIK.advancePhase(a,a.anim,1/60,0);
 const phaseSteps=[Math.PI/2-.01,Math.PI/2+.01,3*Math.PI/2-.01,3*Math.PI/2+.01]
   .map(phase=>WalkingIK.footstep(a,phase));
 assert.equal(phaseSteps[0].index,-1);assert.equal(phaseSteps[1].index,0);
 assert.equal(phaseSteps[2].index,0);assert.equal(phaseSteps[3].index,1);
 assert.ok(phaseSteps.every(step=>step.minSpeed===6));
 const D=dimsOf(a.look),S=.60*(D.thigh+D.shin);
 assert.equal(WalkingIK.path((Math.PI/2+.001)/(2*Math.PI)-.25,S,D.hs).planted,true);
 assert.equal(WalkingIK.path((3*Math.PI/2+.001)/(2*Math.PI)-.25+.5,S,D.hs).planted,true);
 console.log('Footstep phase synchronization passed');
 WalkingIK.setEnabled(false);
}
