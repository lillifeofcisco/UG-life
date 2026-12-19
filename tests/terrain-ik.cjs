// Run with node tests/terrain-ik.cjs [path/to/three.min.js] from the repository.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,grounded:process.env.IK_GROUNDED==="1",assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
  LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n))};
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),src('standing-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const player=globalThis.player={a:0,x:2100,y:3150,anim:newAnim()};
 const c=player.anim.c; Object.assign(c,{lean:.03,knL:.06,knR:.06});
 const p=b=>b.getWorldPosition(new T.Vector3());
 let count=0,maxDrift=0,maxError=0,maxNormal=0;
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   const rig=mkRig({...randLook(rngOf(73),sex),build,h,shoes});
   const {B,mesh,D}=rig.userData;
   const indices=mesh.geometry.attributes.skinIndex;
   const feet=['L','R'].map(s=>{
     const ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<indices.count;i++)if(indices.getX(i)===id)vertices.push(i);
     return {th:B['th'+s],kn:B['kn'+s],ft,vertices};
   });
   for(const angle of [0,.72,Math.PI/2,-2.35,Math.PI])for(const [sx,sz] of [[.1,0],[-.1,0],[0,.1],[0,-.1],[.09,.09],[-.09,-.09]]){
     const sample=(x,z)=>1.3+sx*(x-player.x)+sz*(z-player.y);
     if(grounded) player.z=sample(player.x,player.y);
     rig.position.set(player.x,1.85,player.y);rig.rotation.y=-(player.a=angle);
     StandingIK.reset();poseRig(rig,c);rig.updateMatrixWorld(true);
     const orig=feet.map(({ft})=>p(ft));
     const normal=new T.Vector3(-sx,1,-sz).normalize();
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
     assert.equal(StandingIK.weight,1,JSON.stringify({sex,h,build,shoes,angle,sx,sz}));
     mesh.skeleton.update();
     for(const {ft,vertices} of feet){
       maxNormal=Math.max(maxNormal,new T.Vector3(0,1,0).applyQuaternion(ft.getWorldQuaternion(new T.Quaternion())).angleTo(normal));
       let min=Infinity;
       for(const i of vertices){
         const v=mesh.boneTransform(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
         min=Math.min(min,(v.y-sample(v.x,v.z))*normal.y);
       }
       maxError=Math.max(maxError,Math.abs(min-.012));
     }
     count++;
   }
   mesh.geometry.dispose();
 }
 assert.ok(maxDrift<1e-6 && maxError<1e-4 && maxNormal<1e-5,JSON.stringify({maxDrift,maxError,maxNormal}));
 console.log({count,maxDrift,maxError,maxNormal});
}
