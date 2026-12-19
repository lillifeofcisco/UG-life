// Legon Life / Stage 3: stationary player on flat ground, kerbs and gentle slopes. Call once per visible frame AFTER
// poseRig and grounding. heightAt(x,mapY) returns absolute Three.js Y.
// Requires the game's upright, unscaled rig (+X forward, +Z right).
const StandingIK = (() => {
  let enabled = true, last = null, elapsed = 0, weight = 0;
  const soles = new WeakMap();
  function reset() { last = null; elapsed = weight = 0; }
  function setEnabled(value) {
    enabled = !!value;
    if (!enabled) reset();
    const button = document.getElementById('standingIKButton');
    if (button) {
      button.textContent = 'Standing IK · ' + (enabled ? 'On' : 'Off');
      button.setAttribute('aria-pressed', String(enabled));
    }
  }
  // The shoe vertices in body.js have a single foot-bone influence.
  // Measure them once in bind space so changing shoes or build is safe.
  function measure(rig) {
    if (soles.has(rig)) return soles.get(rig);
    const {mesh,B} = rig.userData;
    const {position,skinIndex,skinWeight} = mesh.geometry.attributes;
    const legs = ['L','R'].map(side => {
      const th=B['th'+side], kn=B['kn'+side], ft=B['ft'+side];
      const id=mesh.skeleton.bones.indexOf(ft);
      if(id<0 || ft.parent!==kn || kn.parent!==th) return null;
      const inv=mesh.skeleton.boneInverses[id];
      const v=new T.Vector3();
      let bottom=Infinity, front=-Infinity, back=Infinity, width=0;
      for(let i=0;i<position.count;i++){
        if(skinIndex.getX(i)!==id || skinWeight.getX(i)<.999) continue;
        v.fromBufferAttribute(position,i).applyMatrix4(inv);
        if(v.y<bottom-1e-5) { bottom=v.y; front=-Infinity; back=Infinity; width=0; }
        if(v.y<=bottom+1e-5){
          front=Math.max(front,v.x); back=Math.min(back,v.x);
          width=Math.max(width,Math.abs(v.z));
        }
      }
      if(!(bottom<0 && front>back && width>0)) return null;
      return {th,kn,ft,bottom,front,back,width,upper:-kn.position.y,lower:-ft.position.y};
    });
    const result=legs.every(Boolean)?legs:null;
    soles.set(rig,result);
    return result;
  }

  // A vertical ankle displacement stays in the original leg plane.
  // Solve in that plane with negative knee rotation, as in poseRig.
  function solve(leg, pitch, forward, down, solePitch) {
    const {upper:a,lower:b}=leg;
    const cosK=(forward*forward+down*down-a*a-b*b)/(2*a*b);
    if(!Number.isFinite(cosK) || cosK < Math.cos(.85) || cosK > 1+1e-8) return null;
    const bend=Math.acos(Math.min(1,cosK));
    const thigh=Math.atan2(forward,down)+Math.atan2(b*Math.sin(bend),a+b*Math.cos(bend))-pitch;
    const ankle=solePitch-pitch-thigh+bend;
    if(!Number.isFinite(thigh+ankle) || Math.abs(thigh)>.55 || Math.abs(ankle)>.6) return null;
    return [thigh,-bend,ankle];
  }

  // Fit a plane to the nine footprint samples. Reject step edges and bumps
  // as slopes; the previous horizontal-shoe kerb behavior handles those.
  function footprintPlane(points, leg) {
    const mid=(leg.front+leg.back)/2;
    let h=0, xx=0, zz=0, xh=0, zh=0;
    for(const [x,z,y] of points){
      h+=y/points.length;
      xx+=(x-mid)**2; zz+=z*z;
      xh+=(x-mid)*y; zh+=z*y;
    }
    if(xx<1e-6 || zz<1e-6) return null;
    const sx=xh/xx, sz=zh/zz;
    if(Math.atan(Math.hypot(sx,sz))>Math.PI/18) return null;
    if(points.some(([x,z,y])=>Math.abs(y-(h+sx*(x-mid)+sz*z))>.025)) return null;
    if(Math.hypot(sx,sz)<1e-5) return null;
    const normal=new T.Vector3(-sx,1,-sz).normalize();
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal);
    return {q, level:h-sx*mid, normal};
  }

  function apply(rig,actor,dt,heightAt,maxOffset=1.45) {
    if(actor!==player) return false;
    const a=actor, c=a.anim?.c;
    if(!enabled || !rig?.visible || !c || a.veh || a.ins || a.act || a.pose ||
       a.state==='fallen' || a.land>0 || Math.abs(a.vz??0)>.01 ||
       Math.hypot(a.vx??0,a.vy??0)>.05 || a.anim.spd>.2 ||
       Math.max(Math.abs(c.tw),Math.abs(c.thL),Math.abs(c.thR),c.sit,c.lie)>.01 ||
       Math.max(Math.abs(c.knL-.06),Math.abs(c.knR-.06))>.015 ||
       !Number.isFinite(dt+a.a+a.x+a.y) || dt<0 || dt>.15) { reset(); return false; }
    const groundY=heightAt(a.x,a.y);
    if(!Number.isFinite(groundY) || Math.abs((a.z??groundY)-groundY)>.01) { reset(); return false; }
    if(!last || last.rig!==rig || Math.hypot(a.x-last.x,a.y-last.y)>.001 ||
       Math.abs(a.a-last.angle)>.0001) {
      reset(); last={rig,x:a.x,y:a.y,angle:a.a}; return false;
    }
    elapsed+=dt;
    if(elapsed<.12) return false;
    const legs=measure(rig);
    if(!legs) return false;
    const hip=rig.userData.B.hips, pitch=hip.rotation.z;
    if(Math.abs(pitch)>.08 || Math.abs(hip.rotation.x)>.0001) return false;
    const yaw=rig.rotation.y+hip.rotation.y, co=Math.cos(yaw), si=Math.sin(yaw);
    const goals=[];
    for(const leg of legs) {
      const {th,kn,ft,upper,lower,bottom,front,back,width}=leg;
      const u=pitch+th.rotation.z, v=u+kn.rotation.z;
      const forward=upper*Math.sin(u)+lower*Math.sin(v);
      const down=upper*Math.cos(u)+lower*Math.cos(v);
      const hx=-th.position.y*Math.sin(pitch), hy=th.position.y*Math.cos(pitch);
      const ankleY=rig.position.y+hip.position.y+hy-down;
      // Sample the footprint, excluding only the outside bevel. A shoe
      // straddling a lip must clear its higher side.
      let level=-Infinity;
      const samples=[];
      for(const dx of [back+.015,(front+back)/2,front-.015]){
        for(const dz of [-width+.015,0,width-.015]){
          const x=hx+forward+dx, z=th.position.z+dz;
          const h=heightAt(rig.position.x+x*co+z*si,rig.position.z-x*si+z*co);
          if(!Number.isFinite(h)) { reset(); return false; }
          level=Math.max(level,h); samples.push([dx,dz,h]);
        }
      }
      const plane=footprintPlane(samples,leg);
      const targetY=plane?plane.level+(.012-bottom)/plane.normal.y:level+.012-bottom;
      goals.push({leg,forward,down,angle:v+ft.rotation.z,plane,dy:targetY-ankleY});
    }
    // Base grounding may have lifted both feet to the upper surface.
    // Move the visual pelvis to support the low foot. Only the other
    // knee needs extra flexion. No root, bone length or physics edits.
    const delta=Math.min(goals[0].dy,goals[1].dy);
    const split=Math.abs(goals[0].dy-goals[1].dy);
    if(Math.abs(delta)>maxOffset || split>1.05) { reset(); return false; }
    const t=Math.min(1,(elapsed-.12)/.22), blend=t*t*(3-2*t);
    for(const g of goals) {
      g.pose=solve(g.leg,pitch,g.forward,g.down-(g.dy-delta)*blend,g.angle*(1-blend));
      if(!g.pose) { reset(); return false; }
      if(g.plane){
        // Foot rotation is relative to the shin. Cancel the parent pitch
        // before applying the slope orientation, in the hip's yaw frame.
        const axis=new T.Vector3(0,0,1);
        const worldFoot=new T.Quaternion().setFromAxisAngle(axis,g.angle)
          .slerp(g.plane.q,blend);
        const parentPitch=pitch+g.pose[0]+g.pose[1];
        g.foot=new T.Quaternion().setFromAxisAngle(axis,-parentPitch).multiply(worldFoot);
        if(g.foot.angleTo(new T.Quaternion())>.65) { reset(); return false; }
      }
    }
    // Commit both legs together. The next frame starts with poseRig again.
    hip.position.y+=delta*blend;
    for(const {leg,pose,foot} of goals) {
      leg.th.rotation.z=pose[0]; leg.kn.rotation.z=pose[1]; if(foot) leg.ft.quaternion.copy(foot); else leg.ft.rotation.z=pose[2];
    }
    weight=blend;
    return true;
  }
  const button=document.getElementById('standingIKButton');
  if(button) button.addEventListener('click',()=>setEnabled(!enabled));
  setEnabled(enabled);
  return {apply,reset,setEnabled,get enabled(){return enabled},get weight(){return weight}};
})();
