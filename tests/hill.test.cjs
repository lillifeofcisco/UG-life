// Legon Hill and Commonwealth Hall: the heights of the land, the stairs and walls between the
// levels, the roads that climb it, and how people find their way up and down.
// Everything is checked by walking, driving or measuring, not by looking at how it is built.
// Run from the repo: node tests/hill.test.cjs
const assert=require('node:assert/strict');
const {loadGame}=require('./lib/game-vm.cjs');
const g=loadGame();
let passed=0;const ok=(name,f)=>{f();passed++;console.log('PASS',name)};

// Everywhere you can get to on foot from the foot of the hill, on an 8 unit grid over the whole map.
// This is the test's own search: it uses only what stops a body (free) and the height of the ground.
g.run(`(()=>{const S=8,x0=Math.floor(WX/S),nx=Math.ceil(W/S)-x0,ny=Math.ceil(H/S),seen=new Uint8Array(nx*ny),ht=new Float32Array(nx*ny).fill(NaN),q=[];
 const at=n=>{const v=ht[n];return v===v?v:(ht[n]=landH((n%nx+x0)*S,(n/nx|0)*S))};
 const add=(i,j,from)=>{if(i<0||j<0||i>=nx||j>=ny)return;const n=j*nx+i;if(seen[n]||!free((i+x0)*S,j*S,7)||from>=0&&(i+x0)*S<1660&&Math.abs(at(n)-at(from))>8)return;seen[n]=1;q.push(n)};
 add(Math.round(1590/S)-x0,Math.round(3995/S),-1);for(let a=0;a<q.length;a++){const n=q[a],i=n%nx,j=n/nx|0;add(i+1,j,n);add(i-1,j,n);add(i,j+1,n);add(i,j-1,n)}
 globalThis.reached=(x,y,m=1)=>{const h=landH(x,y);for(let i=-m;i<=m;i++)for(let j=-m;j<=m;j++){const n=(Math.round(y/S)+j)*nx+Math.round(x/S)-x0+i;if(seen[n]&&(x>1660||Math.abs(at(n)-h)<=9))return true}return false}})();
// push a body (or a car) along a straight line the way walking does: a little step, then out of any solid
globalThis.push=(x,y,dx,dy,len,o)=>{const p=Object.assign({x,y,r:8},o);for(let s=0;s<len;s+=3){p.x+=dx*3;p.y+=dy*3;collide(p,p.r)}return p};
// a student who walks to a place, with the game's own rules, until they are there or time is up
globalThis.walker=(p,gx,gy,max)=>{player.x=5000;player.y=7000;Object.assign(p,{state:'walk',tx:gx,ty:gy,gx,gy,spd:50,st:0,cool:9,hidden:false,way:null,pose:null,seat:null});
 let t=0,still=0,worst=0,where=null,jump=0;for(;t<max&&Math.hypot(p.x-gx,p.y-gy)>60;t+=.05){const ox=p.x,oy=p.y;p.sitT=0;p.pose=null;p.need=null;pedUpdate(p,.05);
  jump=Math.max(jump,Math.abs(landH(p.x,p.y)-landH(ox,oy)));still=Math.hypot(p.x-ox,p.y-oy)<.5?still+.05:0;if(still>worst){worst=still;where=[p.x|0,p.y|0]}}
 return{t:Math.round(t),there:Math.hypot(p.x-gx,p.y-gy)<=60,still:Math.round(worst),where,end:[p.x|0,p.y|0],jump}};0`);

