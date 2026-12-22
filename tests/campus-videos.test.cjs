// The campus as 138 videos show it: the split avenue and its roundabouts, the three gates, the stadium you can drive
// into, the halls that face each other, and the buildings that were missing.
// Run from the repo: node tests/campus-videos.test.cjs
const assert=require('node:assert/strict'),{loadGame}=require('./lib/game-vm.cjs');
const g=loadGame();let passed=0;const ok=(n,f)=>{f();passed++;console.log('PASS',n)};

ok('the avenue is split by a planted strip, with a roundabout at each big junction',()=>{
 assert.equal(g.run('ROUND.length'),9);assert.ok(g.run('MEDIANS.length')>=7);
 assert.deepEqual(g.val(`ROUND.filter(c=>!nodes.some(n=>Math.hypot(n.x-c.x,n.y-c.y)<3)).map(c=>c.k)`),[],'every roundabout is on a junction');
 assert.deepEqual(g.val(`ROUND.filter(c=>free(c.x+c.i-3,c.y,1)!==true&&!c.statue).map(c=>c.k)`),[],'you can walk on the islands');
 assert.deepEqual(g.val(`ROUND.filter(c=>!collide({x:c.x+c.i,y:c.y,car:1},14,true)).map(c=>c.k)`),[],'a car cannot');
 assert.deepEqual(g.val(`ROUND.filter(c=>{for(let a=0;a<6.28;a+=.1)if(!onRoad(c.x+Math.cos(a)*c.r,c.y+Math.sin(a)*c.r))return true;return false}).map(c=>c.k)`),[],'the ring round each island is road');
});
ok('all three gates let a car through',()=>{
 const way=(...q)=>g.run(`(()=>{const[x0,y0,x1,y1]=[${q}];const l=Math.hypot(x1-x0,y1-y0);for(let t=0;t<=l;t+=6){const x=x0+(x1-x0)*t/l,y=y0+(y1-y0)*t/l;if(!free(x,y,16))return[Math.round(x),Math.round(y)].join()}return''})()`);
 const m=g.val('MAINGATE'),s=g.val('GATE'),w=g.val('WESTGATE');
 for(const d of[-62,62])assert.equal(way(m.x-60,m.z+d,m.x+60,m.z+d),'','Main Gate');
 assert.equal(way(s.x-60,s.z,s.x+60,s.z),'','South Gate');assert.equal(way(w.x-60,w.z+14,w.x+60,w.z+14),'','West Gate');
});
ok('the stadium has seats all round, and you can drive in from the road at its north end',()=>{
 const bad=g.val(`(()=>{const o=[],c=BOWL,r=roads.find(r=>r.n==='Stadium Road').pts.at(-1);for(let y=r.y;y<=P.stadium.y;y+=8)for(const d of[-20,0,20])if(!free(c.x+d,y,16))o.push([d,y|0]);return o})()`);
 assert.deepEqual(bad,[]);
 assert.deepEqual(g.val(`[0,Math.PI].map(a=>free(BOWL.x+Math.cos(a)*(BOWL.rx-28),BOWL.y,8))`),[false,false],'the seats are solid');
});
ok('the Diaspora halls face each other in pairs, doors in the middle of the long sides',()=>{
 for(const[a,b]of[['kwapong','limann'],['aka','sey']]){const[p,q]=g.val(`[P.${a},P.${b}]`);assert.deepEqual([p.dx,q.dx],[1,-1],a+' and '+b);
  assert.ok(g.run(`BK.${a}.x+BK.${a}.w<=P.${a}.x&&P.${a}.x<P.${b}.x&&P.${b}.x<=BK.${b}.x`),'the street is between them');
  for(const k of[a,b])assert.ok(g.run(`Math.abs(P.${k}.y-BK.${k}.y-BK.${k}.h/2)<4&&BK.${k}.h>BK.${k}.w`),k)}
});
ok('the places the videos showed are on the map, with open ground at the door',()=>{
 for(const k of['nb','physics','chemistry','botany','zoology','engsci','gcb','waccbip','cafeteria','valco','ish2','legonA','akuafoA','sarbahA','ugbs2'])assert.ok(g.run(`!!BK['${k}']&&free(P['${k}'].x,P['${k}'].y,8)`),k);
 // those with a spot nobody could confirm stay off it
 for(const n of['Noguchi','Diamond Jubilee','Yankah'])assert.ok(!g.run(`B.some(b=>b.n.includes('${n}'))`),n);
 for(const k of['nb','cafeteria','chemistry','physics'])assert.ok(g.run(`PLACES.includes('${k}')`),k+' is in the phone');
});
ok('the shops of the Night Market can be reached along the lane between them',()=>{
 assert.deepEqual(g.val(`stalls.filter(s=>s.shop).filter(s=>!free(s.x+s.w/2,s.y+s.h/2+s.face*(s.h/2+14),8)).map(s=>s.n)`),[]);
 assert.ok(g.run('free(P.market.x,P.market.y,8)'));
});
console.log(passed+' passed');
