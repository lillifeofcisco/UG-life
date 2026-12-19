// node tests/stair-ik.cjs /path/to/three.min.js (r128)
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
 LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),tNow:0,
 IN:{hall:{o:{x:100,y:200},L:{up:{y:244,z:40,sx:448,sw:104,sy0:420,sy1:252}}}}};
// The harness uses the real avatar, actual hall dimensions and the logical ramp.
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),
src('stair-ik'),src('walking-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const I=IN.hall,u=I.L.up,TW=(u.sy0-u.sy1)/12;
 const ground=(x,y)=>Math.max(0,Math.min(u.z,(I.o.y+u.sy0-y)*u.z/(u.sy0-u.sy1)));
 const a=globalThis.player={x:I.o.x+u.sx+u.sw/2,y:0,a:0,z:0,vz:0,vx:0,vy:0,ins:{t:'hall'}};
 const pos=b=>b.getWorldPosition(new T.Vector3());
 let configurations=0,planted=0,drift=0,penetration=0,contact=0,lengthError=0,minCoverage=1;
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   a.look={...randLook(rngOf(73),sex),build,h,shoes};
   const rig=mkRig(a.look),{B,D,mesh}=rig.userData;
   const feet=['L','R'].map(s=>{
     const ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<mesh.geometry.attributes.skinIndex.count;i++)if(mesh.geometry.attributes.skinIndex.getX(i)===id)vertices.push(i);
     return {th:B['th'+s],kn:B['kn'+s],ft,vertices};
   });
   for(const dir of [-1,1])for(const fps of [30,60])for(const rootOffset of [0,.55*D.hs]){
     a.y=I.o.y+u.sy0-(dir===1?TW*4:TW*8);
     a.a=-dir*Math.PI/2;a.anim=newAnim();a.z=ground(a.x,a.y);WalkingIK.setEnabled(true);
     const speed=WalkingIK.limitSpeed(a,72,false),dt=1/fps;
     assert.ok(speed<15&&speed>10);
     let prev=null,active=0,total=0;
     for(let i=0;i<Math.ceil(fps*2.4);i++){
       a.y-=dir*speed*dt;a.vy=-dir*speed;
       a.z+=(ground(a.x,a.y)-a.z)*Math.min(1,dt*14); // existing grounded ramp smoothing
       animBody(a,dt);rig.rotation.y=-a.a;rig.position.set(a.x,a.z+rootOffset,a.y);poseRig(rig,a.anim.c);
       StairIK.apply(rig,a,dt,ground);rig.updateMatrixWorld(true);
       const w=StairIK.weight,H={...StairIK.hall(a),dir,r:dir*StairIK.hall(a).d};
       const values=feet.map(({th,kn,ft,vertices},side)=>{
         const hp=pos(th),kp=pos(kn),fp=pos(ft);
         lengthError=Math.max(lengthError,Math.abs(hp.distanceTo(kp)-D.thigh),Math.abs(kp.distanceTo(fp)-D.shin));
         assert.ok((side?1:-1)*rig.worldToLocal(kp.clone()).z>0);
         const q=((H.r+.05*H.S)/(2*H.S)+side*.5)%1;
         const stance=(q+1)%1<=.55;
         if(w===1){
           assert.ok(kn.rotation.z<0&&kn.rotation.z>=-1.9-1e-7);
           let sole=Infinity;
           for(const k of vertices){
             const p=mesh.boneTransform(k,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
             const floor=StairIK.support(H,u.sy0-(p.z-I.o.y));
             penetration=Math.max(penetration,floor-p.y);
             if(stance)sole=Math.min(sole,p.y-floor);
           }
           if(stance)contact=Math.max(contact,Math.abs(sole-.018));
         }
         return {fp,stance,w};
       });
       if(i>=fps*.25){total++;if(w===1)active++}
       if(prev)for(let j=0;j<2;j++){
         if(prev[j].w===1&&values[j].w===1&&prev[j].stance&&values[j].stance){
           drift=Math.max(drift,prev[j].fp.distanceTo(values[j].fp));planted++;
         }
       }
       prev=values;
     }
     minCoverage=Math.min(minCoverage,active/total);
     if(active/total<.98)throw Error(JSON.stringify({dir,fps,h,sex,build,shoes,rootOffset,active,total}));
     configurations++;
   }
   mesh.geometry.dispose();
 }
 console.log({configurations,planted,drift,penetration,contact,lengthError,minCoverage});
 assert.ok(drift<1e-6&&penetration<1e-6&&contact<1e-6&&lengthError<1e-7);
 const rig=mkRig(a.look),signature=()=>Object.values(rig.userData.B).map(b=>[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]);
 function frame(){
   a.y-=Math.sign(-Math.sin(a.a))*12.25/60;
   a.z=ground(a.x,a.y);animBody(a,1/60);rig.rotation.y=-a.a;rig.position.set(a.x,a.z,a.y);
   poseRig(rig,a.anim.c);const before=signature();
   const result=StairIK.apply(rig,a,1/60,ground);
   if(!result)assert.deepEqual(signature(),before);
   return result;
 }
 a.a=-Math.PI/2;a.y=I.o.y+u.sy0-TW*4;a.anim=newAnim();
 WalkingIK.setEnabled(true);WalkingIK.limitSpeed(a,72,false);
 for(let i=0;i<25;i++)frame();
 assert.equal(StairIK.weight,1);
 a.pose='sit';assert.equal(frame(),false);delete a.pose;
 a.vz=10;assert.equal(frame(),false);a.vz=0;
 a.a=0;assert.equal(frame(),false);a.a=-Math.PI/2;
 assert.equal(WalkingIK.limitSpeed(a,72,true),72);
 assert.equal(frame(),false);
 WalkingIK.setEnabled(false);assert.equal(WalkingIK.limitSpeed(a,72,false),72);assert.equal(frame(),false);
 console.log('Turn, jump, pose, sprint, toggle-off and no-mutation guards passed');
}