/* ---------- the land ---------- */
ok('wherever you can walk on the hill the ground is continuous: no step over 8 between neighbouring points',()=>{
 const bad=g.val(`(()=>{const o=[],S=4,x0=WX+12,nx=Math.floor((1660-x0)/S),y0=HY-1200,ny=2000/S;let up=new Float32Array(nx).fill(NaN),n=0;
  for(let j=0;j<ny;j++){let left=NaN;for(let i=0;i<nx;i++){const x=x0+i*S,y=y0+j*S,h=free(x,y,7)?landH(x,y):NaN;if(h===h)n++;
    if(Math.abs(h-left)>8||Math.abs(h-up[i])>8)o.push([x,Math.round(y),Math.round(h)]);left=h;up[i]=h}}
  return{n,bad:o.length,some:o.slice(0,8)}})()`);
 assert.ok(bad.n>200000,'the whole hill was sampled');assert.deepEqual(bad.some,[],bad.bad+' places');
});
ok('the ground east of the hill has not changed',()=>{
 const r=g.val(`(()=>{let top=0,near=0;for(let y=0;y<=H;y+=40){for(let x=1640;x<=W;x+=40)top=Math.max(top,Math.abs(landH(x,y)));for(let x=1560;x<1640;x+=8)near=Math.max(near,Math.abs(landH(x,y)))}
  return{top,near,raised:B.filter(b=>!['commonwealth','greatHall','registry'].includes(b.k)&&(b.z0!==0||landH(b.x,b.y)||landH(b.x+b.w,b.y+b.h))).map(b=>b.k),dia:['aka','sey','kwapong','limann'].map(k=>landH(P[k].x,P[k].y))}})()`);
 assert.equal(r.top,0);assert.ok(r.near<=1,'only the paving of the fountain plaza, 1 high, reaches past x = 1560');assert.deepEqual(r.raised,[]);assert.deepEqual(r.dia,[0,0,0,0]);
});

/* ---------- climbing it ---------- */
ok('every flight of stairs can be reached from the foot and climbed to the level above',()=>{
 const bad=g.val(`HZ.filter(z=>z.t==='step').map(z=>{const along=!!z.along,up=z.h[1]>z.h[0]?1:-1,lo=Math.min(...z.h),hi=Math.max(...z.h),a0=along?z.y0:z.x0,a1=along?z.y1:z.x1,b0=along?z.x0:z.y0,b1=along?z.x1:z.y1;
  let went=false,joined=false;
  for(let k=1;k<=9&&!went;k++){const b=b0+(b1-b0)*k/10,s=up>0?a0-14:a1+14,x=along?b:s,y=along?s:b;if(!free(x,y,8)||Math.abs(landH(x,y)-lo)>8)continue;
   if(!reached(x,y))continue;joined=true;const p=push(x,y,along?0:up,along?up:0,a1-a0+40);if(landH(p.x,p.y)>=hi-1&&reached(p.x,p.y))went=true}
  return went?null:z.k+(joined?' cannot be climbed':' cannot be reached')}).filter(Boolean)`);
 assert.deepEqual(bad,[]);
});
ok('from the foot you can walk to the forecourt, the gate door, up through the courts, and to every door on the hill',()=>{
 const r=g.val(`(()=>{const in_=k=>{const z=HZK[k];for(let x=z.x0+9;x<z.x1-8;x+=8)for(let y=z.y0+9;y<z.y1-8;y+=8)if(free(x,y,8)&&reached(x,y,0))return true;return false};
  return{levels:['plaza','land1','rest0L','rest7R','land2','garden','walltopL','walltopR','forecourt','gatesteps','court1','court2','square1','square2','court3','greatcourt','greatgate','greattop'].filter(k=>!in_(k)),
   doors:['commonwealth','greatHall','registry'].filter(k=>!free(P[k].x,P[k].y,8)||!reached(P[k].x,P[k].y))}})()`);
 assert.deepEqual(r.levels,[],'levels nobody can get to');assert.deepEqual(r.doors,[],'doors nobody can get to');
});
ok('you cannot walk off the high walls, or up them',()=>{
 const r=g.val(`(()=>{const o=[];let n=0;for(const c of HCLIFFS){const hi=(c.b0+c.b1)/2,lo=(c.a0+c.a1)/2;if(Math.min(c.b0-c.a0,c.b1-c.a1)<7.5)continue;
   const L=Math.hypot(c.x1-c.x0,c.y1-c.y0);for(let t=.2;t<1;t+=.3){const x=c.x0+(c.x1-c.x0)*t,y=c.y0+(c.y1-c.y0)*t;
    for(const s of[-1,1]){const sx=x+c.dx*14*s,sy=y+c.dy*14*s;if(!free(sx,sy,8))continue;n++;const p=push(sx,sy,-c.dx*s,-c.dy*s,40),over=((p.x-x)*c.dx+(p.y-y)*c.dy)*s;if(over<=0&&Math.abs(landH(p.x,p.y)-landH(sx,sy))>8)o.push([Math.round(x),Math.round(y),Math.round(lo),Math.round(hi)])}}}
  return{n,bad:o.length,some:o.slice(0,8)}})()`);
 assert.ok(r.n>300,'tried '+r.n+' places');assert.deepEqual(r.some,[],r.bad+' places');
});

