// Stage 5: optional, player-only hall staircase gait. Uses the rendered
// treads, not the continuous collision ramp. Never changes physics or scale.
const StairIK=(()=>{
 const steps=12,tau=2*Math.PI,clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const fract=v=>v-Math.floor(v),cache=new WeakMap();
 let motion=null,age=0,weight=0,phase=null;
 function reset(){motion=null;age=weight=0;phase=null}
 function hall(a){
   if(a?.ins?.t!=='hall'||typeof IN==='undefined')return null;
   const I=IN.hall,u=I?.L?.up,o=I?.o;
   if(!u||!o||!(u.sy0>u.sy1&&u.z>0&&u.sw>20))return null;
   const d=u.sy0-(a.y-o.y),depth=(u.sy0-u.sy1)/steps;
   return {o,u,d,depth,S:depth/2};
 }
 function support(H,d){
   if(d<=0)return .8;
   return Math.min(steps,Math.floor(d/H.depth)+1)*H.u.z/steps;
 }
 function candidate(a,on,run){
   if(!on||run||a!==player||a.veh||a.act||a.pose||a.state==='fallen'||a.land||Math.abs(a.vz??0)>.01)return null;
   const H=hall(a);if(!H)return null;
   if(Math.abs(Math.cos(a.a))>.001)return null;
   const dir=-Math.sign(Math.sin(a.a)),x=a.x-H.o.x;
   if(x<H.u.sx+8||x>H.u.sx+H.u.sw-8||
      H.d<0||H.d>steps*H.depth)return null;
   return {...H,dir,r:dir*H.d};
 }
 function limitSpeed(a,base,run,on){
   const H=candidate(a,on,run);
   return H?Math.min(base,H.S*1.75):null;
 }
 function advancePhase(a,A,dt,on,run){
   const H=candidate(a,on,run),prev=motion;
   motion=null;
   if(!H||!(dt>0&&dt<=.1)||A.px===null||
      !Number.isFinite(A.px+A.py)){reset();return null}
   const along=-H.dir*(a.y-A.py),speed=along/dt;
   if(speed<.1||speed>H.S*2.2||Math.abs(a.x-A.px)>1e-4||
      (prev&&prev.dir!==H.dir)){reset();return null}
   const next=tau*((H.r+.05*H.S)/(2*H.S)+.25);
   // Preserve the accumulated phase's continuity across entry and restart.
   const desired=phase===null?next+Math.round((A.ph-next)/tau)*tau:phase+along*tau/(2*H.S);
   phase=desired;
   motion={...H,x:a.x,y:a.y,a:a.a,speed,dt};
   return desired-A.ph;
 }
 function footstep(a,ph){
   return a===player&&motion?{index:Math.floor((ph-Math.PI/2)/Math.PI),minSpeed:3}:null;
 }
 function measure(rig){
   if(cache.has(rig))return cache.get(rig);
   const {B,mesh}=rig.userData,{position,skinIndex,skinWeight}=mesh.geometry.attributes;
   const legs=['L','R'].map(s=>{
     const th=B['th'+s],kn=B['kn'+s],ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft);
     if(id<0||kn.parent!==th||ft.parent!==kn)return null;
     let low=Infinity,back=Infinity,front=-Infinity;
     const v=new T.Vector3();
     for(let i=0;i<position.count;i++){
       if(skinIndex.getX(i)!==id||skinWeight.getX(i)<.999)continue;
       v.fromBufferAttribute(position,i).applyMatrix4(mesh.skeleton.boneInverses[id]);
       low=Math.min(low,v.y);back=Math.min(back,v.x);front=Math.max(front,v.x);
     }
     if(!(low<0&&front>back&&kn.position.y<0&&ft.position.y<0))return null;
     return {th,kn,ft,low,mid:(front+back)/2,half:(front-back)/2,A:-kn.position.y,B:-ft.position.y};
   });
   const result=legs.every(Boolean)?legs:null;cache.set(rig,result);return result;
 }
 // Two footfalls per wide tread. Each foot swings one whole tread forward.
 // Raise before the leading shoe reaches a riser; lower only after the heel clears it.
 function path(H,side,half,hs){
   const {r,S,depth,dir}=H,q=fract((r+.05*S)/(2*S)+side*.5);
   const start=r+S*.55-2*S*q;
   if(q<=.55)return {x:start-r,y:support(H,dir*start),planted:true};
   const t=(q-.55)/.45,center=start+2*S*smooth(t),end=start+2*S;
   const h0=support(H,dir*start),h1=support(H,dir*end);
   const edge=(Math.floor(start/depth)+1)*depth;
   let f;
   if(h1>h0)f=smooth((center-start)/Math.max(.01,edge-half-start-.015));
   else f=smooth((center-edge-half-.015)/Math.max(.01,end-edge-half-.015));
   return {x:center-r,y:h0+(h1-h0)*f+.65*hs*Math.sin(Math.PI*t)**2,planted:false};
 }
 function apply(rig,a,dt,heightAt){
   const fail=()=>{age=weight=0;return false};
   if(!motion||a!==player||!rig?.visible||motion.x!==a.x||motion.y!==a.y||motion.a!==a.a||
      !candidate(a,true,false)||!(dt>=0&&dt<=.1))return fail();
   const ground=heightAt(a.x,a.y);
   if(!Number.isFinite(ground)||Math.abs(a.z-ground)>.95)return fail();
   const {B,D}=rig.userData,c=a.anim?.c,legs=measure(rig);
   const pitch=B.hips.rotation.z;
   if(!c||!legs||Math.abs(c.lie)>.02||Math.abs(c.sit)>.02||Math.abs(pitch)>.20||
      Math.abs(B.hips.rotation.x)>.001||Math.abs(Math.atan2(Math.sin(rig.rotation.y+a.a),Math.cos(rig.rotation.y+a.a)))>.001)
      return fail();
   const goals=legs.map((l,i)=>{
     if(l.half+.035>=motion.S/2)return null;
     const target=path(motion,i,l.half,D.hs);
     const x=target.x-l.mid+l.th.position.y*Math.sin(pitch),hipDY=l.th.position.y*Math.cos(pitch);
     const y=target.y+.018-l.low;
     const max2=l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(.15);
     const min2=l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(1.9);
     if(x*x>=max2)return null;
     return {l,x,y,hipDY,min:y-rig.position.y-hipDY+Math.sqrt(Math.max(0,min2-x*x)),
       max:y-rig.position.y-hipDY+Math.sqrt(max2-x*x)};
   });
   if(!goals.every(Boolean))return fail();
   const base=B.hips.position.y,lo=Math.max(base-4.5*D.hs,...goals.map(g=>g.min)),
     hi=Math.min(base+3.0*D.hs,...goals.map(g=>g.max));
   if(lo>hi)return fail();
   const hip=clamp(base,lo,hi);
   for(const g of goals){
     const {l,x,y,hipDY}=g,down=rig.position.y+hip+hipDY-y;
     const cos=(x*x+down*down-l.A*l.A-l.B*l.B)/(2*l.A*l.B);
     if(!Number.isFinite(cos)||down<=0||cos<Math.cos(1.9)-1e-7||cos>Math.cos(.15)+1e-7)return fail();
     const bend=Math.acos(clamp(cos,-1,1));
     const th=Math.atan2(x,down)+Math.atan2(l.B*Math.sin(bend),l.A+l.B*Math.cos(bend))-pitch;
     const kn=-bend,ft=-pitch-th-kn;
     if(Math.abs(th)>1.30||Math.abs(ft)>1.4)return fail();
     g.rot=[th,kn,ft];
   }
   age+=motion.dt;
   const fade=Math.min(motion.d,steps*motion.depth-motion.d);
   const blend=smooth(age/.20)*smooth(motion.speed/(motion.S*.65))*smooth(fade/motion.S);
   B.hips.position.y=base+(hip-base)*blend;
   B.hips.rotation.y*=1-blend;
   for(const {l,rot} of goals){
     for(const [i,b] of [l.th,l.kn,l.ft].entries())b.rotation.z+=(rot[i]-b.rotation.z)*blend;
   }
   weight=blend;return blend>0;
 }
 return {steps,hall,support,path,limitSpeed,advancePhase,footstep,apply,reset,get weight(){return weight}};
})();
