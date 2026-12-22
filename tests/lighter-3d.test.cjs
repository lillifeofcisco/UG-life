// The 3D view stays light enough for phones: only what's near and in front of you is drawn, nothing is lost
// when the big shapes are cut into squares, and the three graphics settings switch cleanly.
// Needs Playwright with Chromium: node tests/lighter-3d.test.cjs [game folder]
const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));

(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await(await browser.newContext({viewport:{width:320,height:160},hasTouch:true,isMobile:true})).newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/INVALID|shader error/i.test(m.text()))errors.push(m.text().slice(0,300))});
 try{
  await page.route(/^https?:/,r=>r.abort());
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await page.goto('file://'+path.join(game,'index.html'));
  const r=await page.evaluate(()=>{
   const out={start:gfx,label:$('gfxB').textContent};startPlay('tp');if($('lookOv').classList.contains('show'))$('lookDone').click();fpsDone=true;gameMin=600;
   R3.info.autoReset=false;const draw=()=>{R3.shadowMap.needsUpdate=true;shadowTurn=1;R3.info.reset();render3D();return{calls:R3.info.render.calls,tris:R3.info.render.triangles}};
   const spots=['balme','jqb','commonwealth','ugbs'].map(k=>[BK[k].x+BK[k].w/2,BK[k].y+BK[k].h+60]);
   const worst=()=>spots.map(s=>{setDown(...s);update(1/60);render3D();return draw()}).reduce((a,b)=>({calls:Math.max(a.calls,b.calls),tris:Math.max(a.tris,b.tris)}));
   out.medium=worst();
   // people inside rooms are not drawn while you're outside
   out.indoor=[...inMesh.values()].filter(m=>m.visible!==false).length;out.indoorAll=inMesh.size;
   // every crown of every broad tree is still in some square
   const crowns=CHUNKS.filter(c=>c.far);out.crowns=crowns.reduce((n,c)=>n+c.m.count,0);out.want=trees.filter(t=>!t.palm&&!t.own).length*3;
   out.outside=crowns.filter(c=>{const M=c.m.instanceMatrix.array;for(let i=0;i<c.m.count;i++)if(Math.hypot(M[i*16+12]-c.x,M[i*16+13]-c.y,M[i*16+14]-c.z)>c.r)return true}).length;
   // near trees are the full shape, far ones the simple one, and squares come back when you return
   const at=(x,z)=>{sceneryLod(x,z);return crowns.map(c=>c.m.visible?(c.m.geometry===c.near?'near':'far'):'off')};
   const t=crowns[0],a=at(t.x,t.z);out.here=a[0];out.kinds=[...new Set(a)].sort();out.away=at(t.x+20000,t.z)[0];out.back=at(t.x,t.z)[0];
   // each setting in turn
   out.turns=[];for(let i=0;i<3;i++){$('gfxB').click();const q=worst();out.turns.push([gfx,$('gfxB').textContent,R3.shadowMap.enabled,sunL.castShadow,bushes.visible,q.tris])}
   return out});
  assert.equal(r.start,'medium','a phone starts on Medium');assert.equal(r.label,'Graphics: Medium');
  assert.ok(r.medium.tris<900000,'triangles on Medium: '+r.medium.tris);assert.ok(r.medium.calls<700,'draw calls on Medium: '+r.medium.calls);
  assert.ok(r.indoorAll>0);assert.equal(r.indoor,0,'people inside rooms are hidden from outside');
  assert.equal(r.crowns,r.want,'no tree is lost');assert.equal(r.outside,0,'each square knows how far its trees reach');
  assert.equal(r.here,'near');assert.deepEqual(r.kinds,['far','near','off']);assert.equal(r.away,'off');assert.equal(r.back,'near');
  assert.deepEqual(r.turns.map(t=>t.slice(0,5)),[['low','Graphics: Low',false,false,false],['high','Graphics: High',true,true,true],['medium','Graphics: Medium',true,true,true]]);
  assert.ok(r.turns[0][5]<450000,'triangles on Low: '+r.turns[0][5]);
  assert.deepEqual(errors,[]);
  console.log('ok lighter 3D: Medium '+JSON.stringify(r.medium)+', triangles Low '+r.turns[0][5]+', High '+r.turns[1][5]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