/* ---------- roads ---------- */
ok('the ring road slopes gently, the drives are never as steep as stairs, and a car can go all the way round',()=>{
 const r=g.val(`(()=>{const o=[],steep=[0,0],where=[];for(const r of roads.filter(r=>/^(Legon Hill|Commonwealth Drive|Great Hall Drive)$/.test(r.n))){
   for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],l=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(l/10),dx=(b.x-a.x)/l,dy=(b.y-a.y)/l;
    for(let k=0;k<=n;k++){const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n;if(k){const s=Math.abs(landH(x,y)-landH(x-dx*10,y-dy*10))/10;const w=r.loop?0:1;if(s>steep[w]){steep[w]=s;where[w]=[r.n,x|0,y|0]}}
     for(const side of r.loop?[-14,14]:[0])if(collide({x:x-dy*side,y:y+dx*side,car:1},13,true))o.push([r.n,x|0,y|0])}}}
  return{steep,where,bad:o.length,some:o.slice(0,6)}})()`);
 assert.ok(r.steep[0]<.25,'steepest '+r.steep[0].toFixed(2)+' at '+r.where[0]);assert.ok(r.steep[1]<.5,'steepest drive '+r.steep[1].toFixed(2)+' at '+r.where[1]);assert.deepEqual(r.some,[],r.bad+' blocked places');
});
ok('Commonwealth Drive brings a car to the forecourt, and no car can use the stairs',()=>{
 const r=g.val(`(()=>{const d=roads.find(r=>r.n==='Commonwealth Drive').pts,e=d[d.length-1],b=d[d.length-2],l=Math.hypot(e.x-b.x,e.y-b.y),z=HZK.forecourt;
  const p=push(b.x,b.y,(e.x-b.x)/l,(e.y-b.y)/l,l+90,{car:1,r:13}),out={h:landH(p.x,p.y),on:p.x>z.x0&&p.x<z.x1&&p.y>z.y0&&p.y<z.y1,up:[]};
  for(const z of HZ){if(z.t!=='step')continue;const al=!!z.along,up=z.h[1]>z.h[0]?1:-1,hi=Math.max(...z.h);
   for(const t of[.2,.5,.8]){const s=al?(up>0?z.y0-20:z.y1+20):(up>0?z.x0-20:z.x1+20),c=al?z.x0+(z.x1-z.x0)*t:z.y0+(z.y1-z.y0)*t,v={x:al?c:s,y:al?s:c,a:al?up*Math.PI/2:up>0?0:Math.PI,len:44,wid:22};
    for(let i=0;i<60;i++){v.x+=al?0:up*4;v.y+=al?up*4:0;vehCollide(v)}
    const past=al?(up>0?v.y>z.y1:v.y<z.y0):(up>0?v.x>z.x1:v.x<z.x0),side=al?v.x>z.x0&&v.x<z.x1:v.y>z.y0&&v.y<z.y1;if(past&&side&&landH(v.x,v.y)>hi-4)out.up.push(z.k)}}
  return out})()`);
 assert.ok(r.on&&r.h===215,'the drive ends on the forecourt (height '+r.h+')');assert.deepEqual([...new Set(r.up)],[],'stairs a car can climb');
});

