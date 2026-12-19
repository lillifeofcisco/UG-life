// Run from repo: node tests/relaxed-walk.cjs /path/to/three.min.js
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const T=require(path.resolve(process.argv[2]||'vendor/three.min.js'));
const src=f=>fs.readFileSync('js/'+f+'.js','utf8');
const context={T,assert,console,document:{getElementById(){return null}},$:()=>({addEventListener(){}}),
 LIN:c=>new T.Color(c).convertSRGBToLinear(),clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),tNow:0};
const html=fs.readFileSync('index.html','utf8');
assert(html.includes('id="relaxedWalkButton"'));
assert(html.indexOf('js/relaxed-walk.js')>=0&&html.indexOf('js/relaxed-walk.js')<html.indexOf('js/walking-ik.js'));
vm.runInNewContext([src('setup').split('\n').find(l=>l.startsWith('function shade(')),src('body'),src('relaxed-walk'),src('walking-ik'),'('+exercise.toString()+')()'].join('\n'),context);
function exercise(){
 const a=globalThis.player={x:0,y:0,a:0,z:1.3,vz:0,vx:0,vy:0};
 assert(!RelaxedWalk.enabled&&!WalkingIK.enabled);
 RelaxedWalk.setEnabled(true);assert(!RelaxedWalk.enabled&&!RelaxedWalk.eligible(a));
 WalkingIK.setEnabled(true);RelaxedWalk.setEnabled(true);assert(RelaxedWalk.eligible(a));
 WalkingIK.setEnabled(false);assert(!RelaxedWalk.enabled&&!RelaxedWalk.eligible(a));
 WalkingIK.setEnabled(true);
 let count=0,contacts=0,err=0,min=Infinity,maxLen=0,maxDrift=0,locked=0;
 const pos=b=>b.getWorldPosition(new T.Vector3());
 for(const sex of ['m','f'])for(const h of [.94,1,1.06])for(const build of LK.build)for(const shoes of LK.shoes){
   a.look={...randLook(rngOf(73),sex),build,h,shoes};
   const rig=mkRig(a.look),{B,D,mesh}=rig.userData;
   const feet=['L','R'].map(s=>{
     const ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft),vertices=[];
     for(let i=0;i<mesh.geometry.attributes.skinIndex.count;i++)if(mesh.geometry.attributes.skinIndex.getX(i)===id)vertices.push(new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,i).applyMatrix4(mesh.skeleton.boneInverses[id]));
     return {th:B['th'+s],kn:B['kn'+s],ft,vertices};
   });
   for(const angle of [0,.72,-2.35])for(const fps of [30,60]){
    const dt=1/fps;
    a.x=100;a.y=100;a.a=angle;a.anim=newAnim();a.anim.ph=0;
    WalkingIK.setEnabled(true);RelaxedWalk.setEnabled(false);
    const speed=WalkingIK.limitSpeed(a,90,false);
    RelaxedWalk.setEnabled(true);assert.equal(speed,WalkingIK.limitSpeed(a,90,false));
    let prev=[],active=0,roll=false;
    for(let i=0;i<Math.ceil(1.7*fps);i++){
      const dx=Math.cos(angle)*speed*dt,dy=Math.sin(angle)*speed*dt;
      a.x+=dx;a.y+=dy;tNow+=dt;animBody(a,dt);
      rig.rotation.y=-angle;rig.position.set(a.x,a.z+.55*D.hs,a.y);poseRig(rig,a.anim.c);
      assert.equal(B.hips.position.x,0);assert.equal(B.hips.position.z,0);
      const ok=WalkingIK.apply(rig,a,dt,()=>a.z);
      if(WalkingIK.weight!==1)continue;
      assert(ok);active++;rig.updateMatrixWorld(true);roll ||=Math.abs(B.hips.rotation.x)>.03;
      feet.forEach(({th,kn,ft,vertices},j)=>{
        const hip=pos(th),knee=pos(kn),ankle=pos(ft);
        maxLen=Math.max(maxLen,Math.abs(hip.distanceTo(knee)-D.thigh),Math.abs(knee.distanceTo(ankle)-D.shin));
        assert(rig.worldToLocal(knee.clone()).z*(j?1:-1)>0);
        let low=Infinity,index=-1,point;
        for(const [k,v] of vertices.entries()){
          const r=v.clone().applyMatrix4(ft.matrixWorld);
          if(r.y<low-1e-8){low=r.y;index=k;point=r}
        }
        min=Math.min(min,low-a.z);
        const p=a.anim.ph/(2*Math.PI)-.25+j*.5,q=p-Math.floor(p);
        if(q<=RelaxedWalk.duty){
          contacts++;err=Math.max(err,Math.abs(low-a.z-.014));
          if(prev[j]?.index===index){locked++;maxDrift=Math.max(maxDrift,point.distanceTo(prev[j].point))}
          prev[j]={index,point};
        }else prev[j]=null;
      });
    }
    assert(roll&&active>fps);count++;
    poseRig(rig,a.anim.c);assert(!WalkingIK.apply(rig,a,dt,(x,y)=>x===a.x&&y===a.y?a.z:a.z+.6));
    assert(!WalkingIK.apply(rig,a,dt,()=>NaN));
    assert(!RelaxedWalk.eligible({...a}));
    for(const key of ['hold','act','ins','pose','veh','rainCover','land','vz','lookAt']){
      const was=a[key];a[key]=1;assert(!RelaxedWalk.eligible(a));a[key]=was;
    }
    RelaxedWalk.setEnabled(false);assert(!RelaxedWalk.eligible(a));
    WalkingIK.setEnabled(false);assert(!WalkingIK.apply(rig,a,dt,()=>a.z));
   }
 }
 console.log({count,contacts,locked,min,err,maxLen,maxDrift});
 assert(min>=0&&err<.002&&maxLen<1e-6&&maxDrift<.005&&locked>1000);
}
