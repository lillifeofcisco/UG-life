// The data hustle (js/hustle.js) and campus security (js/security.js): stock, sales, credit,
// phone orders and upgrades; stars, what guards can see, chasing, hiding and being caught.
// Run from the repo: node tests/hustle.test.cjs   (or npm test)
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

const start=(opts={})=>{const g=loadGame({save:{money:300,done:[]},...opts});g.run('buyData(1)');g.flush();
 // one buyer next to you in the open, and no guard anywhere near
 g.run(`var C=peds.find(p=>!p.named&&!p.lect&&!p.fixed);C.hidden=false;C.home='legon';C.trait='friendly';C.want={gb:2,later:false};C.x=player.x+15;C.y=player.y;for(const p of peds)if(p!==C)p.want=null;for(const q of SEC.list)q.hidden=true`);
 return g};
const opt=(g,re)=>{const i=g.val('cardOpts.map(o=>o.t)').findIndex(t=>re.test(t));assert.ok(i>=0,'no option like '+re+' in '+g.val('cardOpts.map(o=>o.t)'));g.run('pickOpt('+i+')')};
// a guard near you on open ground, looking at you
const guard=(g,d=100)=>g.run(`(()=>{const G=SEC.list[0];for(let i=0;i<400;i++){const a=i*.4,x=player.x+Math.cos(a)*${d},y=player.y+Math.sin(a)*${d};if(free(x,y,9)&&!secBlocked(x,y,player.x,player.y)&&secClear(x,y,player.x,player.y)){G.x=x;G.y=y;break}}G.hidden=false;G.state='idle';G.wait=0;G.a=Math.atan2(player.y-G.y,player.x-G.x);return guardSees(G)})()`);
const open=g=>g.run(`player.x=P.oval.x;player.y=P.oval.y;collide(player,8);if(typeof C!=='undefined'){C.x=player.x+15;C.y=player.y}`);

test('nothing changes until you buy your first data',()=>{
 const g=loadGame();
 assert.equal(g.run('buyers().length'),0);
 g.run('hustleTick(1)');
 assert.equal(g.run('HS().on'),0);
 assert.equal(g.run('buyerNear()'),null);
});

test('buying stock takes money, respects what the SIM holds and starts the hustle',()=>{
 const g=loadGame({save:{money:300,done:[]}});
 g.run('buyData(1)');
 assert.equal(g.run('save.money'),230);
 assert.equal(g.run('HS().gb'),20);
 assert.equal(g.run('HS().on'),1);
 g.run('buyData(0)');
 assert.equal(g.run('HS().gb'),20,'the SIM is full');
 assert.equal(g.run('save.money'),230);
 g.run('buyData(2)');
 assert.equal(g.run('HS().gb'),20,'the big pack needs the Reseller SIM');
 g.run('buyUpgrade("sim");save.money=500;buyData(0)');
 assert.equal(g.run('HS().gb'),25);
 assert.equal(g.saved().st.hs.gb,25,'stock is saved');
});

test('a fair sale pays, uses stock, counts profit and wins loyalty',()=>{
 const g=start();
 const m=g.run('save.money');
 g.run('talkTo(C)');
 assert.equal(g.run('mode'),'actCard');
 opt(g,/^Fair price/);
 assert.equal(g.run('save.money'),m+12);
 assert.equal(g.run('HS().gb'),18);
 assert.equal(g.run('HS().dayP'),5,'2 GB cost GH₵7');
 assert.equal(g.run('loyal("legon")'),3);
 assert.equal(g.run('C.want'),null);
 assert.equal(g.run('SEC.w'),0,'nobody saw it');
});

test('a pushed price is accepted or refused, and closing the card lets them go',()=>{
 let yes=0,no=0;
 for(let s=1;s<=8;s++){const g=start({seed:s*991});const m=g.run('save.money');
  g.run('talkTo(C)');opt(g,/^Push for/);
  if(g.run('mode')==='actCard'){no++;g.run('closeCard()');assert.equal(g.run('C.want'),null);assert.equal(g.run('save.money'),m);assert.equal(g.run('HS().gb'),20)}
  else{yes++;assert.equal(g.run('save.money'),m+16)}}
 assert.ok(yes&&no,'both happen: '+yes+' yes, '+no+' no');
});

test('halls have their own habits',()=>{
 const g=start();
 g.run('gameMin=dayN()*1440+12*60');const noon=g.run('hallMul("commonwealth")');
 g.run('gameMin=dayN()*1440+20*60');
 assert.ok(g.run('hallMul("commonwealth")')>noon);
 g.run('addLoyal("legon",3);addLoyal("akuafo",3)');
 assert.equal(g.run('loyal("akuafo")'),2*g.run('loyal("legon")'));
});

test('credit is paid back later, or not',()=>{
 for(const ok of [1,0]){const g=start();
  g.run('C.want.later=true;talkTo(C)');opt(g,/on credit/);
  assert.equal(g.run('HS().owe.length'),1);assert.equal(g.run('HS().gb'),18);
  const m=g.run('save.money');
  g.run(`HS().owe[0].ok=${ok};gameMin=HS().owe[0].due+1;hsT=0;hustleTick(1)`);
  assert.equal(g.run('HS().owe.length'),0);
  assert.equal(g.run('save.money'),ok?m+14.5:m);}
});

test('phone orders: accept, deliver, or run out of time',()=>{
 const g=start();
 g.run('newOrder()');assert.equal(g.run('orderOpen()'),true);
 assert.match(g.run('phApp="hustle";appView()'),/Accept/);
 g.run('takeOrder()');
 const m=g.run('save.money'),o=g.val('HS().order');
 g.run('player.x=P[HS().order.k].x;player.y=P[HS().order.k].y');
 assert.equal(g.run('nearSpot().kind'),'order');
 g.run('giveOrder()');
 assert.equal(g.run('save.money'),m+o.p);assert.equal(g.run('HS().gb'),20-o.gb);
 g.run('newOrder();takeOrder();gameMin=HS().order.until+1;hsT=0;hustleTick(1)');
 assert.equal(g.run('HS().order'),null);
});

