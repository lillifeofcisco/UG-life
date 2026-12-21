// The pool and the swimmer in the 3D view: the water is really there and moves, the hands follow the stroke,
// feet stay on the bottom, hands hold the edge, swimwear goes on and comes off, and the camera stays in the pool.
// Needs Playwright with Chromium: node tests/swimming-3d.test.cjs [game folder]
const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));

(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:320,height:200}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'||/shader|program|INVALID/i.test(m.text())&&m.type()==='warning'&&!/GPU stall/.test(m.text()))errors.push(m.text().slice(0,300))});
 try{
  await page.goto('file://'+path.join(game,'index.html'));
  await page.waitForFunction(()=>window.__game&&window.__game.st);
  await page.evaluate(()=>{startPlay('tp');if(document.getElementById('lookOv').classList.contains('show'))document.getElementById('lookDone').click()});
  await page.waitForFunction(()=>v3==='ready',null,{timeout:60000});
  const r=await page.evaluate(()=>{
   window.requestAnimationFrame=()=>0;mode='play';fpsDone=true;gameMin=11*60;const out={};
   const hold=(sec,k,fn)=>{for(const q in keys)keys[q]=false;for(const q of k||[])keys[q]=true;for(let i=0,n=Math.round(sec*60);i<n;i++){update(1/60);life3D(player,true);cameraLife(1/60,player);if(fn)fn()}};
   const put=(x,y,a)=>{Swim.leave();player.x=POOL.x+x;player.y=POOL.y+y;player.a=cam3.yaw=a;player.vx=player.vy=player.vz=0;player.z=surfaceHeightAt(player.x,player.y)};
   const afloat=(x,y,a,o)=>{put(x,y,a);Swim.enter();Object.assign(player.sw,{m:'swim',y:Swim.upright(),vy:0,t:1,mt:1},o||{})};
   const pos=n=>{const v=new T.Vector3();pRig.userData.B[n].getWorldPosition(v);return v};
   const px=(x,y)=>{const g=R3.getContext(),b=new Uint8Array(4);g.readPixels(x*g.drawingBufferWidth|0,y*g.drawingBufferHeight|0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);return[...b]};
   // the ground is open where the pool is, and there's a floor under the water
   const ray=new T.Raycaster(new T.Vector3(POOL.x2-60,200,POOL.cy),new T.Vector3(0,-1,0));ray.camera=cam;const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.visible&&h.object.type==='Mesh').map(h=>h.point.y);
   out.hits=[Math.max(...hits),hits.some(y=>Math.abs(y-(POOL.water-POOL.deep))<1),hits.filter(y=>Math.abs(y)<.5).length];
   put(518,42,Math.PI);hold(.2);render3D();out.dry=playerLook().bag;out.vertsDry=pRig.userData.mesh.geometry.attributes.position.count;
   // crawl: both hands take turns over and under the water, the body lies at the surface
   save.stroke='crawl';afloat(90,125,0,{prone:1,v:26,stroke:'crawl'});hold(2,['w']);const hr=[],hl=[],hip=[];hold(3.4,['w'],()=>{pRig.updateMatrixWorld(true);hr.push(pos('haR').y-POOL.water);hl.push(pos('haL').y-POOL.water);hip.push(pos('hips').y-POOL.water)});
   out.crawl={up:[Math.max(...hr),Math.max(...hl)],down:[Math.min(...hr),Math.min(...hl)],both:hr.filter((y,i)=>y>.5&&hl[i]>.5).length,hip:[Math.min(...hip),Math.max(...hip)]};
   out.jump=Math.max(...hr.map((y,i)=>i?Math.abs(y-hr[i-1]):0));
   render3D();out.water={vis:waterM.visible&&poolG.visible,moved:[...waterM.geometry.attributes.aH.array].some(v=>Math.abs(v)>.05),copied:waterM.userData.scene.image.width===R3.getContext().drawingBufferWidth};
   // the skin of the swimmer: real numbers, weights that add up
   {const g=pRig.userData.mesh.geometry.attributes;let bad=0;for(let i=0;i<g.position.count;i++){const s=g.skinWeight.getX(i)+g.skinWeight.getY(i)+g.skinWeight.getZ(i)+g.skinWeight.getW(i),n=Math.hypot(g.normal.getX(i),g.normal.getY(i),g.normal.getZ(i));if(!(Math.abs(s-1)<1e-3)||!(Math.abs(n-1)<.02)||!Number.isFinite(g.position.getX(i)))bad++}out.skin=[bad,g.position.count,pRig.userData.solePoints.length]}
   // under the water the camera comes down too and stays inside the tiles
   tryJump();let camBad=0,low=0;hold(3,['w'],()=>{const c=cam.position;if(c.y<POOL.water-3){low++;if(c.x<POOL.x||c.x>POOL.x2||c.z<POOL.y||c.z>POOL.y2||c.y<poolFloorAt(c.x,c.z)+2)camBad++}});render3D();out.cam=[low,camBad];out.blue=px(.5,.9);
   // holding the wall, then climbing out
   afloat(400,12,-Math.PI/2);hold(2.2);pRig.updateMatrixWorld(true);out.edge=['haR','haL'].map(n=>{const v=pos(n);return[v.y-POOL.top,v.z-POOL.y]});useE();hold(2.4);out.out=!player.sw&&player.y<POOL.y;
   // standing in the shallow end
   put(110,60,0);Swim.enter();hold(3);pRig.updateMatrixWorld(true);out.stand=player.sw&&player.sw.m;out.sole=rigSoleHeight(pRig)-poolFloorAt(player.x,player.y);out.head=pos('head').y-POOL.water;
   // both bodies, every build, in swimwear
   out.looks=[];for(const L of[{sex:'f',build:'slim',h:.94,hair:'braids'},{sex:'f',build:'heavy',h:1,hair:'afro'},{sex:'m',build:'heavy',h:1.06,hair:'fade'},{sex:'m',build:'athletic',h:1,hair:'bald'}]){Object.assign(save.look,L);player._dims=null;afloat(300,125,0,{prone:1});wearSwim();hold(.4,['w']);render3D();const b=new T.Box3().setFromBufferAttribute(pRig.userData.mesh.geometry.attributes.position),s=b.getSize(new T.Vector3());out.looks.push([L.sex+L.build,s.y,s.x,s.z])}
   for(const v of['fp','top','tp']){view=v;hold(.1,['w']);render3D()}setGfx('low');hold(.1,['w']);render3D();setGfx('high');gameMin=21*60;render3D();out.night=px(.5,.35);
   put(700,300,0);hold(.6);out.suit=!!player.swimwear;render3D();out.hood=pRig.visible;return out});
  assert.ok(r.hits[0]<5&&r.hits[1],'tiles at the bottom of the deep end');assert.equal(r.hits[2],0,'no ground lying across the pool');
  assert.ok(r.crawl.up[0]>1.5&&r.crawl.up[1]>1.5,'each hand comes over the water '+r.crawl.up);assert.ok(r.crawl.down[0]<-7&&r.crawl.down[1]<-7,'each hand pulls deep '+r.crawl.down);
  assert.equal(r.crawl.both,0,'one arm in the water at all times');assert.ok(r.crawl.hip[0]>-6&&r.crawl.hip[1]<1.5,'hips at the surface '+r.crawl.hip);assert.ok(r.jump<2.6,'hands never jump '+r.jump);
  assert.deepEqual(r.water,{vis:true,moved:true,copied:true});assert.equal(r.skin[0],0,'the swimmer has sound skin');assert.ok(r.skin[2]>=4,'soles to stand on');
  assert.ok(r.cam[0]>60,'the camera goes under with you');assert.equal(r.cam[1],0,'and stays inside the pool');assert.ok(r.blue[2]>r.blue[0]+30,'it is blue down there '+r.blue);
  for(const e of r.edge)assert.ok(Math.abs(e[0])<5&&Math.abs(e[1])<5,'hands on the edge '+e);assert.ok(r.out,'climbed out onto the deck');
  assert.equal(r.stand,'wade');assert.ok(Math.abs(r.sole)<1.5,'feet on the tiles '+r.sole);assert.ok(r.head>1,'head out of the water '+r.head);
  for(const[n,h,,w]of r.looks)assert.ok(h>28&&h<38&&w<22,n+' has a human size '+h+' '+w);
  assert.ok(r.night[2]+r.night[1]>90,'the pool lamps are lit at night '+r.night);assert.equal(r.suit,false,'back in your clothes');
  assert.deepEqual(errors,[]);console.log('swimming 3d: all checks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
