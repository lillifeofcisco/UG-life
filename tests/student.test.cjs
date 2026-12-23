// Student life state (js/student.js): save defaults, stat clamping, time passing,
// abilities, lectures, exams and levels, money and saving.
// Run from the repo: node tests/student.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

test('a new game starts with ST0 defaults and the starting money',()=>{
 const g=loadGame();
 assert.equal(g.run('save.money'),125.5);
 assert.equal(g.run('st.hp'),95);
 assert.equal(g.run('st.lvl'),200);
 assert.equal(g.run('gameMin'),7*60+40);
 assert.equal(g.run('wday()'),2,'day 0 is a Tuesday');
});

test('an old save keeps its progress and gains missing fields without sharing ST0 objects',()=>{
 const g=loadGame({save:{money:42,done:['lecture'],st:{hp:50,lvl:300,min:3000,log:[{t:'x',d:1,m:1}]}}});
 assert.equal(g.run('save.money'),42,'money is not reset to the new-game amount');
 assert.equal(g.run('st.hp'),50);
 assert.equal(g.run('st.lvl'),300);
 assert.equal(g.run('gameMin'),3000,'clock resumes from the save');
 assert.equal(g.run('st.log.length'),1);
 assert.equal(g.run('typeof st.flags'),'object','missing objects are filled in');
 g.run('st.flags.test=1;st.att.x="y"');
 assert.equal(g.run('ST0.flags.test'),undefined,'defaults are copied, not shared');
 assert.equal(g.run('ST0.att.x'),undefined);
 assert.ok(g.run('done.has("lecture")'));
});

test('a corrupt save falls back to a fresh game',()=>{
 for(const bad of ['{not json',JSON.stringify({money:'lots'}),JSON.stringify({money:5,done:'x'})]){
  const g=loadGame({rawSave:bad});
  assert.equal(g.run('save.money'),125.5,bad);
  assert.equal(g.run('done.size'),0);
 }
});

test('addSt clamps the six bars to 0..100 but not other numbers',()=>{
 const g=loadGame();
 g.run('addSt({hp:500,hun:-500,en:12,lvl:5})');
 assert.equal(g.run('st.hp'),100);
 assert.equal(g.run('st.hun'),0);
 assert.equal(g.run('st.en'),54);
 assert.equal(g.run('st.lvl'),205,'lvl is not a bar, so it is not clamped');
});

test('reputation names follow the thresholds in the notes',()=>{
 const g=loadGame();
 const names=[0,20,40,60,80,95].map(r=>g.run('repName('+r+')'));
 assert.deepEqual(names,['Unknown','Known','Liked','Respected','Popular','Campus legend']);
});

test('passTime moves the clock, drains hunger and energy, and saves',()=>{
 const g=loadGame();
 const before=g.run('({hun:st.hun,en:st.en,min:gameMin})');
 g.run('passTime(120)');
 assert.equal(g.run('gameMin'),before.min+120);
 assert.equal(g.run('st.min'),before.min+120);
 assert.ok(Math.abs(g.run('st.hun')-(before.hun-1.2))<1e-9,'0.6 hunger an hour awake');
 assert.ok(Math.abs(g.run('st.en')-(before.en-.5))<1e-9,'0.25 energy an hour awake');
 assert.equal(g.saved().st.min,before.min+120);
});

// The game clock moves half a minute for every real second, so an hour of play is 30 game hours.
// Plays an hour in real time; the player runs for the given share of it.
function playHour(g,running){g.run('for(let i=0;i<36000;i++){gameMin+=.05;player.ran='+(running?'i%10<'+running*10:'false')+';studentUpdate(.1)}')}

test('a new player can play for an hour without eating or sleeping',()=>{
 const g=loadGame();
 playHour(g,.5);
 assert.ok(g.run('st.hun')>20,'no hunger warning, at '+g.run('st.hun'));
 assert.ok(g.run('st.en')>20,'no tired warning, at '+g.run('st.en'));
 assert.ok(!g.toasts.some(t=>/hungry|tired/.test(t)),'never told to eat or sleep');
});

test('running all hour still leaves enough energy to run',()=>{
 const g=loadGame();
 playHour(g,1);
 assert.ok(g.run('canRun()'),'energy '+g.run('st.en'));
});

test('hunger and energy still run down, faster when running',()=>{
 const walk=loadGame({save:{money:50,done:[],st:{hun:100,en:100}}}),runner=loadGame({save:{money:50,done:[],st:{hun:100,en:100}}});
 playHour(walk,0);playHour(runner,1);
 assert.ok(walk.run('st.hun')<70&&walk.run('st.en')<90,'an hour is felt');
 assert.ok(runner.run('st.en')<walk.run('st.en')-5,'running costs more energy');
});

test('sleeping drains hunger more slowly and keeps energy',()=>{
 const g=loadGame();
 const hun=g.run('st.hun'),en=g.run('st.en');
 g.run('passTime(60,true)');
 assert.ok(Math.abs(g.run('st.hun')-(hun-.3))<1e-9);
 assert.equal(g.run('st.en'),en);
});

test('starving or exhaustion costs health over time',()=>{
 const g=loadGame();
 g.run('st.hun=0;st.en=50;st.hp=80;decayH(1,false)');
 assert.equal(g.run('st.hp'),70);
});

