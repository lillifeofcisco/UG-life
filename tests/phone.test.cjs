// The phone (js/phone.js): opening and closing, unread chats, MoMo and Mum, Campus Ride
// fares and trips, Legon Feed posts and likes, calls, pre-orders and jobs.
// Run from the repo: node tests/phone.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

test('every app screen renders without errors or "undefined"',()=>{
 const g=loadGame();
 g.run('msg("Esi","Hi",true);st.grades.push({c:"STAT 211",g:"A",s:85,l:200});st.debt={amt:20,due:gameMin+600};st.feed.push({id:"me1",th:"x",k:"mall",m:gameMin,base:30})');
 for(const app of ['chats','momo','map','courses','ride','camera','feed','contacts','jobs']){
  const html=g.run('phApp="'+app+'";phSub=null;appView()');
  assert.equal(typeof html,'string',app);
  assert.doesNotMatch(html,/undefined|NaN/,app);
 }
 const home=g.run('phApp=null;homeView()');
 assert.match(home,/Next lecture|No lectures/);
 assert.doesNotMatch(home,/undefined|NaN/);
 assert.doesNotMatch(g.run('vThread("Esi")'),/undefined|NaN/);
});

test('the phone opens only from play, and closing returns to play',()=>{
 const g=loadGame();
 g.run('mode="pause";openPhone()');
 assert.equal(g.run('mode'),'pause');
 g.run('mode="play";openPhone("momo")');
 assert.equal(g.run('mode'),'phone');
 assert.equal(g.run('phApp'),'momo');
 g.run('phBack()');
 assert.equal(g.run('phApp'),null,'back from an app goes home');
 g.run('phBack()');
 assert.equal(g.run('mode'),'play','back from home closes the phone');
});

test('a dead or charging phone will not open',()=>{
 const g=loadGame();
 g.run('st.bat=0;openPhone()');
 assert.equal(g.run('mode'),'play');
 assert.match(g.lastToast(),/dead/);
 g.run('st.bat=50;chg={x:0,y:0,ins:null};openPhone()');
 assert.equal(g.run('mode'),'play');
 assert.match(g.lastToast(),/on charge/);
});

test('reading a thread marks only that sender as read',()=>{
 const g=loadGame();
 g.run('msg("Esi","one",true);msg("Esi","two",true);msg("Kojo","yo",true)');
 assert.equal(g.run('unread()'),3);
 g.run('vThread("Esi")');
 assert.equal(g.run('unread()'),1);
 assert.equal(g.saved().st.chat.filter(c=>c.r).length,2,'read state is saved');
});

test('chat history is capped at 80 messages',()=>{
 const g=loadGame();
 for(let i=0;i<90;i++)g.run('msg("Kojo","m'+i+'",true)');
 assert.equal(g.run('st.chat.length'),80);
 assert.equal(g.run('st.chat[0].t'),'m10');
});

test('Mum sends money once a week, more for a better GPA',()=>{
 const g=loadGame();
 const cases=[[3.6,80],[3.2,50],[2.0,30]];
 for(const [gp,amt] of cases){
  g.run('st.gpaSum='+gp+'*20;st.gpaN=20;st.flags.mumWk=undefined');
  const m=g.run('save.money');
  g.run('askMum()');
  assert.equal(g.run('save.money'),m+amt,'GPA '+gp);
 }
 const m=g.run('save.money');
 g.run('askMum()');
 assert.equal(g.run('save.money'),m,'second ask in the same week is refused');
 g.run('gameMin+=7*1440;askMum()');
 assert.ok(g.run('save.money')>m,'a new week allows another ask');
});

test('ride fares grow with distance and okadas are cheaper than taxis',()=>{
 const g=loadGame();
 const near=g.run('nearPlace(player)'),far='gate';
 const o=g.run('fare("'+far+'","okada")'),t=g.run('fare("'+far+'","taxi")');
 assert.ok(o.f<t.f);
 assert.ok(g.run('fare("'+near+'","okada").f')<o.f);
 assert.equal(o.f*2%1,0,'fares are whole or half cedis');
});

test('booking a ride pays, moves you there and passes time',()=>{
 const g=loadGame();
 const f=g.run('fare("gate","taxi")');
 const m=g.run('save.money'),t=g.run('gameMin');
 g.run('openPhone("ride");book("taxi","gate")');g.flush();
 assert.equal(g.run('save.money'),Math.round((m-f.f)*100)/100);
 assert.equal(g.run('gameMin'),t+f.m);
 assert.ok(g.run('dist(player,placePos("gate"))<40'));
 assert.equal(g.run('mode'),'play');
});

test('a ride you cannot afford goes nowhere',()=>{
 const g=loadGame();
 const pos=g.run('({x:player.x,y:player.y})');
 g.run('save.money=1;book("okada","gate")');g.flush();
 assert.equal(g.run('save.money'),1);
 assert.deepEqual(g.run('({x:player.x,y:player.y})'),pos);
});

test('Campus Ride is off during a mission or in a vehicle',()=>{
 const g=loadGame();
 g.run('mis={m:MIS[0],i:0,t:100,veh:null,pax:0}');
 assert.match(g.run('vRide()'),/off while you are on a mission/);
 g.run('mis=null;player.veh=veh.find(v=>!v.npc)');
 assert.match(g.run('vRide()'),/already in a vehicle/);
});