test('the Hustle app draws in every state and damaged data is repaired',()=>{
 const bad=loadGame({save:{money:50,done:[],st:{hs:{gb:'x',owe:4,loyal:null,profit:null}}}});
 assert.equal(bad.run('HS().gb'),0);assert.deepEqual(bad.val('HS().owe'),[]);
 const g=start();g.run('C.want.later=true;talkTo(C)');opt(g,/on credit/);g.run('newOrder()');
 for(const x of [bad,g])assert.doesNotMatch(x.run('phApp="hustle";appView()'),/undefined|NaN/);
});

test('running shoes make you faster',()=>{const g=start();const a=g.run('runMul()');g.run('buyUpgrade("shoes")');assert.ok(Math.abs(g.run('runMul()')-a-.12)<1e-9)});

test('guards see in front of them, not behind, not through buildings, not into rooms',()=>{
 const g=start();open(g);
 assert.equal(guard(g),true);
 g.run('SEC.list[0].a+=Math.PI');assert.equal(g.run('guardSees(SEC.list[0])'),false);
 g.run('SEC.list[0].a-=Math.PI;player.ins={t:"hall",door:{ox:0,oy:0}}');assert.equal(g.run('guardSees(SEC.list[0])'),false);
 g.run('player.ins=null');
 assert.equal(g.run('(()=>{const b=BK.balme;return secBlocked(b.x-20,b.y+b.h/2,b.x+b.w+20,b.y+b.h/2)})()'),true);
});

test('selling in front of a guard gives a star, and students stop buying',()=>{
 const g=start();open(g);guard(g);
 g.run('talkTo(C)');opt(g,/^Fair price/);
 assert.equal(g.run('SEC.w'),1);
 g.run('C.want={gb:2}');assert.equal(g.run('buyers().length'),0);
 g.run('book("okada","jqb")');assert.match(g.lastToast(),/No driver/);
});

test('each star brings one more guard, three at most',()=>{
 const g=start();open(g);
 for(const n of [1,2,3]){g.run('offence(1,"x");securityTick(.1)');assert.equal(g.run('SEC.w'),n);assert.equal(g.run('guardsOut().length'),n)}
 g.run('offence(1,"x")');assert.equal(g.run('SEC.w'),3);
});

test('staying hidden clears every star; being seen starts the countdown again',()=>{
 const g=start();open(g);g.run('offence(2,"x")');
 g.run('player.ins={t:"hall",door:{ox:player.x,oy:player.y}};for(let i=0;i<60;i++)securityTick(.1)');
 assert.equal(g.run('SEC.w'),2);assert.ok(g.run('SEC.hide')<g.run('secHideTime()'));
 g.run('player.ins=null');guard(g);g.run('securityTick(.1)');
 assert.equal(g.run('SEC.hide'),g.run('secHideTime()'));
 g.run('player.ins={t:"hall",door:{ox:player.x,oy:player.y}};for(let i=0;i<200;i++)securityTick(.1)');
 assert.equal(g.run('SEC.w'),0);assert.match(g.lastToast(),/lost security/);
});

test('a guard walks round a building to reach you',()=>{
 const g=start();
 const d=g.run(`(()=>{const b=BK.balme,G=SEC.list[0],find=(x,y)=>{for(let r=0;r<400;r+=16)for(let a=0;a<6.28;a+=.4){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(free(X,Y,9))return{x:X,y:Y}}};
  const a=find(b.x+b.w/2,b.y-60),c=find(b.x+b.w/2,b.y+b.h+60);G.hidden=false;G.x=a.x;G.y=a.y;G.path=null;
  for(let i=0;i<1600&&dist(G,c)>24;i++)guardGo(G,c.x,c.y,126,.05);return dist(G,c)})()`);
 assert.ok(d<=24,'ended '+Math.round(d)+' away');
});

test('caught: pay, run, or go to the post',()=>{
 const caught=()=>{const g=start();open(g);guard(g,18);g.run('offence(1,"You were seen selling data.");SEC.list[0].wait=0;securityTick(.05)');assert.equal(g.run('mode'),'actCard');return g};
 let g=caught(),m=g.run('save.money');opt(g,/^Pay the fine/);
 assert.equal(g.run('save.money'),m-10);assert.equal(g.run('SEC.w'),0);
 g=caught();opt(g,/^Run for it/);assert.equal(g.run('SEC.w'),2);assert.equal(g.run('mode'),'play');
 g=caught();m=g.run('gameMin');g.run('closeCard()');g.flush();
 assert.equal(g.run('gameMin'),m+60);assert.equal(g.run('SEC.w'),0);assert.ok(g.run('dist(player,P.police)')<60);
 g=caught();g.run('save.money=3;SEC.w=3;mode="play";secCaught(SEC.list[0])');g.flush();
 assert.equal(g.run('save.money'),0,'three stars means the post, and the fine never goes below zero');
 assert.ok(g.banners.some(b=>/Caught/.test(b.h)));
});

test('knocking somebody down brings security',()=>{
 const g=start();open(g);
 g.run('var V=veh.find(v=>!v.npc);V.x=player.x;V.y=player.y;V.spd=120;player.veh=V;C.x=V.x+4;C.y=V.y;C.cool=0;C.state="idle";pedUpdate(C,.05)');
 assert.equal(g.run('C.state'),'fallen');assert.equal(g.run('SEC.w'),1);
});