test('abilities respond to low stats',()=>{
 const g=loadGame();
 g.run('st.en=80;st.hp=90;st.hun=60');
 assert.equal(g.run('walkMul()'),1);
 assert.ok(g.run('canRun()'));
 g.run('st.en=5;st.hp=30;st.hun=10');
 assert.equal(g.run('walkMul()'),.45,'walk speed has a floor');
 assert.ok(!g.run('canRun()'));
 assert.equal(g.run('driveMul()'),.75);
 assert.ok(g.run('studyEff()')<.3);
});

test('cash rounds to pesewas, logs the payment and keeps 40 log entries',()=>{
 const g=loadGame();
 g.run('save.money=10;cash(0.126)');
 assert.equal(g.run('save.money'),10.13);
 for(let i=0;i<45;i++)g.run('cash(1,null,"x'+i+'")');
 assert.equal(g.run('st.log.length'),40);
 assert.equal(g.run('st.log[39].t'),'x44');
 assert.equal(g.saved().money,g.run('save.money'));
});

test('pay refuses when MoMo is short and charges otherwise',()=>{
 const g=loadGame();
 g.run('save.money=5');
 assert.equal(g.run('pay(6,"Too much")'),false);
 assert.equal(g.run('save.money'),5);
 assert.match(g.lastToast(),/Not enough MoMo/);
 assert.equal(g.run('pay(5,"Exact")'),true);
 assert.equal(g.run('save.money'),0);
});

test('lectures follow the timetable and a missed one costs academic performance',()=>{
 const g=loadGame();
 const ls=g.run('lecturesOn(0).map(l=>({code:l.code,at:l.at,key:l.key,miss:l.lec.miss,late:l.lec.late}))');
 assert.equal(ls.length,2,'two lectures on Tuesday');
 assert.equal(ls[0].at,8*60);
 assert.deepEqual(g.run('lecturesOn(4).length'),0,'no lectures on Saturday (day 4)');
 g.run('player.x=-9999;player.y=-9999;st.ac=70');
 g.run('gameMin='+(ls[0].at+ls[0].late)+';studentChecks()');
 assert.equal(g.run('st.att["'+ls[0].key+'"]'),'n');
 assert.equal(g.run('st.ac'),70+ls[0].miss);
 assert.match(g.lastToast(),/You missed/);
 g.run('studentChecks()');
 assert.equal(g.run('st.ac'),70+ls[0].miss,'a missed lecture is only counted once');
});

test('attending a lecture marks it and raises academic performance',()=>{
 const g=loadGame();
 g.run('gameMin=7*60+50;st.ac=50;st.en=80;st.hun=80;st.hp=90');
 const s=g.run('lectureSpot()');
 assert.ok(s&&s.kind==='lecture');
 g.run('attend(lectureSpot().l)');g.flush();
 assert.equal(g.run('st.att["'+s.l.key+'"]'),'y');
 assert.ok(g.run('st.ac')>50);
 assert.ok(g.run('gameMin')>=s.l.at+120-1,'class runs to its end');
});

test('Monday allowance from Mum arrives once',()=>{
 const g=loadGame();
 g.run('gameMin=6*1440+8*60;st.min=gameMin'); // day 6 is a Monday
 assert.equal(g.run('wday()'),1);
 const m=g.run('save.money');
 g.run('studentChecks();studentChecks()');
 assert.equal(g.run('save.money'),m+100);
 assert.equal(g.run('st.chat.filter(c=>c.f==="Mum").length'),1);
});

test('an exam records a grade and four exams move you up a level',()=>{
 const g=loadGame({seed:7});
 g.run('st.ac=95;st.en=90;st.hp=90;st.hun=90;st.tip=5');
 const n0=g.run('st.gpaN');
 for(let i=0;i<4;i++){
  g.run('gameMin=(dayN()+1)*1440+9*60;st.min=gameMin');
  const opt=g.run('examOpt()');
  assert.ok(!opt.dis,'exam is available on a new day at 9 AM');
  g.run('writeExam(nextCourse())');g.flush();
  assert.equal(g.run('st.lastExam'),g.run('dayN()'));
  if(i===0)assert.equal(g.run('st.tip'),0,'the hint is used up');
 }
 assert.equal(g.run('st.gpaN'),n0+4);
 assert.equal(g.run('st.grades.length'),4);
 assert.equal(g.run('st.lvl'),300);
 assert.equal(g.run('st.exLvl'),0);
 assert.deepEqual(new Set(g.run('st.grades.map(x=>x.c)')).size,4,'each course is examined once');
 assert.ok(g.run('st.grades.every(x=>x.l===200)'));
});

test('exams are closed outside 8 AM to 5 PM and twice in one day',()=>{
 const g=loadGame();
 g.run('gameMin=7*60');
 assert.ok(g.run('examOpt().dis'));
 g.run('gameMin=10*60;st.lastExam=dayN()');
 const o=g.run('examOpt()');
 assert.ok(o.dis);
 assert.match(o.why,/already/);
});

test('fainting sends you to hospital, restores health and charges a capped bill',()=>{
 const g=loadGame();
 g.run('save.money=100;st.hp=0;faint()');g.flush();
 assert.equal(g.run('st.hp'),60);
 assert.equal(g.run('save.money'),60);
 assert.ok(g.run('dist(player,P.hospital)<60'));
 assert.ok(g.banners.some(b=>b.h==='You fainted'));
});

test('sleeping in your room restores energy',()=>{
 const g=loadGame();
 g.run('st.en=10;sleep(480)');g.flush();
 assert.ok(g.run('st.en')>=80);
});
