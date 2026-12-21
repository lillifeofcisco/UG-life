// Regression tests for Phase 4 visual polish: moving clock hands on the Great Hall and
// Balme, the phone lying on the mall's charging kiosk, the pause menu's landscape grid
// for the walking and IK switches, and puddles that no longer render as black metal.
// Run from the repo: node tests/phase4-visuals.test.cjs
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const fnSrc=(text,name)=>{const a=text.indexOf('function '+name);assert.ok(a>=0,'found '+name);
 let i=text.indexOf('{',a),d=0;for(;i<text.length;i++){if(text[i]==='{')d++;else if(text[i]==='}'&&--d===0)break}return text.slice(a,i+1)};
let passed=0;const ok=(name,f)=>{f();passed++;console.log('PASS',name)};
const near=(a,b,msg)=>assert.ok(Math.abs(a-b)<1e-9,msg+': '+a+' vs '+b);
const view3d=read('js/view3d.js'),life=read('js/view3d-life.js'),css=read('css/style.css');
const TAU=Math.PI*2;

/* 1. clock hands follow the game clock */
ok('clockAngles() turns the game minute into hour and minute hand angles',()=>{
 const c=vm.createContext({});vm.runInContext(fnSrc(view3d,'clockAngles'),c);
 const at=(h,m)=>c.clockAngles(h*60+m);
 near(at(3,0).h,TAU/4,'3:00 hour hand at quarter turn');near(at(3,0).m,0,'3:00 minute hand at 12');
 near(at(15,0).h,TAU/4,'15:00 is the same as 3:00');
 near(at(10,10).m,TAU/6,'10:10 minute hand at 2');near(at(10,10).h,(10+10/60)/12*TAU,'10:10 hour hand just past 10');
 near(at(12,0).h,0,'noon');near(c.clockAngles(-30).m,TAU/2,'negative minutes wrap');near(c.clockAngles(1440+45).m,TAU*.75,'next day wraps');
 near(c.clockAngles(600.5).m,.5/60*TAU,'minute hand moves smoothly between minutes');
});
ok('tickClocks() sets every hand from the game time each frame',()=>{
 const c=vm.createContext({clockHands:[]});vm.runInContext(`var gameMin=165;${fnSrc(view3d,'clockAngles')}${fnSrc(view3d,'tickClocks')}`,c);
 const hand=(k,ax,sg)=>{const h={pv:{rotation:{x:0,y:0,z:0}},k,ax,sg};c.clockHands.push(h);return h};
 const hm=hand('m','x',-1),hh=hand('h','x',1),bm=hand('m','z',-1);
 c.tickClocks();
 near(hm.pv.rotation.x,-TAU*.75,'minute hand on the +x face');near(hh.pv.rotation.x,(2.75/12)*TAU,'hour hand on the -x face');near(bm.pv.rotation.z,-TAU*.75,'Balme face');
 vm.runInContext('gameMin=180',c);c.tickClocks();near(hm.pv.rotation.x,0,'hands move when time passes');
});
ok('Great Hall and Balme build their hands into clockHands, and render3D ticks them',()=>{
 const g=require('./lib/game-vm.cjs').loadGame();
 for(const k of['greatHall','balme']){const faces=JSON.parse(g.run(`JSON.stringify(blueprint(BK.${k}).X.filter(e=>e.t==='clock'))`));
  assert.ok(faces.length>=1,k+' has a clock');
  for(const e of faces)assert.ok(e.y>60&&e.r>3,k+' clock is up on the tower and big enough to read')}
 const made=read('js/buildings3d.js');
 // each face is turned to look outwards along its own +z, so a negative turn about z is clockwise from outside
 assert.match(made,/g\.rotation\.y=fr\.rot\+e\.a/,'each clock faces outwards');
 assert.match(made,/clockHands\.push\(\{pv,k,ax:'z',sg:-1\}\)/,'hands turn clockwise as seen from outside');
 assert.match(fnSrc(view3d,'render3D'),/tickClocks\(\)/);
});