/* ---------- starting the game ---------- */
ok('you start on open ground near the hall door, and every mission can be reached',()=>{
 const f=loadGame(),r=f.val(`({free:free(player.x,player.y,7),d:Math.hypot(player.x-P.commonwealth.x,player.y-P.commonwealth.y),x:player.x,y:player.y,mis:(Object.keys(EXTRA).forEach(addExtra),MIS.map(m=>[m.id,m.at.x,m.at.y,free(m.at.x,m.at.y,7)]))})`);
 assert.ok(r.free,'open ground');assert.ok(r.d<120,'near the door: '+Math.round(r.d));assert.ok(g.run(`reached(${r.x},${r.y})`),'you can get off the hill from there');
 assert.deepEqual(r.mis.filter(m=>!m[3]||!g.run(`reached(${m[1]},${m[2]})`)).map(m=>m[0]),[]);assert.ok(r.mis.length>=7);
});

/* ---------- people finding their way ---------- */
const trip=(who,a,b,max)=>{const r=g.val(`(()=>{const p=${who};p.x=(${a}).x;p.y=(${a}).y;return walker(p,(${b}).x,(${b}).y,${max})})()`),n=a+' to '+b+' '+JSON.stringify(r);
 assert.ok(r.there,n);assert.ok(r.still<3,'stuck: '+n);assert.ok(r.jump<=8,'went over a wall: '+n);return r};
