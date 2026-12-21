// Balme Library: the arch, the courts, the door under the clock tower, the steps and the garden.
// Run from the repo: node tests/balme.test.cjs
const assert=require('node:assert/strict'),{loadGame}=require('./lib/game-vm.cjs');
const g=loadGame();let passed=0;const ok=(n,f)=>{f();passed++;console.log('PASS',n)};
// at(x,z): x from the middle of the front, z from the front wall (minus is inside)
g.run(`globalThis.__at=(x,z)=>blueprint(BK.balme).frame.at(x,z);globalThis.__free=(x,z,r)=>{const p=__at(x,z);return free(p[0],p[1],r||8)};
 // everywhere you can walk from the front door point, on an 8 unit grid within the block
 {const o=__at(-420,-330),S=8,nx=106,ny=96,seen=new Set(),q=[];const add=(i,j)=>{if(i<0||j<0||i>=nx||j>=ny)return;const n=j*nx+i;if(seen.has(n)||!free(o[0]+i*S,o[1]+j*S,7))return;seen.add(n);q.push(n)};
  add(Math.round((P.balme.x-o[0])/S),Math.round((P.balme.y-o[1])/S));for(let a=0;a<q.length;a++){const i=q[a]%nx,j=q[a]/nx|0;add(i+1,j);add(i-1,j);add(i,j+1);add(i,j-1)}
  globalThis.__reach=(x,z)=>{const p=__at(x,z);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(seen.has((Math.round((p[1]-o[1])/S)+j)*nx+Math.round((p[0]-o[0])/S)+i))return true;return false}}`);

ok('you can walk through the arch, and not through the walls beside it',()=>{
 for(const z of[10,-5,-17,-30,-50,-80])assert.ok(g.run(`__free(0,${z})`),'open at '+z);
 for(const x of[-40,40,-60,60,-98,98,-160,160,-234,234])assert.equal(g.run(`__free(${x},-25,4)`),false,'wall at '+x);
});
ok('every court can be reached on foot, and none of the building is hollow',()=>{
 for(const[x,z]of[[0,-60],[-140,-76],[140,-76],[60,-140],[-60,-140],[0,-210],[-140,-226],[140,-226],[-300,-60],[300,-60],[-300,-220],[300,-220]])assert.ok(g.run(`__reach(${x},${z})`),'court at '+[x,z]);
 const bad=g.val(`(()=>{const o=[];for(let x=-340;x<=340;x+=8)for(let z=-276;z<=-4;z+=8)if(__free(x,z,8)&&!__reach(x,z))o.push([x,z]);return o})()`);
 assert.deepEqual(bad,[],'no closed-off pockets');
});
ok('the library door is across the front court, and it takes you in and out',()=>{
 assert.deepEqual(g.val('[DOORS.balme.x,DOORS.balme.y]'),g.val('__at(0,BALME.door)'));
 assert.ok(g.run('__reach(0,BALME.door+14)'));
 g.run('mode="play";player.x=DOORS.balme.ox;player.y=DOORS.balme.oy');assert.equal(g.run('nearBDoor().k'),'balme');
 g.run('player.x=P.balme.x;player.y=P.balme.y');assert.equal(g.run('nearBDoor()'),null,'not from outside the arch');
});
ok('the steps rise evenly from the forecourt to the library floor',()=>{
 const y=g.val('[75,62,55,48,30,5,-20,-60].map(z=>{const p=__at(0,z);return surfaceHeightAt(p[0],p[1])})');
 for(let i=1;i<y.length;i++){assert.ok(y[i]>=y[i-1],y.join(' '));assert.ok(y[i]-y[i-1]<2.5,'no tall step: '+y.join(' '))}
 assert.equal(y.at(-1),g.run('BALME.lift'));
 for(const[x,z]of[[302,1],[0,-281]]){const s=g.val(`[0,1,2].map(i=>{const p=__at(${x},${z}<0?${z}-i*7:${z}+i*7);return surfaceHeightAt(p[0],p[1])})`);assert.ok(s[0]>s[1]&&s[1]>=s[2]&&s[2]<2.5,s.join(' '))}
});
ok('cars stay off the terrace but can still stop close enough to pick up Esi',()=>{
 assert.equal(g.run('__free(0,69,VK.car.wid*.6)'),false);assert.equal(g.run('__free(10,69,VK.okada.wid*.6)'),true,'an okada fits between the posts');
 assert.ok(g.run('__free(0,86,VK.car.wid*.6)')&&g.run('(()=>{const p=__at(0,86);return Math.hypot(p[0]-P.balme.x,p[1]-P.balme.y)<80})()'));
 assert.ok(g.run('BGROUND.height(veh.find(v=>v.kind==="taxi"&&v.parked).x,veh.find(v=>v.kind==="taxi"&&v.parked).y)<1'),'the taxi is in the car park');
});
ok('the garden: the fountain in the middle, four pools you walk between, nothing growing on the paving',()=>{
 assert.equal(g.run('free(FOUNT.x,FOUNT.y,4)'),false);
 for(let k=0;k<4;k++){const a=k*Math.PI/2;assert.equal(g.run(`free(FOUNT.x+Math.sin(${a})*62,FOUNT.y+Math.cos(${a})*62,4)`),false,'pool '+k);assert.ok(g.run(`free(FOUNT.x+Math.sin(${a+Math.PI/4})*62,FOUNT.y+Math.cos(${a+Math.PI/4})*62,8)`),'gap '+k)}
 const own=g.run('BGROUND.trees.length');assert.equal(g.run(`trees.filter(t=>BGROUND.has(t.cx,t.cy)).length`),g.run('BGROUND.trees.filter(([x,z])=>{const p=__at(x,z);return BGROUND.has(p[0],p[1])}).length'));assert.ok(own>6);
 assert.equal(g.run('(()=>{const r=BGROUND.rects;let n=0;for(const q of r)for(let x=q.x;x<=q.x+q.w;x+=6)for(let y=q.y;y<=q.y+q.h;y+=6){if(onRoad(x,y))n++;for(const b of B)if(b.k!=="balme"&&x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)n++}return n})()'),0,'clear of roads and other buildings');
});
ok('there are benches in the front court and by the fountain to sit on',()=>{
 const n=g.val('benches.filter(b=>b.white).map(b=>[b.z,free(seatSpot(b).x+Math.cos(b.a)*14,seatSpot(b).y+Math.sin(b.a)*14,7)])');
 assert.equal(n.length,4);for(const[z,f]of n){assert.equal(z,g.run('BALME.lift'));assert.ok(f,'room to stand up')}
});
console.log(passed+' passed');
