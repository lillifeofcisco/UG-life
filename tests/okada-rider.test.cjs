// Your own student shows on the okada while you ride it: seated on the bike, hands on the
// bars, feet off the ground, and back to a normal standing body when you get off.
// Needs Playwright with Chromium: node tests/okada-rider.test.cjs [game folder]
const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));

(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:320,height:200}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('file://'+path.join(game,'index.html'));
  await page.waitForFunction(()=>window.__game&&window.__game.st);
  await page.evaluate(()=>{startPlay('tp');if(document.getElementById('lookOv').classList.contains('show'))document.getElementById('lookDone').click()});
  await page.waitForFunction(()=>v3==='ready',null,{timeout:60000});
  const r=await page.evaluate(()=>{
   window.requestAnimationFrame=()=>0;mode='play';
   const bike=veh.find(v=>v.kind==='okada'&&!v.npc),car=veh.find(v=>v.kind!=='okada'&&!v.npc),out={looks:[]};
   const pos=n=>pRig.userData.B[n].getWorldPosition(new T.Vector3());
   const hop=v=>{player.x=v.x;player.y=v.y;player.veh=v};
   const inBike=n=>{const q=pos(n);vMesh.get(bike).worldToLocal(q);return[q.x,q.y,q.z]};
   hop(bike);
   for(const L of[{build:'slim',h:.94,sex:'f'},{build:'average',h:1,sex:'m'},{build:'heavy',h:1.06,sex:'m'}])for(const pax of[0,1]){
    Object.assign(save.look,L);rebuildPlayerRig();bike.pax=pax;bike.roll=.15;bike.pitch=.05;bike.heave=1;render3D();
    out.looks.push({n:L.build+' pax '+pax,vis:pRig.visible,stock:vMesh.get(bike).userData.rider.visible,pass:vMesh.get(bike).userData.pass.visible,hips:inBike('hips'),haR:inBike('haR'),haL:inBike('haL'),ftR:inBike('ftR'),ftL:inBike('ftL')})}
   view='fp';render3D();out.fp=pRig.visible;
   view='top';render3D();out.top=pRig.visible;view='tp';
   bike.pax=0;hop(car);render3D();out.car=pRig.visible;
   hop(bike);render3D();enterExit();render3D();
   out.off={veh:player.veh,vis:pRig.visible,rx:pRig.rotation.x,rz:pRig.rotation.z,x:pRig.position.x-player.x,z:pRig.position.z-player.y,empty:vMesh.get(bike).userData.rider.visible};
   const npc=veh.find(v=>v.kind==='okada'&&v.npc);out.npc=npc?vMesh.get(npc).userData.rider.visible:true;return out});
  for(const l of r.looks){
   assert.ok(l.vis,l.n+': your student is visible on the bike');
   assert.ok(!l.stock,l.n+': the stand-in rider is not drawn on top of you');
   assert.equal(l.pass,l.n.endsWith('1'),l.n+': passenger only when carrying one');
   assert.ok(l.hips[1]>14.5&&l.hips[1]<18&&Math.abs(l.hips[2])<.5,l.n+': sitting on the seat '+l.hips);
   for(const[k,s]of[['haR',1],['haL',-1]])assert.ok(Math.hypot(l[k][0]-6.5,l[k][1]-17.5,l[k][2]-s*6.2)<2.5,l.n+': '+k+' on the handlebar '+l[k]);
   for(const[k,s]of[['ftR',1],['ftL',-1]])assert.ok(l[k][1]>5&&l[k][1]<9&&l[k][2]*s>3,l.n+': '+k+' on its peg '+l[k]);
  }
  assert.equal(r.fp,false,'first person does not draw your body');
  assert.equal(r.top,true,'the camera above shows you too');
  assert.equal(r.car,false,'inside a car you are still hidden');
  assert.equal(r.off.veh,null);assert.ok(r.off.vis,'visible after getting off');
  assert.ok(Math.abs(r.off.rx)<1e-6&&Math.abs(r.off.rz)<1e-6,'upright after getting off');
  assert.ok(Math.hypot(r.off.x,r.off.z)<1e-6,'standing beside the bike');
  assert.equal(r.off.empty,false,'nobody left on the parked bike');
  assert.equal(r.npc,true,'other okada riders still show');
  assert.deepEqual(errors,[]);
  console.log('PASS okada rider');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
