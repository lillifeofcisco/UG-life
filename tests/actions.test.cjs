// Actions (js/actions.js): getting in and out of vehicles, the horn, starting and running
// missions (steps, costs, passengers, fares, timeouts, rewards, replays) and the pause menu.
// Run from the repo: node tests/actions.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

// Puts the player (or their vehicle) on the current step's target and ticks the mission.
const reachStep=g=>g.run('{const s=curStep(),t=target();const o=player.veh||player;o.x=t.x;o.y=t.y;if(player.veh){player.x=t.x;player.y=t.y}misUpdate(.05)}');
const startMission=(g,id)=>{
 g.run(`{const m=MIS.find(m=>m.id==="${id}");player.x=m.at.x;player.y=m.at.y}`);
 g.run('tryStart()');
 assert.equal(g.run('mode'),'misCard','mission card opens near its marker');
 g.run(`mode="play";mis={m:MIS.find(m=>m.id==="${id}"),i:0,t:MIS.find(m=>m.id==="${id}").time,veh:null,pax:0};stepBegin()`);
};

test('the five story missions are all reachable and well formed',()=>{
 const g=loadGame();
 const ms=g.val('MIS.map(m=>({id:m.id,steps:m.steps.length,ok:m.steps.every(s=>s.veh||(s.to&&isFinite(s.to.x)&&isFinite(s.to.y))),at:isFinite(m.at.x)&&isFinite(m.at.y),free:free(m.at.x,m.at.y,8)}))');
 assert.deepEqual(ms.map(m=>m.id),['lecture','food','friend','trotro','exam']);
 for(const m of ms){assert.ok(m.ok,m.id+' steps have targets');assert.ok(m.at&&m.free,m.id+' marker is on open ground')}
});

test('the lecture mission pays its reward and is marked done',()=>{
 const g=loadGame();
 const m0=g.run('save.money');
 startMission(g,'lecture');
 reachStep(g);
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('save.money'),m0+20);
 assert.ok(g.run('done.has("lecture")'));
 assert.deepEqual(g.saved().done,['lecture'],'progress is saved');
 assert.ok(g.banners.some(b=>/Done/.test(b.h)));
});

test('a replayed mission pays half',()=>{
 const g=loadGame({save:{money:10,done:['lecture']}});
 startMission(g,'lecture');
 reachStep(g);
 assert.equal(g.run('save.money'),20);
});

test('a step that costs money waits until you can pay',()=>{
 const g=loadGame();
 g.run('save.money=4');
 startMission(g,'food');
 reachStep(g);
 assert.equal(g.run('mis.i'),0,'not enough MoMo, so the step does not advance');
 assert.match(g.lastToast(),/You need/);
 g.run('save.money=40');
 reachStep(g);
 assert.equal(g.run('mis.i'),1);
 assert.equal(g.run('save.money'),30);
 reachStep(g);
 assert.equal(g.run('save.money'),60,'reward paid on delivery');
});

test('a mission that runs out of time fails without a reward',()=>{
 const g=loadGame();
 const m0=g.run('save.money');
 startMission(g,'lecture');
 g.run('player.x=-9000;player.y=-9000;misUpdate(mis.t+1)');
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('save.money'),m0);
 assert.ok(!g.run('done.has("lecture")'));
 assert.ok(g.banners.some(b=>b.h==='Time up!'&&b.fail));
});

test('getting into a vehicle and out again',()=>{
 const g=loadGame();
 g.run('globalThis.__v=veh.find(v=>!v.npc&&v.kind==="car");player.x=__v.x+__v.len/2+10;player.y=__v.y');
 assert.ok(g.run('nearVeh()===__v'));
 g.run('enterExit()');
 assert.ok(g.run('player.veh===__v'));
 assert.equal(g.run('__v.spd'),0);
 g.run('__v.spd=50;enterExit()');
 assert.equal(g.run('player.veh'),null);
 assert.equal(g.run('__v.spd'),0,'the car stops when you get out');
 assert.ok(g.run('dist(player,__v)<__v.len'));
 assert.ok(g.run('free(player.x,player.y,8)'),'you step out onto open ground');
});

