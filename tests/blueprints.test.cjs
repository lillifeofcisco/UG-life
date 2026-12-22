// The building blueprints, the Diaspora halls, the New N Block and the car models.
// Checks that every building on the map is drawn from a blueprint that fits its plot, that its
// front door can be reached on foot, that nothing stands on a road or in another building, that the
// four Diaspora halls work like the other halls, and that the cars stay inside their footprint.
// Run from the repo: node tests/blueprints.test.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const {loadGame,root}=require('./lib/game-vm.cjs');
const g=loadGame();
let passed=0;const ok=(name,f)=>{f();passed++;console.log('PASS',name)};
const NEW=['limann','kwapong','sey','aka'];

/* ---------- the drawings ---------- */
ok('every building on the map has its own blueprint, sized to its plot',()=>{
 const bad=g.val(`(()=>{const o=[];
  for(const b of B){const d=BLUE[b.k];if(!d){o.push(b.k+' has no blueprint');continue}const m=blueprint(b),f=m.frame,side=d.f==='n'||d.f==='s';
   if(!['photo','map','style'].includes(d.src)||!d.note)o.push(b.k+' does not say where it came from');
   if(f.W!==(side?b.w:b.h)||f.D!==(side?b.h:b.w))o.push(b.k+' is not sized to its plot');
   if(!m.F.length||!(m.top>30))o.push(b.k+' is empty');if(Math.abs(b.h3-m.top)>1)o.push(b.k+' height differs from its drawing');
   for(const q of m.F)for(const p of q.p)if(!p.every(Number.isFinite)){o.push(b.k+' has a broken point');break}
   // the drawing stays on the plot, give or take eaves, porches and steps
   // (the ends of Commonwealth's front wings stand on the car park, 18 below the gate)
   for(const q of m.F)for(const[x,y,z]of q.p)if(Math.abs(x)>f.W/2+22||z>48||z<-f.D-22||y<(b.k==='commonwealth'?-19:-1)){o.push(b.k+' sticks out at '+[x,y,z].map(Math.round));break}}
  for(const k in BLUE)if(!BK[k])o.push(k+' is drawn but not on the map');return [...new Set(o)]})()`);
 assert.deepEqual(bad,[]);
});
ok('nothing stands on a road or inside another building',()=>{
 const bad=g.val(`(()=>{const o=[];const over=q=>{for(let x=q.x;x<q.x+q.w+4;x+=4)for(let y=q.y;y<q.y+q.h+4;y+=4)if(onRoad(Math.min(x,q.x+q.w),Math.min(y,q.y+q.h),9))return true;return false};
  // Commonwealth's plot is a cross of courts and wings with empty corners that the ring road rounds, so there each wall and post is checked
  for(const a of B){if(a.k==='commonwealth'?[...a.walls,...a.posts].some(q=>over(q.r?{x:q.cx-q.r,y:q.cy-q.r,w:2*q.r,h:2*q.r}:q)):over(a))o.push(a.k+' on a road');
  for(const b of B)if(a!==b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)o.push(a.k+' overlaps '+b.k)}return o})()`);
 assert.deepEqual(bad,[]);
});
ok('every front door has clear ground, and walls stop you beside it',()=>{
 const bad=g.val(`(()=>{const o=[];for(const b of B){const m=blueprint(b),p=P[b.k],d=m.frame.at(m.ex,m.stand||0);
  if(!free(p.x,p.y,8))o.push(b.k+' door is blocked');if(Math.hypot(p.x-d[0],p.y-d[1])>50)o.push(b.k+' door point is '+Math.round(Math.hypot(p.x-d[0],p.y-d[1]))+' from its door');
  if(DOORS[b.k]){const q=DOORS[b.k];const w=m.frame.at(m.ex,m.doorIn||0);if(Math.hypot(q.x-w[0],q.y-w[1])>2)o.push(b.k+' swinging door is not in the doorway')}
  if(!m.solid){const c=m.frame.at(0,-m.frame.D/2);if(free(c[0],c[1],4))o.push('you can walk through '+b.k)}}return o})()`);
 assert.deepEqual(bad,[]);
});
ok('from any road you can walk to every front door',()=>{
 // flood the campus on foot from the main road, on an 8 unit grid
 const bad=g.val(`(()=>{const S=8,x0=Math.floor(WX/S),nx=Math.ceil(W/S)-x0,ny=Math.ceil(H/S),seen=new Uint8Array(nx*ny),q=[];// the map runs out west past x = 0 to WX, so column 0 is at WX
  const add=(i,j)=>{if(i<0||j<0||i>=nx||j>=ny)return;const n=j*nx+i;if(seen[n]||!free((i+x0)*S,j*S,5))return;seen[n]=1;q.push(n)};
  add(Math.round(P.gate.x/S)-x0,Math.round(P.gate.y/S));for(let a=0;a<q.length;a++){const i=q[a]%nx,j=q[a]/nx|0;add(i+1,j);add(i-1,j);add(i,j+1);add(i,j-1)}
  globalThis.__walk=(x,y)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(seen[(Math.round(y/S)+j)*nx+Math.round(x/S)-x0+i])return true;return false};
  return B.filter(b=>!__walk(P[b.k].x,P[b.k].y)).map(b=>b.k)})()`);
 assert.deepEqual(bad,[]);
});