test('waypoints are set from the map and cleared on arrival',()=>{
 const g=loadGame();
 g.run('setWp("balme")');
 assert.equal(g.run('st.wp.n'),g.run('shortName("balme")'));
 g.run('player.x=st.wp.x;player.y=st.wp.y;studentUpdate(.01)');
 assert.equal(g.run('st.wp'),null);
 assert.match(g.lastToast(),/arrived/);
});

test('posting a photo raises reputation, with a two-hour cooldown',()=>{
 const g=loadGame({seed:3});
 g.run('st.rep=50;photo={url:"u",th:"t",k:"balme",m:gameMin};postPhoto()');
 assert.equal(g.run('st.rep'),53,'landmark photo gives +3');
 assert.equal(g.run('st.feed.length'),1);
 g.run('photo={url:"u",th:"t",k:null,m:gameMin};postPhoto()');
 assert.equal(g.run('st.rep'),53,'no reputation inside the cooldown');
 g.run('gameMin+=121;photo={url:"u",th:"t",k:null,m:gameMin};postPhoto()');
 assert.equal(g.run('st.rep'),54.5,'plain photo gives +1.5 after the cooldown');
 for(let i=0;i<4;i++)g.run('photo={url:"u",th:"t",k:null,m:gameMin};postPhoto()');
 assert.equal(g.run('st.feed.length'),4,'only the last four of your posts are kept');
});

test('likes toggle and the feed only shows posts from the past',()=>{
 const g=loadGame();
 g.run('gameMin=3*1440+20*60'); // Friday evening
 const ps=g.run('feedPosts()');
 assert.ok(ps.length>0);
 assert.ok(ps.every(p=>p.m<=g.run('gameMin')));
 assert.ok(ps.some(p=>/Night Market jam/.test(p.t)),'Friday jam post appears');
 const id=ps[0].id,before=g.run('likesOf(feedPosts()[0])');
 g.run('like("'+id+'")');
 assert.equal(g.run('likesOf(feedPosts()[0])'),before+1);
 g.run('like("'+id+'")');
 assert.equal(g.run('likesOf(feedPosts()[0])'),before);
});

test('a friend who is upset declines your call and it costs friendship',()=>{
 const g=loadGame();
 g.run('st.rel.kojo=10;callContact("kojo")');
 assert.equal(g.run('st.rel.kojo'),9);
 assert.match(g.lastToast(),/declined/);
});

test('gisting with a friend raises friendship once a day',()=>{
 const g=loadGame();
 g.run('st.rel.esi=50;callContact("esi")');
 assert.equal(g.run('mode'),'actCard');
 const opts=g.run('cardOpts.map(o=>o.t)');
 const i=opts.indexOf('Just gist');
 assert.ok(i>=0,opts.join(','));
 g.run('pickOpt('+i+')');
 assert.equal(g.run('st.rel.esi'),53);
 g.run('callContact("esi");pickOpt('+i+')');
 assert.equal(g.run('st.rel.esi'),53,'no extra friendship the same day');
});

test('pre-ordering waakye pays once and adds a pickup at the Night Market',()=>{
 const g=loadGame();
 const m=g.run('save.money');
 g.run('preorder();preorder()');
 assert.equal(g.run('save.money'),m-13.5);
 const s=g.run('allSpots().find(s=>s.k==="pickup")');
 assert.ok(s,'pickup spot is listed');
 g.run('st.hun=20;allSpots().find(s=>s.k==="pickup").use()');
 assert.ok(Math.abs(g.run('st.hun')-65)<1,'+45 hunger, less five minutes of decay');
 assert.equal(g.run('allSpots().find(s=>s.k==="pickup")'),undefined,'collected orders disappear');
});

test('jobs check their requirements, then pay once per day',()=>{
 const g=loadGame();
 g.run('st.gpaSum=2*20;st.gpaN=20;takeJob("tutor")');
 assert.equal(g.run('st.job'),null);
 assert.match(g.lastToast(),/GPA/);
 g.run('st.en=80;takeJob("typing")');
 assert.equal(g.run('st.job.k'),'typing');
 assert.equal(g.run('st.wp.n'),g.run('shortName("ugcs")'));
 g.run('takeJob("tutor")');
 assert.match(g.lastToast(),/current job|GPA/);
 const spot=g.run('allSpots().find(s=>s.kind==="job")');
 assert.ok(spot);
 const m=g.run('save.money');
 g.run('allSpots().find(s=>s.kind==="job").use();pickOpt(0)');g.flush();
 assert.equal(g.run('save.money'),m+20);
 assert.equal(g.run('st.job'),null);
 g.run('takeJob("typing")');
 assert.match(g.lastToast(),/today/,'the same job cannot be done twice a day');
});

test('the delivery job runs as a timed mission and pays on delivery',()=>{
 const g=loadGame({seed:5});
 g.run('takeJob("deliver")');
 assert.equal(g.run('mis.m.id'),'deliver');
 const m=g.run('save.money');
 for(let i=0;i<2;i++){g.run('{const t=curStep().to;player.x=t.x;player.y=t.y};misUpdate(.1)')}
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('save.money'),m+25);
 assert.ok(!g.run('done.has("deliver")'),'jobs are not story missions');
});

test('the brand ambassador job finishes when you post from the mall',()=>{
 const g=loadGame();
 g.run('st.rep=70;takeJob("amb")');
 const m=g.run('save.money');
 g.run('photo={url:"u",th:"t",k:"mall",m:gameMin};postPhoto()');
 assert.equal(g.run('save.money'),m+40);
 assert.equal(g.run('st.job'),null);
});
