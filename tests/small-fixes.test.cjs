// Regression tests for six small fixes: START by touch, the bag label over the mission box,
// starting over, fainting twice, Enter pressing the last clicked button, and the automatic
// graphics check counting paused time.
// Needs Playwright with Chromium: node tests/small-fixes.test.cjs
const path=require('node:path'),assert=require('node:assert/strict');
const {loadGame,root}=require('./lib/game-vm.cjs');

const ok=name=>console.log('PASS',name);

/* fainting */
for(const hun of[0,50]){
 const g=loadGame();
 g.run(`save.money=200;st.hp=0;st.hun=${hun};var t0=gameMin;studentChecks();studentChecks()`);
 g.flush();
 assert.equal(g.run('save.money'),160,'one bill (hunger '+hun+')');
 assert.equal(g.run('gameMin-t0'),180,'three hours pass, not six');
 assert.equal(g.run('st.hp'),60);
 assert.equal(g.banners.filter(b=>b.h==='You fainted').length,1);
 g.run('st.hp=0;studentChecks()');g.flush();
 assert.equal(g.run('save.money'),120,'you can faint again later');
}
ok('one faint is one bill and three hours');

/* automatic graphics */
{
 const start=stored=>{const g=loadGame();g.run(`fpsDone=${!!stored};gfx='high';var now=0;function play(s,fps){for(let i=0;i<s*fps;i++){now+=1000/fps;fpsCheck(now)}}`);return g};
 let g=start();g.run(`play(2,60);mode='pause';play(6,60);mode='play';play(1,60);now+=6000;play(8,60)`);
 assert.equal(g.run('gfx'),'high','pauses and stalls do not count as slow frames');
 assert.equal(g.run('fpsDone'),true,'the check finishes');
 g=start();g.run('play(1.5,8);play(8,60)');assert.equal(g.run('gfx'),'high','a stuttering start-up does not count');
 g=start();g.run('play(10,15)');assert.equal(g.run('gfx'),'low','a slow device still goes to Low');
 g=start();g.run('play(8,25)');assert.equal(g.run('gfx'),'medium','a little slow goes one step down');assert.equal(g.run('fpsDone'),false,'and is timed again');
 g.run('play(8,25)');assert.equal(g.run('gfx'),'low','still slow goes to Low');
 g=start();g.run("gfx='medium';play(8,30)");assert.equal(g.run('gfx'),'medium','30 a second (an iPhone saving battery) is fine');
 g=start('high');g.run('play(10,15)');assert.equal(g.run('gfx'),'high','a graphics choice is respected');
}
ok('automatic graphics only times real play');

const {chromium}=require('playwright');
const url='file://'+path.join(root,'index.html');
const hit=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;