ok('Kojo walks from Commonwealth Hall down to the foot, and another student climbs up to it',()=>{
 assert.equal(g.run('NAMED.kojo.home'),'commonwealth');
 trip('NAMED.kojo','P.commonwealth','HFOOT',90);trip('peds[3]','HFOOT','P.commonwealth',90);
});
ok('people walk between the foot, the Registry and the Great Hall, and in from campus',()=>{
 trip('peds[4]','HFOOT','P.registry',130);trip('peds[4]','P.registry','P.greatHall',60);trip('peds[5]','P.greatHall','HFOOT',130);trip('peds[6]','P.commonwealth','P.greatHall',110);
 trip('peds[7]','P.volta','P.commonwealth',130);
 // someone who only has a direction to go: from the forecourt down to the garden right under its wall, and back
 trip('peds[8]','{x:600,y:HY}','{x:715,y:HY+20}',60);trip('peds[8]','{x:715,y:HY+20}','{x:600,y:HY}',60);
});
ok('away from the hill people still walk straight, and nobody is given a way through a wall',()=>{
 const r=g.val(`(()=>{let off=0,bad=[],n=0;for(let i=0;i<400;i++){if(hillStep(R(1700,W-50),R(50,H-50),R(1700,W-50),R(50,H-50)))off++}
  for(let i=0;i<4000&&n<400;i++){const x=R(-1700,1600),y=R(HY-800,HY+800),u=R(-1700,1700),v=R(HY-800,HY+800);if(!free(x,y,8)||!free(u,v,8)||!reached(x,y,0))continue;n++;const s=hillStep(x,y,u,v);if(!s)continue;
   if(!Number.isFinite(s.x+s.y)||!reached(s.x,s.y)){bad.push([x|0,y|0,u|0,v|0]);continue}
   const l=Math.hypot(s.x-x,s.y-y);if(l>20&&landH(x,y)-landH(s.x,s.y)>20+l||l<=20&&Math.abs(landH(x,y)-landH(s.x,s.y))>14)bad.push([x|0,y|0,s.x|0,s.y|0])}
  return{off,n,bad:bad.slice(0,5)}})()`);
 assert.equal(r.off,0);assert.ok(r.n>=300,'tried '+r.n);assert.deepEqual(r.bad,[]);
});
ok('people are never put, or sent, somewhere on the hill they cannot walk away from',()=>{
 const r=g.val(`(()=>{const o=[];let n=0;const say_=(p,x,y,w)=>{if(x<1620&&(!free(x,y,6)||!reached(x,y)))o.push([w,p.gk,x|0,y|0])};
  for(const k of['commonwealth','greatHall','registry'])for(let i=0;i<60;i++){const p={x:0,y:0};relocate(p,P[k]);n++;say_(p,p.x,p.y,'relocate '+k);
   p.gx=P[k].x;p.gy=P[k].y;for(let j=0;j<4;j++){if(routineTarget(p))say_(p,p.tx,p.ty,'wander '+k)}}
  for(const h of[7,9,12.5,16,20,23.5]){gameMin=2*1440+h*60;player.x=P.commonwealth.x;player.y=P.commonwealth.y;npcTick(0,true);for(const p of peds)if(!p.hidden&&!p.fixed)say_(p,p.x,p.y,'at '+h)}
  return{n,bad:o.length,some:o.slice(0,8)}})()`);
 assert.deepEqual(r.some,[],r.bad+' places');
});
ok('someone following you climbs the stairs after you, and finds the way round when you stand above them',()=>{
 const r=g.val(`(()=>{const p=peds[9];Object.assign(p,{x:1590,y:4015,follow:true,hold:true,hidden:false,pose:null,way:null,bub:null,state:'idle'});player.x=1590;player.y=3995;player.ins=null;
  const me={x:player.x,y:player.y},to=P.greatHall;let gap=0,t=0,jump=0;
  for(;t<150&&Math.hypot(player.x-to.x,player.y-to.y)>30;t+=.05){const w=hillWay(me,to.x,to.y,.05)||to,d=Math.hypot(w.x-me.x,w.y-me.y)||1;me.x+=(w.x-me.x)/d*5;me.y+=(w.y-me.y)/d*5;collide(me,8);player.x=me.x;player.y=me.y;
   const h=landH(p.x,p.y);pedUpdate(p,.05);jump=Math.max(jump,Math.abs(landH(p.x,p.y)-h));gap=Math.max(gap,Math.hypot(p.x-player.x,p.y-player.y))}
  const climbed={t:Math.round(t),up:Math.hypot(player.x-to.x,player.y-to.y)<=30,gap:Math.round(gap),jump};
  // you on the forecourt, them in the garden at the bottom of its stone wall
  player.x=600;player.y=HY+30;p.x=715;p.y=HY+30;p.way=null;let s=0;for(;s<60&&Math.hypot(p.x-player.x,p.y-player.y)>50;s+=.05)pedUpdate(p,.05);
  // you go into the hall: they come to its door instead of walking off
  const door=DOORS.commonwealth;player.ins={t:'hall',k:'commonwealth',door};player.x=IN.hall.exit.x;player.y=IN.hall.exit.y;let q=0;for(;q<90&&Math.hypot(p.x-door.ox,p.y-door.oy)>50;q+=.05)pedUpdate(p,.05);
  const out={climbed,above:Math.round(s),door:Math.round(q)};player.ins=null;p.follow=p.hold=false;return out})()`);
 assert.ok(r.climbed.up,'you got to the Great Hall '+JSON.stringify(r));assert.ok(r.climbed.gap<220,'they kept up '+JSON.stringify(r));assert.ok(r.climbed.jump<=8);assert.ok(r.above<40,'they came round by the stairs '+JSON.stringify(r));assert.ok(r.door<70,'they wait at the door '+JSON.stringify(r));
});
ok('something new in the way is walked round',()=>{
 // block one whole side of the long climb
 g.run(`{const z=HZK.climb4R;addSolid({x:z.x0-20,y:z.y0-4,w:40,h:z.y1-z.y0+8})}`);
 trip('peds[10]','HFOOT','{x:855,y:HY-90}',60);trip('peds[10]','{x:855,y:HY-90}','HFOOT',60);
});
console.log(passed+' passed');
