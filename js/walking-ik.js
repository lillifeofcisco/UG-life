// Optional player-only, straight-line walking on level outdoor surfaces.
// Game units are deliberately left unchanged. The slow-walk speed cap
// matches the stride length; sprinting and the original mode are preserved.
const WalkingIK=(()=>{
  let enabled=false, runRequested=false, motion=null, weight=0, age=0;
  let previousHeading=null;
  const cache=new WeakMap();
  const pi=Math.PI, tau=2*pi;
  const saturate=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>{n=saturate(n);return n*n*(3-2*n)};
  const fract=n=>n-Math.floor(n);
  const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  function reset(){if(typeof RunningIK!=='undefined')RunningIK.reset();if(typeof StairIK!=='undefined')StairIK.reset();weight=age=0;motion=null;previousHeading=null}
  function setEnabled(on){
    enabled=!!on;reset();runRequested=false;
    if(typeof RunningIK!=='undefined')RunningIK.setWalkActive(enabled);
    if(typeof RelaxedWalk!=='undefined')RelaxedWalk.setWalkActive(enabled);
    const button=document.getElementById('walkingIKButton');
    if(button){button.textContent='Realistic walk · '+(enabled?'On':'Off');button.setAttribute('aria-pressed',String(enabled))}
  }
  const eligible=a=>enabled&&a===player&&!a.veh&&!a.ins&&!a.act&&!a.pose&&a.state!=='fallen'&&!a.land&&Math.abs(a.vz??0)<.01;
  function stride(a){const d=dimsOf(a.look||playerLook());return .60*(d.thigh+d.shin)}
  function limitSpeed(a,base,run){
    if(a===player)runRequested=!!run;
    if(typeof RunningIK!=='undefined'){
      const pace=RunningIK.limitSpeed(a,base,run,enabled);
      if(pace!==null)return pace;
    }
    if(typeof StairIK!=='undefined'){
      const pace=StairIK.limitSpeed(a,base,run,enabled);
      if(pace!==null)return pace;
    }
    return eligible(a)&&!run?Math.min(base,stride(a)*2.35):base;
  }
  // The existing audio loop runs just before animBody. Use its most
  // recent measured gait phase; the one-update delay matches the base game.
  function footstep(a,phase){
    if(typeof RunningIK!=='undefined'&&enabled&&RunningIK.enabled){
      const running=RunningIK.footstep(a,phase);
      if(running)return running;
    }
    if(typeof StairIK!=='undefined'&&enabled&&!runRequested){
      const stair=StairIK.footstep(a,phase);
      if(stair)return stair;
    }
    const slow=eligible(a)&&!runRequested&&motion?.actor===a;
    return {index:Math.floor((phase-(slow?pi/2:0))/pi),minSpeed:slow?6:25};
  }
  // Called by animBody before it replaces A.px/A.py. Phase depends on
  // measured displacement, not requested speed or the smoothed speed.
  function advancePhase(a,A,dt,original){
    if(a!==player)return original;
    const prev=previousHeading;previousHeading=a.a;
    motion=null;
    if(typeof RunningIK!=='undefined'){
      const running=RunningIK.advancePhase(a,A,dt,enabled,runRequested);
      if(running!==null){age=weight=0;if(typeof StairIK!=='undefined')StairIK.reset();return running}
    }
    if(typeof StairIK!=='undefined'){
      const stair=StairIK.advancePhase(a,A,dt,enabled,runRequested);
      if(stair!==null){age=weight=0;return stair}
    }
    if(!eligible(a)||runRequested||!Number.isFinite(dt)||dt<=0||dt>.10||A.px===null){age=weight=0;return original}
    const dx=a.x-A.px, dz=a.y-A.py;
    const along=dx*Math.cos(a.a)+dz*Math.sin(a.a);
    const across=-dx*Math.sin(a.a)+dz*Math.cos(a.a);
    const baseStride=stride(a), speed=along/dt;
    if(prev===null||Math.abs(angleDelta(a.a,prev))>.001||
       !Number.isFinite(speed+across)||speed<.1||speed>baseStride*2.75||Math.abs(across)>1e-4){
      age=weight=0;return original;
    }
    const relaxed=typeof RelaxedWalk!=='undefined'&&RelaxedWalk.eligible(a);
    const S=relaxed?baseStride*(.74/.60):baseStride;
    motion={actor:a,x:a.x,y:a.y,a:a.a,S,speed,dt,relaxed};
    return along*tau/(2*S);
  }
  function measure(rig){
    if(cache.has(rig))return cache.get(rig);
    const {B,mesh}=rig.userData, {position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const legs=['L','R'].map(side=>{
      const th=B['th'+side],kn=B['kn'+side],ft=B['ft'+side];
      const id=mesh.skeleton.bones.indexOf(ft);
      if(id<0||kn.parent!==th||ft.parent!==kn)return null;
      const v=new T.Vector3();let low=Infinity,front=-Infinity,back=Infinity,width=0;
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)!==id||skinWeight.getX(i)<.999)continue;
        v.fromBufferAttribute(position,i).applyMatrix4(mesh.skeleton.boneInverses[id]);
        if(v.y<low-1e-5){low=v.y;front=-Infinity;back=Infinity;width=0}
        if(v.y<=low+1e-5){front=Math.max(front,v.x);back=Math.min(back,v.x);width=Math.max(width,Math.abs(v.z))}
      }
      if(!(low<0&&front>back&&width>0&&kn.position.y<0&&ft.position.y<0))return null;
      return {th,kn,ft,low,front,back,width,A:-kn.position.y,B:-ft.position.y};
    });
    const result=legs.every(Boolean)?legs:null;
    cache.set(rig,result);return result;
  }
  // Each cycle travels 2*S. For 55% of the cycle the relative
  // ankle offset decreases exactly as fast as the character advances.
  // Its world-space position is therefore fixed during this stance.
  // The swing interpolates between successive world-space footholds.
  function path(phase,S,hs){
    const q=fract(phase), stance=.55;
    if(q<=stance)return {x:S*stance-2*S*q,lift:0,planted:true};
    const u=(q-stance)/(1-stance);
    return {x:-S*stance-2*S*(q-stance)+2*S*smooth(u),
      lift:2.0*hs*Math.sin(pi*u)**2,planted:false};
  }
  function solve(l,pitch,x,down){
    const cos=(x*x+down*down-l.A*l.A-l.B*l.B)/(2*l.A*l.B);
    if(!Number.isFinite(cos)||cos>Math.cos(.075)+1e-7||cos<Math.cos(1.40)-1e-7)return null;
    const bend=Math.acos(Math.min(1,Math.max(-1,cos)));
    const hip=Math.atan2(x,down)+Math.atan2(l.B*Math.sin(bend),l.A+l.B*Math.cos(bend))-pitch;
    const knee=-bend,foot=-pitch-hip-knee;
    if(Math.abs(hip)>.95||Math.abs(foot)>1.0||down<=0)return null;
    return [hip,knee,foot];
  }
  function apply(rig,a,dt,heightAt){
    const fail=()=>{age=weight=0;return false};
    if(!eligible(a)||runRequested||!rig?.visible||!motion||motion.actor!==a||
      motion.x!==a.x||motion.y!==a.y||motion.a!==a.a||dt<0||dt>.1)return fail();
    const ground=heightAt(a.x,a.y);
    // zAt in the current game returns the absolute surface elevation.
    if(!Number.isFinite(ground)||Math.abs((a.z??0)-ground)>.04)return fail();
    const c=a.anim?.c, {B,D}=rig.userData, legs=measure(rig);
    if(!legs||!c||Math.abs(c.lie)>.02||Math.abs(c.sit)>.02)return fail();
    const pitch=B.hips.rotation.z, yaw=rig.rotation.y;
    if(Math.abs(pitch)>.18||Math.abs(B.hips.rotation.x)>.001||
       Math.abs(angleDelta(yaw,-a.a))>.001)return fail();
    const co=Math.cos(yaw),si=Math.sin(yaw), S=motion.S;
    if(motion.relaxed){
      const nextAge=age+motion.dt;
      const blend=smooth(nextAge/.20)*smooth(motion.speed/(S*.65));
      if(!RelaxedWalk.apply(rig,a,heightAt,ground,a.anim.ph/tau-.25,blend))return fail();
      age=nextAge;weight=blend;return true;
    }
    const goals=legs.map((l,i)=>{
      const target=path(a.anim.ph/tau-.25+i*.5,S,D.hs);
      // A flat-surface-only release. Check the shoe at the actual target,
      // including the toe and heel. No unverified stair or slope walking.
      for(const u of [l.back,0,l.front])for(const v of [-l.width,0,l.width]){
        const x=target.x+u,z=l.th.position.z+v;
        const h=heightAt(rig.position.x+x*co+z*si,rig.position.z-x*si+z*co);
        if(!Number.isFinite(h)||Math.abs(h-ground)>.025)return null;
      }
      const y=ground+.012-l.low+target.lift;
      const x=target.x+l.th.position.y*Math.sin(pitch);
      const hipDY=l.th.position.y*Math.cos(pitch);
      const reach2=l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(.15);
      if(reach2<=x*x)return null;
      return {l,target,x,y,hipDY,maxY:y-rig.position.y-hipDY+Math.sqrt(reach2-x*x)};
    });
    if(!goals.every(Boolean))return fail();
    // Use the highest pelvis position where both ankles are reachable.
    // Lowering is bounded by the actual avatar height.
    const base=B.hips.position.y;
    const targetHip=Math.min(B.hips.position.y,...goals.map(g=>g.maxY));
    if(targetHip<base-2.3*D.hs)return fail();
    for(const g of goals){
      g.rot=solve(g.l,pitch,g.x,rig.position.y+targetHip+g.hipDY-g.y);
      if(!g.rot)return fail();
    }
    age+=motion.dt;
    const blend=smooth(age/.20)*smooth(motion.speed/(S*.65));
    B.hips.position.y=base+(targetHip-base)*blend;
    B.hips.rotation.y*=1-blend;
    for(const {l,rot} of goals){
      l.th.rotation.z+=(rot[0]-l.th.rotation.z)*blend;
      l.kn.rotation.z+=(rot[1]-l.kn.rotation.z)*blend;
      l.ft.rotation.z+=(rot[2]-l.ft.rotation.z)*blend;
    }
    weight=blend;
    return true;
  }
  const btn=document.getElementById('walkingIKButton');
  if(btn)btn.addEventListener('click',()=>setEnabled(!enabled));
  setEnabled(false);
  return {apply,advancePhase,limitSpeed,footstep,reset,setEnabled,path,get enabled(){return enabled},get weight(){return weight}};
})();