/* ---------- the new places ---------- */
ok('the four Diaspora halls stand in a row in their real order, south of ISH and Jubilee',()=>{
 const r=g.val(`['aka','sey','kwapong','limann'].map(k=>({n:BK[k].n,x:BK[k].x,y:BK[k].y,w:BK[k].w,h:BK[k].h}))`),s=g.val(`[BK.ish,BK.jubilee].map(b=>b.y+b.h)`);
 assert.deepEqual(r.map(b=>b.n),['Jean Nelson Aka Hall','Elizabeth Frances Sey Hall','Alexander Kwapong Hall','Dr Hilla Limann Hall']);
 for(let i=1;i<4;i++){assert.ok(r[i].x>r[i-1].x+r[i-1].w,'west to east');assert.ok(r[i].y<r[i-1].y,'the row climbs to the north-east, like the real road')}
 assert.ok(r[3].y>Math.max(...s),'south of ISH and Jubilee');
 const q=g.val('ZK.quad');assert.ok(q.x>=r[1].x+r[1].w&&q.x+q.w<=r[2].x,'the garden lies between Sey and Kwapong');
});
ok('you can walk through the archways into each Diaspora courtyard, but not through the walls',()=>{
 for(const k of NEW){
  assert.ok(g.run(`(()=>{const f=blueprint(BK.${k}).frame,c=f.at(-20,-f.D*.5+30);return __walk(c[0],c[1])})()`),k+' courtyard is reachable');
  assert.equal(g.run(`(()=>{const f=blueprint(BK.${k}).frame,c=f.at(-60,-20);return free(c[0],c[1],4)})()`),false,k+' front wing is solid');
  assert.equal(g.run(`(()=>{const f=blueprint(BK.${k}).frame,c=f.at(-f.W/2+20,-f.D*.25);return free(c[0],c[1],4)})()`),false,k+' side wing is solid')}
});
ok('the Diaspora halls work like the other halls, and the New N Block has its name',()=>{
 for(const k of NEW){
  assert.ok(g.run(`HALLS.includes('${k}')`),k+' is a hall you can sleep in');assert.ok(g.run(`PHALLS.includes('${k}')`),k+' has students');
  assert.ok(g.run(`PLACES.includes('${k}')`),k+' is in the phone');assert.ok(g.run(`!!DOORS['${k}']`),k+' has a door that opens')}
 assert.equal(g.run('BK.nblock.s'),'New N Block');assert.ok(g.run(`PLACES.includes('nblock')`),'it is in the phone');
 assert.ok(g.run(`SPOTS.some(s=>s.k==='nblock'&&s.kind==='study'&&s.x===P.nblock.x&&s.y===P.nblock.y)`),'you can study and sit exams at its door');
});
ok('the Business School: the older block by the Balme quadrangle, the graduate campus over the N4',()=>{
 const r=g.val(`['ugbs','ugbsgrad','balme'].map(k=>({x:BK[k].x,y:BK[k].y,w:BK[k].w,h:BK[k].h,top:blueprint(BK[k]).top}))`),[u,q,b]=r,f=g.val('FOUNT');
 assert.ok(u.x+u.w<f.x&&u.y<f.y&&u.y+u.h>f.y&&u.y+u.h<b.y,'west of the fountain, south of J.K.M. Hodasi Road');
 assert.ok(q.x>g.run('mx(geo(860,700)[0])+52')&&q.y+q.h<g.run('my(geo(0,600)[1])'),'east of the N4, to the north');assert.ok(q.top>u.top,'the graduate building is the taller one');
 for(const k of['ugbs','ugbsgrad']){assert.ok(g.run(`PLACES.includes('${k}')`),k+' is in the phone');assert.ok(g.run(`SPOTS.some(s=>s.k==='${k}'&&s.kind==='study')`),'you can study at '+k)}
});
ok('you and a car can go in by the UGBS gate, but not through the wall or the building',()=>{
 const at=(x,z,r)=>g.run(`(()=>{const c=blueprint(BK.ugbsgrad).frame.at(${x},${z});return free(c[0],c[1],${r})})()`);
 for(let z=20;z>=-320;z-=5)assert.ok(at(-90,z,16),'the drive is clear at '+z);
 assert.equal(at(100,-12,4),false,'the front wall is solid');assert.equal(at(218,-200,4),false,'so is the side wall');
 for(const[x,z]of[[0,-460],[160,-420],[-160,-420],[0,-560]])assert.equal(at(x,z,4),false,'the building is solid at '+x+','+z);
 assert.ok(g.run(`(()=>{const c=blueprint(BK.ugbsgrad).frame.at(0,-622);return __walk(c[0],c[1])})()`),'you can walk round the back');
});
ok('an old save still loads on the bigger map',()=>{
 const o=loadGame({save:{money:321,done:[],st:{min:600}}});assert.equal(o.run('save.money'),321);
 assert.ok(o.run('free(player.x,player.y,4)'),'the player starts on open ground');
 assert.ok(o.run('B.every(b=>b.x>=WX&&b.y>=0&&b.x+b.w<=W&&b.y+b.h<=H)'),'every building is inside the map');
});

