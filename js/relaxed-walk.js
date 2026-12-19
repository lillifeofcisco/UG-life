const RelaxedWalk=(()=>{
  const TAU=2*Math.PI,DUTY=.60,N=360;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fract=v=>v-Math.floor(v);
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const Q=(x=0,y=0,z=0,order='XYZ')=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,order));
  const names=['hips','spine','chest','neck','head','shL','shR','elL','elR','haL','haR','thL','thR','knL','knR','ftL','ftR','hem','hair'];
  // Periodic cubic tangents preserve angular velocity through passing poses.
  const pitchKeys=[[0,.235],[.085,0],[.335,0],[.435,-.073],[.515,-.245],[.60,-.54],[.645,-.575],[.735,-.30],[.815,-.045],[.885,.103],[.972,.255],[1,.235]];
  function curve(keys,p){
    const n=keys.length-1;
    function tangent(i){
      if(i===n)i=0;
      const [x,y]=keys[i],[u,v]=keys[i?i-1:n-1],[r,s]=keys[i+1];
      const l=(y-v)/(x-u+(i?0:1)),h=(s-y)/(r-x);
      return l*h<=0?0:2*l*h/(l+h);
    }
    for(let i=1;i<=n;i++)if(p<=keys[i][0]){
      const [a,x]=keys[i-1],[b,y]=keys[i],t=(p-a)/(b-a);
      return x+(y-x)*smooth(t)+(b-a)*t*(1-t)*((1-t)*tangent(i-1)-t*tangent(i));
    }return keys[n][1];
  }
  function measure(rig,side){
    const {mesh,B}=rig.userData,{position,skinIndex,skinWeight}=mesh.geometry.attributes;
    const th=B['th'+side],kn=B['kn'+side],ft=B['ft'+side],id=mesh.skeleton.bones.indexOf(ft);
    const points=[];
    for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===id&&skinWeight.getX(i)>.999)
      points.push(V().fromBufferAttribute(position,i).applyMatrix4(mesh.skeleton.boneInverses[id]));
    if(!points.length||kn.parent!==th||ft.parent!==kn)throw Error('Unsupported shoe or leg');
    const unique=[...new Map(points.map(v=>[v.toArray().join(','),v])).values()];
    return {side,th,kn,ft,points:unique,A:-kn.position.y,B:-ft.position.y};
  }
  function target(l,p,S,hs){
    const q=fract(p),tilt=curve(pitchKeys,q),outward=l.side==='L'?.055:-.055;
    const foot=Q(0,outward,tilt,'YXZ'),flat=Q(0,outward,0);
    let bottom=Infinity,pivot,transformed;
    for(const point of l.points){
      const r=point.clone().applyQuaternion(foot);
      if(r.y<bottom-1e-9){bottom=r.y;pivot=point;transformed=r}
    }
    const f=pivot.clone().applyQuaternion(flat);
    const u=clamp((q-DUTY)/(1-DUTY),0,1),swing=q>DUTY;
    // Early heel recovery, low toe clearance through mid-swing, then heel lead.
    const lift=swing?hs*Math.sin(Math.PI*u)**2*(.47+2.8*(1-u)**3+.54*u**4)+hs*2.25*(Math.sqrt(tilt*tilt+.08**2)-Math.abs(tilt))*Math.sin(Math.PI*u)**2:0;
    const progress=smooth(u)+.85*u*u*(1-u)*(1-u);
    const x=S*(.535-2*q)+2*S*progress;
    const lane=l.th.position.z*.86;
    const arc=(l.side==='L'?-1:1)*.22*hs*Math.sin(Math.PI*u)**2;
    const ankle=V(x+f.x-transformed.x,.014-bottom+lift,lane+arc+f.z-transformed.z);
    return {q,ankle,foot,tilt,lift,stance:!swing};
  }
  function build(rig){
    const {B,D}=rig.userData,L=D.thigh+D.shin,S=.74*L,legs=['L','R'].map(s=>measure(rig,s));
    // Poses authored by gait phase: contact, weight acceptance, passing,
    // rise, and push off. A bounded geometry solve fits the original rig
    // during baking, rather than replacing its animation each game frame.
    const frames=[];
    for(let i=0;i<N;i++){
      const p=i/N,a=p*TAU,step=fract(p*2);
      const twist=-.092*Math.cos(a+.11),roll=.043*Math.sin(a+.12),lean=-.04-.009*Math.sin(2*a-.25);
      const hipQ=Q(roll,twist,lean);
      const shift=V(.095*D.hs*Math.sin(2*a-.42),0,-.55*D.hs*Math.sin(a-.15));
      const feet=legs.map((l,j)=>{
        const t=target(l,p+j*.5,S,D.hs);
        const origin=l.th.position.clone().applyQuaternion(hipQ).add(shift);
        const dx=t.ankle.x-origin.x,dz=t.ankle.z-origin.z,h2=dx*dx+dz*dz;
        return {l,t,origin,max:t.ankle.y-origin.y+Math.sqrt(Math.max(0,l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(.13)-h2)),
          min:t.ankle.y-origin.y+Math.sqrt(Math.max(0,l.A*l.A+l.B*l.B+2*l.A*l.B*Math.cos(1.55)-h2))};
      });
      const bottom=feet[0].l.points.reduce((m,v)=>Math.min(m,v.y),Infinity);
      // Vertical compression after heel strike, then a rise over the
      // support leg: a small human-scale motion, not a jumping bounce.
      const loading=-.355*Math.cos(2*a-.61)-.045*Math.sin(4*a-.55);
      const desired=L+.30*D.hs-bottom+(-.49+loading)*D.hs;
      const lo=Math.max(...feet.map(f=>f.min)),hi=Math.min(...feet.map(f=>f.max));
      if(lo>hi)throw Error('Unreachable stride');
      const h=Math.min(hi,desired),w=.13*D.hs;
      shift.y=Math.max(lo,h-w*Math.log([desired,...feet.map(f=>f.max)].reduce((sum,y)=>sum+Math.exp((h-y)/w),0)));
      const qs={hips:hipQ};
      for(const {l,t,origin} of feet){
        origin.y+=shift.y;
        const d=t.ankle.clone().sub(origin),length=d.length(),dir=d.clone().normalize();
        const pole=V(1,0,l.side==='L'?-.035:.035);
        pole.addScaledVector(dir,-pole.dot(dir)).normalize();
        const along=(l.A*l.A+length*length-l.B*l.B)/(2*length);
        const away=Math.sqrt(Math.max(0,l.A*l.A-along*along));
        const knee=origin.clone().addScaledVector(dir,along).addScaledVector(pole,away);
        if(knee.z*Math.sign(l.th.position.z)<.28*D.hs)throw Error('Crossed legs in authored gait');
        const upper=knee.clone().sub(origin).normalize(),lower=t.ankle.clone().sub(knee).normalize();
        const y=upper.clone().negate(),z=lower.clone().cross(upper).normalize(),x=y.clone().cross(z).normalize();
        const th=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
        const bend=Math.acos(clamp((length*length-l.A*l.A-l.B*l.B)/(2*l.A*l.B),-1,1));
        const k=Q(0,0,-bend);
        qs['th'+l.side]=hipQ.clone().invert().multiply(th);qs['kn'+l.side]=k;
        qs['ft'+l.side]=th.clone().multiply(k).invert().multiply(t.foot);
      }
      // The torso responds to the pelvis, shoulders oppose heel reach,
      // and elbows and wrists follow with small phase delays.
      const swing=Math.cos(a-.035),follow=Math.cos(a-.49),sway=Math.sin(a-.23);
      for(const sign of [-1,1]){
        const side=sign<0?'L':'R',wave=swing*sign;
        const back=Math.min(0,wave);
        qs['sh'+side]=Q(-sign*.095+.015*sway,-sign*.058,-.069+.233*wave+.035*back+.013*Math.sin(2*a));
        qs['el'+side]=Q(0,0,.235+.085*sign*follow+.032*Math.sin(2*a-.65));
        qs['ha'+side]=Q(.02*sign,.035*sign,-.068-.045*sign*Math.cos(a-.83));
      }
      const counter=.157*Math.cos(a-.06),sideLean=-.024*sway;
      qs.spine=Q(-roll*.63+sideLean*.45,counter*.44,-.015);
      qs.chest=Q(-roll*.37+sideLean*.55,counter*.56,-.017+.009*Math.sin(2*a-.52));
      qs.neck=Q(-sideLean*.62,-(twist+counter)*.48,.035);
      qs.head=Q(-sideLean*.38,-(twist+counter)*.45,.031);
      qs.hem=Q(0,0,-.04+.035*Math.sin(2*a));qs.hair=Q(0,0,-.035+.018*Math.sin(2*a-.5));
      frames.push({root:shift,qs});
    }
    return {frames,S,legs,D};
  }
  const clips=new WeakMap(),offsets=new WeakMap();
  let enabled=false,walkActive=false;
  const button=document.getElementById('relaxedWalkButton');
  function updateButton(){
    if(button){
      button.disabled=!walkActive;
      button.textContent='Relaxed walk · '+(!walkActive?'Requires walk':enabled?'On':'Off');
      button.setAttribute('aria-pressed',String(enabled));
    }
  }
  function setEnabled(on){
    enabled=walkActive&&!!on;
    updateButton();
  }
  function setWalkActive(on){
    walkActive=!!on;
    if(!walkActive)enabled=false;
    updateButton();
  }
  if(button)button.addEventListener('click',()=>setEnabled(!enabled));
  updateButton();
  function clear(rig){
    const prior=offsets.get(rig);
    if(prior){const h=rig.userData.B.hips.position;h.x=prior.x;h.z=prior.z;offsets.delete(rig)}
  }
  function eligible(a){
    return enabled&&walkActive&&a===player&&!a.hold&&!a.rainCover&&!a.lookAt&&!a.pose&&!a.act&&!a.veh&&!a.ins&&!a.land&&
      a.state!=='fallen'&&Math.abs(a.vz??0)<.01;
  }
  function apply(rig,a,heightAt,ground,phase,blend){
    if(!eligible(a)||!rig?.visible||!Number.isFinite(phase+ground+blend)||blend<=0||blend>1)return false;
    const {B,D,mesh}=rig.userData;
    if(!B||!D||!mesh||Math.abs(mesh.rotation.z)>.001||Math.abs(rig.position.y-ground)>3*D.hs)return false;
    if(!clips.has(rig)){
      try{clips.set(rig,build(rig))}catch(e){clips.set(rig,null);console.warn('Relaxed walk unavailable for this rig',e)}
    }
    const clip=clips.get(rig);if(!clip)return false;
    const yaw=rig.rotation.y,co=Math.cos(yaw),si=Math.sin(yaw);
    // Probe actual rotated sole bounds including heel and toe on both sides.
    for(let j=0;j<2;j++){
      const l=clip.legs[j],t=target(l,phase+j*.5,clip.S,D.hs);
      let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
      for(const v of l.points){
        const r=v.clone().applyQuaternion(t.foot).add(t.ankle);
        x0=Math.min(x0,r.x);x1=Math.max(x1,r.x);z0=Math.min(z0,r.z);z1=Math.max(z1,r.z);
      }
      for(const x of [x0,(x0+x1)/2,x1])for(const z of [z0,(z0+z1)/2,z1]){
        const h=heightAt(rig.position.x+x*co+z*si,rig.position.z-x*si+z*co);
        if(!Number.isFinite(h)||Math.abs(h-ground)>.01)return false;
      }
    }
    const k=fract(phase)*N,i=Math.floor(k),u=k-i;
    const f=clip.frames[i],g=clip.frames[(i+1)%N],root=f.root.clone().lerp(g.root,u);
    root.y+=ground-rig.position.y;
    const hips=B.hips.position;
    offsets.set(rig,{x:hips.x,z:hips.z});hips.lerp(root,blend);
    for(const n of names)B[n].quaternion.slerp(f.qs[n].clone().slerp(g.qs[n],u),blend);
    const time=typeof tNow==='number'?tNow:0,breath=Math.sin(time*1.94),ease=Math.sin(time*1.11);
    B.chest.rotation.z+=blend*.009*breath;B.neck.rotation.z-=blend*.006*breath;
    B.head.rotation.y+=blend*.022*ease;B.shR.rotation.z+=blend*.011*ease;B.shL.rotation.z+=blend*.009*breath;
    return true;
  }
  return {setEnabled,setWalkActive,clear,eligible,apply,get enabled(){return enabled},duty:DUTY};
})();
