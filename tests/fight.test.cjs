// Fist fights (js/fight.js) and the security call they cause: punching, blocking, students who
// fight back or run, losing, hitting guards, and guards who come however far away they were.
// Run from the repo: node tests/fight.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

// you and one student facing each other on the open oval, everyone else far away
const start=(trait='sporty',opts={})=>{const g=loadGame({save:{money:300,done:[]},...opts});
 g.run(`player.x=P.oval.x;player.y=P.oval.y;collide(player,8);player.a=0;view='tp';st.hp=95;st.en=80;st.sta=undefined;gameMin=11*60;
  var C=peds.find(p=>!p.named&&!p.lect&&!p.fixed);for(const p of peds)if(p!==C&&!p.guard&&!p.fixed){p.hidden=true}
  C.hidden=false;C.trait='${trait}';C.pose=null;C.state='idle';C.t=99;C.x=player.x+26;C.y=player.y;for(const q of SEC.list)q.hidden=true;
  // the parts of a frame that matter here
  var step=(n,each)=>{for(let i=0;i<n;i++){if(each)each(i);tNow+=.05;for(const p of peds)if(!p.hidden)pedUpdate(p,.05);footUpdate(.05);actTick(.05);fightTick(.05);securityTick(.05);if(mode!=='play')break}}`);
 return g};
const brave=g=>g.run('BRAVE[C.trait]=1');
const noGuards=g=>g.run('offence=(n,w)=>{SEC.why=w};securityTick=()=>{}');

test('a punch hurts, costs stamina and starts a fight with security on the way',()=>{
 const g=start();brave(g);const s=g.run('staminaMax()');
 g.run('punch()');assert.ok(g.run('st.sta')<s);assert.equal(g.run('player.act.k'),'punch');
 g.run('step(4)');
 assert.ok(g.run('C.fhp<FT_HP'));assert.equal(g.run('C.fight'),1);
 assert.equal(g.run('SEC.w'),1);assert.match(g.run('SEC.why'),/fight/);
 assert.equal(g.run('FT.on'),true);assert.equal(g.run('player.fist'),1);
});

test('a punch at nobody hits nobody and brings nobody',()=>{
 const g=start();g.run('C.x+=200;punch();step(6)');
 assert.equal(g.run('SEC.w'),0);assert.equal(g.run('C.fight||0'),0);
});

test('every fight becomes a chase: a guard finds you even if none was near',()=>{
 for(let s=1;s<=6;s++){const g=start('sporty',{seed:s*771});brave(g);
  g.run('SEC.list[0].hidden=false;SEC.list[0].x=P.gate.x;SEC.list[0].y=P.gate.y;punch();step(4)');
  const t=g.run('(()=>{let t=0;while(t<400&&!SEC.seen&&mode==="play"){step(1);t++}return t/20})()');
  assert.ok(g.run('SEC.w')>0&&t<14,'seed '+s+': no guard after '+t+' s, stars '+g.run('SEC.w'));}
});

test('you can win: they go down, get up later and stay away from you',()=>{
 const g=start();brave(g);noGuards(g);
 g.run('step(400,()=>{if(C.state!=="fallen")punch()})');
 assert.match(g.run('SEC.why'),/knocked down/);
 g.run('step(200)');assert.notEqual(g.run('C.state'),'fallen');assert.equal(g.run('C.fight'),0);
 g.run('mode="play";talkTo(C)');assert.match(g.run('C.bub.text'),/away|security|nothing to say/);
});

test('shy students run away instead',()=>{
 const g=start('shy');g.run('BRAVE.shy=0;punch();step(3)');
 assert.equal(g.run('C.state'),'flee');const d=g.run('dist(C,player)');g.run('step(20)');assert.ok(g.run('dist(C,player)')>d+60);
});

test('they hit back, and blocking stops nearly all of it',()=>{
 const lost=block=>{const g=start();brave(g);noGuards(g);g.run(`punch();step(4);held.block=${block};var h0=st.hp;step(160)`);return g.run('h0-st.hp')};
 const open=lost(false),shut=lost(true);
 assert.ok(open>=15,'lost '+open);assert.ok(shut<=2,'lost '+shut+' while blocking');
});

test('losing puts you on the ground for a moment, never in danger',()=>{
 const g=start();brave(g);noGuards(g);g.run('st.hp=20;punch();step(300,()=>{if(player.pose==="fallen")mode="down"})');
 assert.equal(g.run('mode'),'down');g.run('mode="play"');assert.ok(g.run('st.hp')>=5);assert.equal(g.run('busy()'),true);
 g.run('step(90)');assert.equal(g.run('player.pose'),null);assert.ok(g.run('st.hp')>=24,'enough to run');assert.equal(g.run('fighters().length'),0);
});

test('a guard can be knocked down, and that brings more stars',()=>{
 const g=start();g.run('C.hidden=true;var OFF=SEC.list[0];OFF.hidden=false;OFF.x=player.x+30;OFF.y=player.y;OFF.wait=9;punch();step(3)');
 assert.equal(g.run('SEC.w'),1);
 g.run('step(80,()=>{if(OFF.state!=="fallen"){OFF.wait=9;OFF.x=player.x+30;OFF.y=player.y;for(const q of SEC.list)if(q!==OFF)q.wait=9;punch()}})');
 assert.ok(g.run('SEC.w')>=2);
});

test('being caught ends the fight, and so does saying sorry',()=>{
 let g=start();brave(g);g.run('punch();step(4);secCaught(SEC.list[0])');
 assert.equal(g.run('mode'),'actCard');assert.equal(g.run('fighters().length'),0);
 g=start();brave(g);noGuards(g);g.run('punch();step(4);Math.random=()=>0;talkTo(C)');assert.match(g.val('cardOpts[0].t'),/sorry/);g.run('pickOpt(0)');
 assert.equal(g.run('C.fight'),0);
});

test('vendors, people you are helping, vehicles and rooms are left alone',()=>{
 const g=start();
 g.run('C.hold=true;punch();step(4)');assert.equal(g.run('SEC.w'),0);assert.equal(g.run('C.fhp'),undefined);
 g.run('C.hold=false;FT.cd=0;player.veh=veh[0];punch()');assert.equal(g.run('FT.pend'),null);
 g.run('player.veh=null;player.ins={t:"hall",door:{ox:0,oy:0}};punch()');assert.equal(g.run('FT.pend'),null);
});

test('selling unseen gets riskier until somebody reports you',()=>{
 const g=start();g.run('var n=0;while(!SEC.w&&n<60){n++;afterSale()}');
 assert.ok(g.run('n')>1&&g.run('SEC.w')===1,'after '+g.run('n')+' sales');assert.match(g.run('SEC.why'),/reported/);assert.ok(g.run('SEC.call')>0);
});