(async()=>{
 const browser=await chromium.launch();
 const errors=[];
 // opens the game past the title; the 3D draw is switched off, since only the page is tested
 const open=async(opts,save={money:77,done:[],lookSet:1})=>{
  const ctx=await browser.newContext(opts),page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  if(save){await page.evaluate(s=>localStorage.setItem('legonlife1',JSON.stringify(s)),save);await page.reload()}
  await page.waitForFunction(()=>window.__game&&window.__game.st);
  await page.evaluate(()=>{render3D=()=>{}});
  return page};
 const play=page=>page.evaluate(()=>{startPlay('tp');upright=true;checkTurn()});
 const mode=page=>page.evaluate(()=>mode);
 try{
  /* START by touch, and the food card */
  for(const [width,height] of[[844,390],[667,375],[932,430],[390,844]]){
   const page=await open({viewport:{width,height},hasTouch:true,isMobile:true}),at=width+'x'+height;
   await play(page);
   await page.evaluate(()=>{player.x=MIS[0].at.x;player.y=MIS[0].at.y});
   await page.waitForFunction(()=>getComputedStyle(document.getElementById('bAct')).visibility==='visible');
   const b=await page.locator('#bAct').boundingBox();
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(500);
   assert.equal(await mode(page),'misCard',at+': the mission card stays open');
   await page.locator('#goB').tap();
   await page.waitForFunction(()=>document.getElementById('objX').textContent==='Get to JQB');
   assert.ok(!hit(await page.locator('#holdP').boundingBox(),await page.locator('#obj').boundingBox()),at+': bag label clear of the mission box');
   assert.ok(!hit(await page.locator('#holdP').boundingBox(),await page.locator('#stats').boundingBox()),at+': bag label clear of the stats');
   await page.locator('#holdP').tap();assert.equal(await mode(page),'actCard',at+': the bag label still opens the bag');
   await page.evaluate(()=>{closeCard();endMis();const s=SPOTS.find(s=>s.kind==='eat'&&s.k==='bush');player.x=s.x;player.y=s.y});
   await page.waitForFunction(()=>document.getElementById('bAct').textContent==='USE');
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(500);
   assert.equal(await mode(page),'actCard');
   assert.equal(await page.evaluate(()=>cardOpts.length>2&&!player.act),true,at+': the food menu waits for a choice');
   await page.context().close();
  }
  ok('one tap on START or USE opens the card and nothing more');

  /* bag label on a computer, then Enter after clicking buttons */
  let page=await open({viewport:{width:1280,height:720}});
  await play(page);
  await page.evaluate(()=>{player.x=MIS[0].at.x;player.y=MIS[0].at.y;tryStart();document.getElementById('goB').click()});
  await page.waitForFunction(()=>document.getElementById('objX').textContent==='Get to JQB');
  assert.ok(!hit(await page.locator('#holdP').boundingBox(),await page.locator('#obj').boundingBox()),'bag label clear of the mission box');
  ok('the bag label never covers the mission');
  await page.evaluate(()=>{endMis();player.x=P.jqb.x+300;player.y=P.jqb.y+300;peds.length=0});
  await page.locator('#viewB').click();const v=await page.evaluate(()=>view);
  await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>view),v,'Enter does not change camera again');
  await page.evaluate(()=>{closeCard()});
  await page.locator('#phoneB').click();assert.equal(await mode(page),'phone');
  await page.keyboard.press('q');await page.keyboard.press('Enter');
  assert.notEqual(await mode(page),'phone','Enter does not reopen the phone');
  await page.evaluate(()=>{closeCard();document.getElementById('viewB').focus()});
  await page.keyboard.press('Enter');assert.notEqual(await page.evaluate(()=>view),v,'a button reached by keyboard still works');
  ok('Enter does not press the last clicked button again');

  /* starting over */
  await page.evaluate(()=>{mode='play';save.money=88;st.lvl=300;openPause();backToTitle()});
  const money=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('legonlife1')||'{}').money);
  await page.locator('#resetB').click();
  assert.match(await page.locator('#resetP').textContent(),/Level 300 · Day 1 · GH₵88\.00/);
  assert.equal(await money(),88,'one click deletes nothing');
  await page.keyboard.press('Escape');assert.ok(!await page.locator('#resetOv').isVisible());
  await page.locator('#resetB').click();await page.keyboard.press('Enter');
  assert.ok(!await page.locator('#resetOv').isVisible(),'Enter keeps the student');
  assert.equal(await mode(page),'title');assert.equal(await money(),88);
  const reload=async id=>{await Promise.all([page.waitForEvent('load'),page.locator(id).click()]);await page.waitForFunction(()=>window.__game&&window.__game.st)};
  await page.locator('#resetB').click();await reload('#resetYes');
  assert.equal(await page.evaluate(()=>save.money),125.5,'a new student');
  await reload('#undoB');
  assert.deepEqual(await page.evaluate(()=>[save.money,st.lvl]),[88,300],'the last student is back');
  assert.ok(!await page.locator('#undoB').isVisible(),'and an unplayed student is not kept');
  ok('starting over asks first and can be undone');
  assert.deepEqual(errors,[],'no page errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
