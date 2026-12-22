// Campus security, fights and data selling on the real-position map: guards must be able to
// reach you wherever the buildings stand, the police station must have room outside its door,
// and hall orders must be deliverable in time. Run: node tests/security-map.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');

const start=(opts={})=>{const g=loadGame({save:{money:300,done:[]},...opts});
 g.run(`view='tp';st.hp=95;st.en=80;gameMin=11*60;for(const p of peds)if(!p.guard)p.hidden=true;
  var put=k=>{const p=P[k];player.x=p.x+(p.dx||0)*26;player.y=p.y+(p.dy||0)*26;collide(player,8)};
  var step=()=>{tNow+=.05;for(const p of SEC.list)if(!p.hidden)pedUpdate(p,.05);securityTick(.05)}`);
 return g};

test('after a fight a guard reaches you outside every building',()=>{
 const g=start(),bad=[];
 for(const k of g.val('Object.keys(P)')){
  const r=g.val(`(()=>{secClearAll();mode='play';for(const q of SEC.list){q.hidden=true;q.wait=0}put('${k}');
   offence(1,'You started a fight.',1);let near=1e9,t=0;for(;t<800&&mode==='play';t++){step();for(const q of SEC.list)if(!q.hidden)near=Math.min(near,dist(q,player))}
   const got=mode!=='play';if(got)closeCard();secClearAll();mode='play';return{got,t:t/20,near}})()`);
  if(!r.got)bad.push(k+' (closest '+Math.round(r.near)+')')}
 assert.deepEqual(bad,[]);
});

test('being taken to the police station leaves you on open ground outside it',()=>{
 const g=start();
 g.run(`put('commonwealth');offence(3,'You hit a guard.');secPost(SEC.list[0],50,'Test.')`);g.settle();
 const r=g.val(`({d:dist(player,P.police),free:free(player.x,player.y,8),w:SEC.w,money:save.money})`);
 assert.ok(r.d<80,'station is '+r.d+' away');assert.ok(r.free,'standing inside something');
 assert.equal(r.w,0);assert.equal(r.money,250);
});

test('students want data near the Business School and in the halls',()=>{
 const g=loadGame({save:{money:300,done:[]}});
 for(const k of ['ugbs','commonwealth','volta','balme']){
  const n=g.run(`(()=>{const p=P['${k}'];player.x=p.x+p.dx*26;player.y=p.y+p.dy*26;gameMin=11*60;npcTick(0,true);HS().on=1;let n=0;for(let i=0;i<60&&!n;i++){hustleWants(true);n=peds.filter(p=>!p.hidden&&p.want).length}return n})()`);
  assert.ok(n>0,'nobody wants data near '+k)}
});

test('arrested, fainting or taking a ride on Legon Hill: you arrive on the ground, not in the air',()=>{
 for(const go of ["offence(3,'x');secPost(SEC.list[0],50,'t')",'faint()']){
  const g=start();g.run(`put('commonwealth');for(let i=0;i<20;i++)footUpdate(.05)`);
  assert.ok(g.run('player.z')>100,'the hall is on the hill');
  g.run(go);for(let i=0;i<6;i++)g.flush();
  assert.ok(Math.abs(g.run('player.z-landH(player.x,player.y)'))<1,go+' leaves you in the air');
  const hp=g.run('st.hp');g.run(`mode='play';for(let i=0;i<60;i++)footUpdate(.05)`);
  assert.ok(g.run('st.hp')>=hp-1,go+' hurts you on arrival')}
 const g=start();g.run(`put('commonwealth');for(let i=0;i<20;i++)footUpdate(.05);setDown(P.balme.x,P.balme.y)`);
 assert.ok(Math.abs(g.run('player.z-landH(player.x,player.y)'))<1);
});
