// Run with node tests/standing-ik.cjs [path/to/three.min.js] from the repository.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
  LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n))};
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),src('standing-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const player=globalThis.player={a:0,x:2100,y:3150,z:1.3,anim:newAnim()};
 const c=player.anim.c; Object.assign(c,{lean:.03,knL:.06,knR:.06});
 const p=b=>b.getWorldPosition(new T.Vector3());
 let count=0,maxDrift=0,maxError=0,rig;
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   rig=mkRig({...randLook(rngOf(73),sex),build,h,shoes});
   const {B,mesh,D}=rig.userData;
   const indices=mesh.geometry.attributes.skinIndex;
   const feet=['L','R'].map(s=>{
     const ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<indices.count;i++) if(indices.getX(i)===id)vertices.push(i);
     return {th:B['th'+s],kn:B['kn'+s],ft,vertices};
   });
   for(const angle of [0,.72,Math.PI/2,-2.35,Math.PI])for(const step of [-.7,0,.6,1]){
     rig.position.set(player.x,1.3+Math.max(0,step)+.55,player.y);rig.rotation.y=-(player.a=angle);
     const sample=(x,z)=>1.3+(((z-player.y)*Math.cos(angle)-(x-player.x)*Math.sin(angle))>0?step:0);
     StandingIK.reset();poseRig(rig,c);rig.updateMatrixWorld(true);
     const orig=feet.map(({ft})=>p(ft));
     for(let i=0;i<13;i++){
       poseRig(rig,c);StandingIK.apply(rig,player,1/30,sample);rig.updateMatrixWorld(true);
       for(const [j,{th,kn,ft}] of feet.entries()){
         const hip=p(th),knee=p(kn),ankle=p(ft);
         assert.ok(Math.abs(hip.distanceTo(knee)-D.thigh)<1e-7);
         assert.ok(Math.abs(knee.distanceTo(ankle)-D.shin)<1e-7);
         maxDrift=Math.max(maxDrift, Math.hypot(ankle.x-orig[j].x,ankle.z-orig[j].z));
         assert.ok(kn.rotation.z<0 && kn.rotation.z>=-.85);
         assert.ok((j?1:-1)*rig.worldToLocal(knee).z>0);
       }
     }
     assert.equal(StandingIK.weight,1);
     mesh.skeleton.update();
     for(const {ft,vertices} of feet){
       const world=p(ft);
       const floor=sample(world.x,world.z);
       let min=Infinity;
       for(const i of vertices){
         const v=mesh.boneTransform(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
         min=Math.min(min,v.y);
       }
       maxError=Math.max(maxError,Math.abs(min-floor-.012));
     }
     count++;
   }
   mesh.geometry.dispose();
 }
 assert.ok(maxDrift<1e-6 && maxError<1e-4,JSON.stringify({maxDrift,maxError}));
 const signature=()=>Object.values(rig.userData.B).map(b=>[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]);
 const flat=()=>1.3;
 function skip(props,source=flat,actor=player){
   Object.assign(player,props);StandingIK.reset();
   for(let i=0;i<18;i++){
     poseRig(rig,c); const before=signature();
     assert.equal(StandingIK.apply(rig,actor,.04,source),false);
     assert.deepEqual(signature(),before);
   }
   for(const k of Object.keys(props))delete player[k];
 }
 for(const props of [{vx:80},{vy:-160},{z:2},{vz:1},{land:.1},{veh:{}},{ins:{}},{act:{}},{pose:'sit'},{pose:'lie'},{state:'fallen'}])skip(props);
 skip({},flat,{});skip({},()=>NaN);skip({},()=>10);skip({},(x,y)=>y>player.y?3:1);
 StandingIK.setEnabled(false);skip({});StandingIK.setEnabled(true);
 for(let i=0;i<24;i++){
   player.a+=.025;poseRig(rig,c);assert.equal(StandingIK.apply(rig,player,.03,flat),false);
 }
 // Active-to-moving transition must leave the new source pose untouched.
 for(let i=0;i<20;i++){poseRig(rig,c);StandingIK.apply(rig,player,.02,flat)}
 assert.equal(StandingIK.weight,1);
 player.vx=80; c.thL=.21; c.thR=-.21; c.knL=.65;
 poseRig(rig,c);const original=signature();
 assert.equal(StandingIK.apply(rig,player,.02,flat),false);
 assert.deepEqual(signature(),original);
 assert.equal(StandingIK.weight,0);
 console.log({count,maxDrift,maxError,guards:'passed'});
}