test('NPC traffic cannot be boarded',()=>{
 const g=loadGame();
 g.run('globalThis.__v=veh.find(v=>v.npc);player.x=__v.x+5;player.y=__v.y');
 assert.ok(g.run('nearVeh()!==__v'));
});

test('Pick up Esi: needs a vehicle, carries her and drops her at the stadium',()=>{
 const g=loadGame();
 const m0=g.run('save.money');
 startMission(g,'friend');
 assert.equal(g.run('target().veh'),1,'first target is a vehicle');
 g.run('globalThis.__v=veh.find(v=>!v.npc&&v.kind==="car");player.x=__v.x+__v.len/2+10;player.y=__v.y;enterExit();misUpdate(.05)');
 assert.equal(g.run('mis.i'),1);
 assert.ok(g.run('mis.veh===__v'));
 reachStep(g);
 assert.equal(g.run('__v.pax'),1,'Esi is on board');
 // leaving the vehicle points you back to it, and the step will not complete on foot
 g.run('enterExit()');
 assert.match(g.run('objText()'),/Get back on/);
 g.run('{const t=curStep().to;player.x=t.x;player.y=t.y;misUpdate(.05)}');
 assert.equal(g.run('mis.i'),2,'no drop-off on foot');
 g.run('player.x=__v.x;player.y=__v.y;enterExit()'); // stand right by it: another car is parked at Balme
 assert.ok(g.run('player.veh===__v'));
 reachStep(g);
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('__v.pax'),0,'Esi gets off');
 assert.equal(g.run('save.money'),m0+35);
});

test('Trotro mate collects fares at each stop',()=>{
 const g=loadGame({seed:9});
 const m0=g.run('save.money');
 startMission(g,'trotro');
 g.run('globalThis.__v=veh.find(v=>!v.npc&&v.kind==="trotro");player.x=__v.x+__v.len/2+10;player.y=__v.y;enterExit();misUpdate(.05)');
 assert.ok(g.run('mis.veh===__v'));
 for(let i=0;i<4;i++)reachStep(g);
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('save.money'),m0+4*5+40,'four fares plus the reward');
 assert.equal(g.run('__v.pax'),0,'everybody down at the end');
});

test('finishing all five missions sets the all-done flag once',()=>{
 const g=loadGame({save:{money:0,done:['lecture','food','friend','trotro']}});
 g.run('mis={m:MIS.find(m=>m.id==="exam"),i:1,t:100,veh:null,pax:0}');
 reachStep(g);
 assert.equal(g.run('save.allDone'),1);
 g.flush();
 assert.ok(g.banners.some(b=>b.h==='Campus legend!'));
});

test('quitting from the pause menu drops the mission',()=>{
 const g=loadGame();
 startMission(g,'lecture');
 g.run('openPause()');
 assert.equal(g.run('mode'),'pause');
 g.run('if(mis){endMis()}resume()');
 assert.equal(g.run('mis'),null);
 assert.equal(g.run('mode'),'play');
});

test('the horn scatters people ahead of you',()=>{
 const g=loadGame();
 g.run('player.a=0;globalThis.__p={x:player.x+60,y:player.y,state:"walk",cool:0,rel:10};peds.push(__p);honk()');
 assert.equal(g.run('__p.state'),'flee');
 assert.equal(g.run('__p.rel'),8,'honking at people on foot is rude');
});

test('E and F do nothing while the game is paused or an action is running',()=>{
 const g=loadGame();
 g.run('globalThis.__v=veh.find(v=>!v.npc);player.x=__v.x+__v.len/2+10;player.y=__v.y;mode="pause";enterExit()');
 assert.equal(g.run('player.veh'),null);
 g.run('mode="play";doAct("wait",5);enterExit()');
 assert.equal(g.run('player.veh'),null);
});
