// Stage 6: optional, fixed-bone-length forward running on level outdoor ground.
// Both Realistic Walk and Realistic Run must be enabled. No NPC or save changes.
const RunningIK=(()=>{
  const tau=2*Math.PI,duty=.40,cache=new WeakMap();
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
  const fract=v=>v-Math.floor(v);
  const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
  let enabled=false,walkActive=false,motion=null,weight=0,age=0,phase=null,dist=0,anchors=null,lastHeading=null,filtered=0;
  const body=a=>a===player&&!a.veh&&!a.ins&&!a.act&&!a.pose&&a.state!=='fallen';
  const eligible=(a,walk)=>enabled&&walk&&body(a);
  function length(a){const d=dimsOf(a.look||playerLook());return d.thigh+d.shin}
  function reset(){motion=null;weight=age=dist=filtered=0;phase=anchors=lastHeading=null}
  function setEnabled(on){
    enabled=!!on&&walkActive;reset();
    const b=document.getElementById('runningIKButton');
    if(b){b.disabled=!walkActive;b.textContent='Realistic run · '+(!walkActive?'Requires walk':enabled?'On':'Off');b.setAttribute('aria-pressed',String(enabled))}
  }
  function setWalkActive(on){
    walkActive=!!on;setEnabled(walkActive&&enabled);
  }
  function limitSpeed(a,base,run,walk){
    return eligible(a,walk)&&run?Math.min(base,length(a)*3.35):null;
  }
  // Optional acceleration/deceleration only while entering/leaving a run.
  // The base game's wet/air acceleration and lower modifiers remain upper limits.
  function acceleration(a,base,run,want,have,walk){
    if(!eligible(a,walk)||Math.abs(a.vz??0)>.01||a.land)return base;
    const L=length(a);
    if(!run&&!(have>L*1.48&&want<have))return base;
    return Math.min(base,(want>have?5.5:6.8)*L);
  }
  function exerting(a,sp,run,walk,original){
    if(!eligible(a,walk))return original;
    return !!run&&sp>length(a)*1.65;
  }
  function heavyStep(a,sp,run,walk,original){
    if(!eligible(a,walk))return original;
    return !!run&&sp>length(a)*2.65;
  }
  function advancePhase(a,A,dt,walk,run){
    const prevHeading=lastHeading;lastHeading=a.a;
    const prior=motion;motion=null;
    if(!eligible(a,walk)||a.hold||a.rainCover||a.land||Math.abs(a.vz??0)>.01||!(dt>0&&dt<=.1)||
       !Number.isFinite(A.px+A.py)||A.px===null){reset();return null}
    const dx=a.x-A.px,dy=a.y-A.py,along=dx*Math.cos(a.a)+dy*Math.sin(a.a),
      across=-dx*Math.sin(a.a)+dy*Math.cos(a.a),L=length(a),speed=along/dt;
    // Continue a previously selected run briefly while decelerating.
    if((!run&&!prior)||prevHeading===null||Math.abs(angle(a.a,prevHeading))>.001||
       !Number.isFinite(speed+across)||speed<L*1.45||speed>L*3.65||Math.abs(across)>1e-4){
      // Preserve heading history during acceleration; clear only gait state.
      phase=anchors=null;age=weight=dist=filtered=0;lastHeading=a.a;return null;
    }
    filtered=phase===null?speed:filtered+(speed-filtered)*Math.min(1,dt*9);
    // Speed-dependent stride, bounded by actual thigh+shin length.
    const S=L*(.72+.24*smooth((filtered/L-1.45)/1.9));
    const old=phase===null?A.ph/tau-.25:phase;
    const next=old+along/(2*S),nextDist=dist+along;
    if(!anchors)anchors=[0,1].map(i=>dist+S*(duty-2*fract(old+i*.5)));
    const feet=[0,1].map(i=>{
      const before=old+i*.5,after=next+i*.5,q=fract(after);
      if(Math.floor(after)>Math.floor(before)){
        const cross=(Math.floor(after)-before)/(after-before);
        anchors[i]=dist+along*cross+S*duty;
      }
      if(q<=duty)return {x:anchors[i]-nextDist,lift:0,planted:true,q};
      const u=(q-duty)/(1-duty),dest=nextDist+2*S*(1-q)+S*duty;
      return {x:anchors[i]+(dest-anchors[i])*smooth(u)-nextDist,
        lift:Math.sin(Math.PI*u)**2,planted:false,q};
    });
    phase=next;dist=nextDist;
    motion={actor:a,x:a.x,y:a.y,a:a.a,speed,S,L,dt,feet,phase:next};
    return (next+.25)*tau-A.ph;
  }
  function footstep(a,ph){
    return a===player&&motion?{index:Math.floor((ph-Math.PI/2)/Math.PI),minSpeed:motion.L*1.4}:null;
  }
  function measure(rig){
    if(cache.has(rig))return cache.get(rig);
    const {B,mesh}=rig.userData,{position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const legs=['L','R'].map(s=>{
      const th=B['th'+s],kn=B['kn'+s],ft=B['ft'+s],id=mesh.skeleton.bones.indexOf(ft);
      if(id<0||kn.parent!==th||ft.parent!==kn)return null;
      let low=Infinity,back=Infinity,front=-Infinity,width=0;
      const v=new T.Vector3();
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)!==id||skinWeight.getX(i)<.999)continue;
        v.fromBufferAttribute(position,i).applyMatrix4(mesh.skeleton.boneInverses[id]);
        low=Math.min(low,v.y);back=Math.min(back,v.x);front=Math.max(front,v.x);width=Math.max(width,Math.abs(v.z));
      }
      if(!(low<0&&front>back&&width>0&&kn.position.y<0&&ft.position.y<0))return null;
      return {th,kn,ft,low,back,front,width,A:-kn.position.y,B:-ft.position.y};
    });
    const result=legs.every(Boolean)?legs:null;cache.set(rig,result);return result;
  }
  function apply(rig,a,dt,heightAt){
    const fail=()=>{age=weight=0;return false};
    if(!enabled||!motion||!body(a)||a.hold||a.rainCover||a.land||Math.abs(a.vz??0)>.01||
      !rig?.visible||motion.actor!==a||motion.x!==a.x||motion.y!==a.y||motion.a!==a.a||!(dt>=0&&dt<=.1))return fail();
    const ground=heightAt(a.x,a.y);
    if(!Number.isFinite(ground)||Math.abs((a.z??0)-ground)>.04)return fail();
    const c=a.anim?.c,{B,D}=rig.userData,legs=measure(rig);
    const pitch=B.hips.rotation.z,yaw=rig.rotation.y;
    if(!c||!legs||Math.abs(c.lie)>.02||Math.abs(c.sit)>.02||
      Math.abs(pitch)>.20||Math.abs(B.hips.rotation.x)>.001||Math.abs(angle(yaw,-a.a))>.001)return fail();
    const co=Math.cos(yaw),si=Math.sin(yaw),intensity=smooth((motion.speed/motion.L-1.45)/1.90);
    const goals=legs.map((l,i)=>{
      const target=motion.feet[i];
      // Conservative whole-shoe footprint, including toe and heel.
      for(const u of [l.back,0,l.front])for(const v of [-l.width,0,l.width]){
        const x=target.x+u,z=l.th.position.z+v;
        const h=heightAt(rig.position.x+x*co+z*si,rig.position.z-x*si+z*co);
        if(!Number.isFinite(h)||Math.abs(h-ground)>.025)return null;
      }
      const y=ground+.018-l.low+target.lift*(2.5+1.15*intensity)*D.hs;
      const x=target.x+l.th.position.y*Math.sin(pitch),hipDY=l.th.position.y*Math.cos(pitch);
      const max2=l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(.15);
      const min2=l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(1.95);
      if(x*x>=max2)return null;
      return {l,x,y,hipDY,min:y-rig.position.y-hipDY+Math.sqrt(Math.max(0,min2-x*x)),
        max:y-rig.position.y-hipDY+Math.sqrt(max2-x*x)};
    });
    if(!goals.every(Boolean))return fail();
    // Short intervals with neither foot planted: visual flight, not a physics jump.
    const half=fract(motion.phase*2)/2,flight=half>duty?Math.sin(Math.PI*(half-duty)/(.5-duty))**2:0;
    const base=B.hips.position.y;
    const lo=Math.max(base-4.4*D.hs,...goals.map(g=>g.min)),
      hi=Math.min(base+2.2*D.hs,...goals.map(g=>g.max));
    if(lo>hi)return fail();
    const hip=clamp(base-(1.15+.45*intensity)*D.hs+flight*.95*D.hs,lo,hi);
    for(const g of goals){
      const {l,x,y,hipDY}=g,down=rig.position.y+hip+hipDY-y;
      const cos=(x*x+down*down-l.A*l.A-l.B*l.B)/(2*l.A*l.B);
      if(!Number.isFinite(cos)||down<=0||cos<Math.cos(1.95)-1e-7||cos>Math.cos(.15)+1e-7)return fail();
      const bend=Math.acos(clamp(cos,-1,1)),th=Math.atan2(x,down)+Math.atan2(l.B*Math.sin(bend),l.A+l.B*Math.cos(bend))-pitch;
      const kn=-bend,ft=-pitch-th-kn;
      if(Math.abs(th)>1.35||Math.abs(ft)>1.45)return fail();
      g.rot=[th,kn,ft];
    }
    age+=motion.dt;
    const blend=smooth(age/.18)*smooth((motion.speed/motion.L-1.45)/.48);
    B.hips.position.y=base+(hip-base)*blend;B.hips.rotation.y*=1-blend;
    for(const {l,rot} of goals)for(const [i,b] of [l.th,l.kn,l.ft].entries())b.rotation.z+=(rot[i]-b.rotation.z)*blend;
    // Opposing arms, bent elbows and forward upper-body lean at actual speed.
    const strideWave=Math.cos(motion.phase*tau);
    const mix=(b,target)=>{b.rotation.z+=(target-b.rotation.z)*blend};
    mix(B.shL,-strideWave*(.56+.26*intensity));mix(B.shR,strideWave*(.56+.26*intensity));
    mix(B.elL,.93+.20*intensity+.12*strideWave);mix(B.elR,.93+.20*intensity-.12*strideWave);
    mix(B.spine,-.075-.055*intensity);mix(B.chest,-.065-.045*intensity);
    weight=blend;return blend>0;
  }
  const button=document.getElementById('runningIKButton');
  if(button)button.addEventListener('click',()=>setEnabled(!enabled));
  setEnabled(false);
  return {setEnabled,setWalkActive,reset,limitSpeed,acceleration,exerting,heavyStep,advancePhase,footstep,apply,
    get enabled(){return enabled},get weight(){return weight},get gait(){return motion}};
})();