/* ---------- the cars ---------- */
ok('cars, taxis and trotros are handed real models in turn',()=>{
 const v=g.val(`veh.map(v=>({kind:v.kind,model:v.model,n:vehName(v)}))`);
 for(const q of v)if(q.kind==='okada')assert.equal(q.model,undefined);else assert.ok(g.run(`MODELS.${q.kind}.includes('${q.model}')`),q.kind+' '+q.model);
 for(const[k,least]of[['car',3],['taxi',3],['trotro',2]])assert.equal(new Set(v.filter(q=>q.kind===k).map(q=>q.model)).size,least,'every '+k+' model is on the road');
 assert.ok(v.some(q=>q.n==='Toyota Vitz'));assert.ok(v.some(q=>/^Opel Astra taxi$/i.test(q.n)),v.map(q=>q.n).join(', '));
});
ok('each car body runs from bumper to bumper inside the footprint the game drives',()=>{
 const src=fs.readFileSync(path.join(root,'js/vehicles3d.js'),'utf8'),c=vm.createContext({});
 vm.runInContext(src.slice(0,src.indexOf('const TAXI_YELLOW'))+';globalThis.S={CAR_SHAPES,VAN_SHAPES}',c);
 const all={...c.S.CAR_SHAPES,...c.S.VAN_SHAPES};
 for(const k of g.val('[...new Set(Object.values(MODELS).flat())]')){const s=all[k];assert.ok(s,k+' has a shape');
  assert.equal(s.body[0][0],-.5,k+' back bumper');assert.equal(s.body[s.body.length-1][0],.5,k+' front bumper');
  s.body.forEach(([x,h,w],i)=>{if(i)assert.ok(x>s.body[i-1][0],k+' sections run back to front');assert.ok(w<=.5,k+' is no wider than its footprint');assert.ok(h>5&&h<30)})}
 // taller cars in real life are taller in the game
 const top=k=>c.S.CAR_SHAPES[k].h[1],real=k=>c.S.CAR_SHAPES[k].mm[2],ks=Object.keys(c.S.CAR_SHAPES);
 assert.ok(top('rav4')>Math.max(...ks.filter(k=>k!=='rav4').map(top)));assert.ok(top('vitz')>top('corolla')&&real('vitz')>real('corolla'));
});

/* ---------- the printed blueprints ---------- */
ok('tools/make-blueprints.js prints a sheet for every building',()=>{
 const file=path.join(root,'Legon-Blueprints.html'),had=fs.existsSync(file)?fs.readFileSync(file):null;
 try{execFileSync(process.execPath,[path.join(root,'tools/make-blueprints.js')],{cwd:root});const h=fs.readFileSync(file,'utf8');
  for(const k of g.val('B.map(b=>b.k)'))assert.ok(h.includes(`<article id="${k}"`),k+' has a sheet');assert.doesNotMatch(h,/NaN|undefined|Infinity/)}
 finally{if(had)fs.writeFileSync(file,had);else fs.rmSync(file,{force:true})}
});
console.log(passed+' passed');