/* 2. the phone on charge lies on top of the mall kiosk, not in mid-air in front of it */
ok('chargeSpot() puts the phone on the mall kiosk counter',()=>{
 const kiosk=life.match(/if\(L\.kiosk\)\{const kx=o\.x\+L\.kiosk\.x,kz=o\.y\+L\.kiosk\.y;boxM\(g,kx,([\d.]+),kz-([\d.]+),[\d.]+,([\d.]+),([\d.]+)/);
 assert.ok(kiosk,'kiosk box found');const top=+kiosk[1]+kiosk[3]/2,back=+kiosk[2],half=kiosk[4]/2;
 const c=vm.createContext({});vm.runInContext(`const IN={mall:{o:{x:7000,y:900},L:{kiosk:{x:300,y:440}}}};${fnSrc(life,'chargeSpot')}`,c);
 const q=c.chargeSpot({x:7300,y:1340,z:0,ins:'mall',t:'mall'});
 assert.equal(q.x,7300);assert.ok(q.y>top&&q.y<top+.5,'resting on the kiosk top ('+q.y+' vs top '+top+')');
 assert.ok(Math.abs(q.z-(1340-back))<half,'over the kiosk, not in front of it');
 const other=c.chargeSpot({x:7100,y:1000,z:0,ins:'mall',t:'mall'});assert.equal(other.y,11.6,'other sockets keep desk height');
 assert.equal(c.chargeSpot({x:1,y:2,z:40,ins:'commonwealth',t:'hall'}).y,52,'your room desk upstairs');
 assert.equal(c.chargeSpot({x:1,y:2,z:0,ins:'balme',t:'lib'}).y,11.6,'Balme tables');
 assert.match(life,/const q=chargeSpot\(chg\);phoneOnCharge\.position\.set\(q\.x,q\.y,q\.z\)/);
});

/* 3. pause menu in landscape: every button has its own cell */
ok('landscape pause menu gives each button its own grid cell',()=>{
 const a=css.indexOf('@media (orientation:landscape) and (max-height:520px)');assert.ok(a>=0);
 const block=css.slice(a,css.indexOf('#lookOv .card',a)).replace(/\/\*[\s\S]*?\*\//g,'');
 const cell={};const ids=['resumeB','lookB','gfxB','walkingIKButton','relaxedWalkButton','runningIKButton','standingIKButton','quitB','backTitle'];
 const rules=[...block.matchAll(/([^{}]+)\{([^}]*)\}/g)];
 for(const id of ids){cell[id]={};for(const[,sel,body]of rules){if(!sel.split(',').some(s=>s.trim()==='#pauseOv #'+id))continue;
  const r=body.match(/grid-row:([^;}]+)/),col=body.match(/grid-column:([^;}]+)/);if(r)cell[id].row=r[1].trim();if(col)cell[id].col=col[1].trim()}}
 for(const id of ids)assert.ok(cell[id].row,id+' has a grid row');
 const ik=['walkingIKButton','relaxedWalkButton','runningIKButton','standingIKButton'];for(const id of ik)assert.ok(cell[id].col,id+' has a grid column');
 const seen=new Set();for(const id of ids){const k=cell[id].row+'|'+(cell[id].col||'2 / span 2');assert.ok(!seen.has(k),id+' shares a cell');seen.add(k)}
 assert.doesNotMatch(css.slice(css.indexOf('/* Title screen */')),/#pauseOv #backTitle\{grid-row/,'no stray grid row outside the landscape block');
});

/* 4. puddles: lit, sky-tinted, not metal */
ok('puddles use a non-metallic sky-tinted Lambert material like the road',()=>{
 const m=life.match(/puddleM=new T\.InstancedMesh\(pg,new T\.(\w+)\(\{([^}]*)\}/);assert.ok(m,'puddle mesh found');
 assert.equal(m[1],'MeshLambertMaterial');assert.doesNotMatch(m[2],/metalness|roughness/);
 const hex=m[2].match(/LIN\('#([0-9a-f]{6})'\)/i)[1],[r,g,b]=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));
 assert.ok(b>r&&b>=g,'tinted toward the sky (blue)');assert.ok((r+g+b)/3>130,'bright enough to read as water, not a black hole');
 assert.match(view3d,/asphM=lam\(/,'road is Lambert too');
});
console.log(passed+' passed');
