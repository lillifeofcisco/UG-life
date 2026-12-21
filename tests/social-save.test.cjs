// Social hooks and save data: friends you meet at lectures and events, save defaults
// for the bank, phone battery and bag, and campus students you've met being remembered.
// Needs Playwright with Chromium: node tests/social-save.test.cjs [game folder]
const path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const url='file://'+path.join(game,'index.html');
const KEY='legonlife1';

(async()=>{
 const browser=await chromium.launch();
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const load=async save=>{
  await page.goto(url);
  await page.evaluate(([k,s])=>{if(s===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(s))},[KEY,save]);
  await page.reload();await page.waitForFunction(()=>window.__game&&window.__game.st);
 };
 try{
  // 1. An old save without bank/battery/bag/acquaintances still loads, keeps its progress,
  //    and gets clean defaults. Damaged values are reset instead of breaking the game.
  const old={money:77,done:['lecture'],st:{hp:50,hun:40,en:30,ac:70,rep:61,fit:20,gpaSum:60,gpaN:20,lvl:300,exLvl:1,min:3*1440+600,
   log:[],chat:[],att:{},grades:[],rel:{esi:44},hag:{},unl:[],flags:{},bat:'oops',inv:null,tip:NaN}};
  await load(old);
  let r=await page.evaluate(()=>{const s=window.__game.st;return{money:window.__game.save.money,lvl:s.lvl,esi:s.rel.esi,min:s.min,bank:s.bank,bat:s.bat,inv:s.inv,acq:s.acq,acqN:s.acqN,tip:s.tip,cont:document.getElementById('playB').textContent}});
  assert.equal(r.money,77,'old save keeps its money');
  assert.equal(r.lvl,300,'old save keeps its level');
  assert.equal(r.esi,44,'old save keeps friendships');
  assert.equal(r.min,3*1440+600,'old save keeps the clock');
  assert.equal(r.bank,350,'bank gets its default');
  assert.equal(r.bat,82,'a damaged battery value is reset');
  assert.deepEqual(r.inv,[],'a damaged bag is reset to empty');
  assert.deepEqual(r.acq,{},'acquaintances start empty');
  assert.equal(r.acqN,0);
  assert.equal(r.tip,0,'NaN numbers are reset');
  assert.match(r.cont,/Continue/,'title offers Continue for the old save');
  // and the defaults are written back to storage
  const stored=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).st,KEY);
  await page.evaluate(()=>window.__game.passTime(1));
  const stored2=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).st,KEY);
  assert.equal(stored2.bank,350,'bank default is saved');assert.ok(Array.isArray(stored2.inv),'bag is saved');assert.equal(typeof stored2.bat,'number','battery is saved');
  void stored;

  // 2. A brand-new game gets the same defaults.
  await load(null);
  r=await page.evaluate(()=>{const s=window.__game.st;return{bank:s.bank,bat:s.bat,inv:s.inv,money:window.__game.save.money}});
  assert.deepEqual([r.bank,r.bat,r.inv],[350,82,[]],'new game defaults');
  assert.equal(r.money,125.5,'new game starting money is unchanged');

  // 3. Esi is in your Monday 8 AM lecture: attending raises friendship once and she talks to you.
  r=await page.evaluate(()=>{const g=window.__game,d=6;g.setMin(d*1440+8*60+5);g.st.min=d*1440+8*60+5;
   const l=lecturesOn(d)[0],before=g.rel('esi');const line=friendAt('esi',l.v,l.at+30);
   const card=document.getElementById('actH').textContent,after=g.rel('esi');const again=friendAt('esi',l.v,l.at+40);
   const wrong=friendAt('esi','stadium',l.at+30);closeCard();
   return{line,card,before,after,again,wrong,venue:l.v}});
  assert.ok(r.line,'Esi says something at the lecture');
  assert.match(r.card,/Esi/,'a dialogue card opens');
  assert.equal(r.after-r.before,3,'lecture meeting gives +3 friendship');
  assert.equal(r.again,null,'only once a day per place');
  assert.equal(r.wrong,null,'no meeting at a place she is not');

  // 4. The real attend() flow calls friendAt after the time skip and still finds Esi.
  r=await page.evaluate(async()=>{const g=window.__game,d=13;g.setMin(d*1440+13*60);g.st.min=d*1440+13*60;
   const l=lecturesOn(d)[1],before=g.rel('esi');attend(l);await new Promise(r=>setTimeout(r,1200));
   const out={before,after:g.rel('esi'),card:document.getElementById('actH').textContent,att:g.st.att[l.key]};closeCard();return out});
  assert.equal(r.att,'y','lecture attended');
  assert.equal(r.after-r.before,3,'attending with Esi raises friendship');
  assert.match(r.card,/Esi was in class/,'Esi dialogue after the lecture');

  // 5. Friday Night Market jam: Esi and Kojo are both there.
  r=await page.evaluate(()=>{const g=window.__game,d=3;g.setMin(d*1440+20*60+30);g.st.min=d*1440+20*60+30;
   const e={esi:g.rel('esi'),kojo:g.rel('kojo'),abena:g.rel('abena')};
   g.eatCard('market');const opt=g.cardOpts[0].t;g.pickOpt(0);
   const card=document.getElementById('actH').textContent,txt=document.getElementById('actP').textContent;
   const out={opt,card,txt,esi:g.rel('esi')-e.esi,kojo:g.rel('kojo')-e.kojo,abena:g.rel('abena')-e.abena,repeat:meetCheck('market',g.st.min-30).length};closeCard();return out});
  assert.match(r.opt,/Night Market jam/,'the jam option is offered on Friday night');
  assert.match(r.card,/Friends at the Night Market jam/,'meeting card opens after the jam');
  assert.match(r.txt,/Esi:/);assert.match(r.txt,/Kojo:/);
  assert.equal(r.esi,5,'Esi friendship +5 at the jam');
  assert.equal(r.kojo,5,'Kojo friendship +5 at the jam');
  assert.equal(r.abena,0,'Abena (studious) skips the jam');
  assert.equal(r.repeat,0,'no second boost the same night');

  // 6. Saturday match: Kojo is there (party lover), Esi is not.
  r=await page.evaluate(()=>{const g=window.__game,d=4;g.setMin(d*1440+15*60+10);g.st.min=d*1440+15*60+10;
   const k=g.rel('kojo'),e=g.rel('esi');const met=meetCheck('stadium',g.st.min).map(m=>m[0]);closeCard();return{met,kojo:g.rel('kojo')-k,esi:g.rel('esi')-e}});
  assert.deepEqual(r.met,['kojo'],'only Kojo at the match');assert.equal(r.kojo,4);assert.equal(r.esi,0);

  // 7. A random student you talked to keeps their name and memory after reloading.
  r=await page.evaluate(()=>{const g=window.__game,p=g.peds.find(p=>!p.named&&!p.lect&&!p.fixed&&!p.hidden);
   g.player.x=p.x+20;g.player.y=p.y;g.talkTo(p);p.rel=58;g.npcTick(0,true);g.passTime(1);return{name:p.name,trait:p.trait,hash:p.hash,aid:p.aid,acq:g.st.acq[p.aid]}});
  assert.ok(r.aid,'the student gets an acquaintance id');
  assert.equal(r.acq.name,r.name);assert.equal(r.acq.rel,58,'friendship with them is saved');assert.equal(r.acq.mem.met,1);
  await page.reload();await page.waitForFunction(()=>window.__game&&window.__game.st);
  const back=await page.evaluate(aid=>{const p=window.__game.peds.find(p=>p.aid===aid);return p&&{name:p.name,trait:p.trait,hash:p.hash,rel:p.rel,met:p.mem.met,label:(window.__game.player.x=p.x+20,window.__game.player.y=p.y,window.__game.mode)}},r.aid);
  assert.ok(back,'the student is back after reload');
  assert.deepEqual([back.name,back.trait,back.hash,back.rel,back.met],[r.name,r.trait,r.hash,58,1],'same identity and memory');

  // 8. Damaged acquaintance entries are dropped; the list is capped.
  r=await page.evaluate(()=>{const g=window.__game;g.st.acq.bad={nope:1};for(let i=0;i<60;i++){const p=g.peds.filter(p=>!p.named&&!p.lect&&!p.fixed&&!p.aid)[0];if(!p)break;p.mem.met=1;rememberPed(p)}
   return Object.keys(g.st.acq).filter(k=>k!=='bad').length});
  assert.ok(r<=40,'at most 40 acquaintances are kept, got '+r);
  await page.reload();await page.waitForFunction(()=>window.__game&&window.__game.st);
  r=await page.evaluate(()=>({bad:'bad' in window.__game.st.acq,n:window.__game.peds.filter(p=>p.aid).length}));
  assert.equal(r.bad,false,'damaged entry removed');assert.ok(r.n>0&&r.n<=40);

  assert.deepEqual(errors,[],'no page errors');
  console.log('social-save: all checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
