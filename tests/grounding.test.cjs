const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const source=name=>fs.readFileSync(path.join(game,'js',name),'utf8');
const ctx=vm.createContext({console,document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({getContext:()=>({})})},Path2D:class{moveTo(){}lineTo(){}},Math:Object.create(Math)});
let rand=426;ctx.Math.random=()=>{rand=(rand*16807)%2147483647;return rand/2147483647};
vm.runInContext(source('setup.js')+'\n'+source('blueprints.js')+'\n'+source('hill.js')+'\n'+source('hill-garden.js')+'\n'+source('balme.js')+'\n'+source('map.js'),ctx);
const result=vm.runInContext(`
const road=segs.find(s=>s.r.n==='N4 Legon Road'),dx=road.b.x-road.a.x,dy=road.b.y-road.a.y,len=Math.hypot(dx,dy);
const mid={x:(road.a.x+road.b.x)/2,y:(road.a.y+road.b.y)/2};
const curb={x:mid.x-dy/len*(road.w/2+4),y:mid.y+dx/len*(road.w/2+4)};
let grass=null;for(let x=250;x<W&&!grass;x+=80)for(let y=250;y<H&&!grass;y+=80)if(free(x,y,6)&&surfaceHeightAt(x,y)===0)grass={x,y};
let field=null;for(const z of Z.filter(q=>q.t==='field'))for(let x=z.x+4;x<z.x+z.w-4&&!field;x+=8)for(let y=z.y+4;y<z.y+z.h-4&&!field;y+=8)if(surfaceHeightAt(x,y)===1.4)field={x,y};
campusPath=[{x:500,y:500},{x:700,y:500}];
// Legon Hill: open lawn, paving and hillside away from roads and the footway stand at the height of the land
const hill=[];for(let x=WX+40;x<1540;x+=37)for(let y=HY-900;y<HY+900;y+=53)if(!onRoad(x,y,9)&&segDist(x,y,{a:campusPath[0],b:campusPath[1]})>20&&!Z.some(z=>x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h))hill.push([x,y,surfaceHeightAt(x,y),landH(x,y)]);
const pool=ZK.pool,track=ZK.warmup,stadium=ZK.stadium;
({road:surfaceHeightAt(mid.x,mid.y),kerb:surfaceHeightAt(curb.x,curb.y),grass:grass&&surfaceHeightAt(grass.x,grass.y),
 hillPoints:hill.length,hillTop:Math.max(...hill.map(q=>q[2])),hillWrong:hill.filter(q=>q[2]!==q[3]).slice(0,5),field:field&&surfaceHeightAt(field.x,field.y),pool:surfaceHeightAt(pool.x+pool.w/2,pool.y+pool.h/2),poolBottom:POOL.water-poolDepthAt(pool.x+pool.w/2,pool.y+pool.h/2),
 poolDeck:surfaceHeightAt(pool.x-4,pool.y+pool.h/2),trackInner:surfaceHeightAt(track.x+track.w/2,track.y+track.h/2),
 trackOuter:surfaceHeightAt(track.x+4,track.y+track.h/2),stadiumPitch:surfaceHeightAt(stadium.x+stadium.w/2,stadium.y+stadium.h/2),
 path:surfaceHeightAt(600,500),pathEdge:surfaceHeightAt(600,516)})
`,ctx);
assert.equal(result.road,1.3,'road surface matches rendered asphalt');
assert.equal(result.kerb,.7,'roadside kerb has its own surface height');
assert.equal(result.grass,0,'grass remains at ground-plane height');
assert.ok(result.hillPoints>1000&&result.hillTop>300,'Legon Hill was sampled up to the Great Hall');
assert.equal(JSON.stringify(result.hillWrong),'[]','the ground on Legon Hill is at the height of the land');
assert.equal(result.field,1.4,'raised outdoor field matches its rendered top');
assert.equal(result.pool,result.poolBottom,'inside the pool the ground is the tiled floor under the water');
assert.ok(result.pool<-20,'the pool goes down into the ground');
assert.equal(result.poolDeck,1.3,'pool surround matches its rendered deck');
assert.equal(result.trackInner,1.7,'athletic track field matches its rendered top');
assert.equal(result.trackOuter,1.3,'athletic track matches its rendered top');
assert.equal(result.stadiumPitch,1.7,'stadium pitch matches its rendered surface');
assert.equal(result.path,.8,'walkway matches its rendered paving');
assert.equal(result.pathEdge,.63,'walkway edge matches its rendered verge');
const extractFunction=(text,name,next)=>{const start=text.indexOf('function '+name),end=text.indexOf('function '+next,start);return start<0||end<0?'':text.slice(start,end).trim()};
const zAtDefinition=extractFunction(source('interact.js'),'zAt(x,y)','inCollide(o,r)');
const jumpDefinition=extractFunction(source('physics.js'),'tryJump()','footPhysics(dt,dirx');
assert.ok(zAtDefinition&&jumpDefinition,'ground and jump functions are available');
ctx.INX=10000;
ctx.testHall={k:'hall',o:{x:10000,y:200},L:{up:{y:244,z:40,sx:448,sw:104,sy0:420,sy1:252}}};
ctx.testMall={k:'mall',o:{x:11000,y:900},L:{}};
ctx.inRoom=(x,y)=>x>=10000&&x<10560&&y>=200&&y<640?ctx.testHall:x>=11000&&x<11680&&y>=900&&y<1380?ctx.testMall:null;
vm.runInContext(zAtDefinition+'\n'+jumpDefinition,ctx);
const indoors=vm.runInContext(`({
 lower:zAt(10020,500),upper:zAt(10020,400),
 firstStep:zAt(10450,613),lastStep:zAt(10450,459),
 besideStairs:zAt(10020,613),mall:zAt(11020,920)
})`,ctx);
assert.equal(indoors.lower,.8,'indoor ground floor matches the rendered room floor');
assert.equal(indoors.upper,40,'hall upper floor matches its rendered elevation');
assert.ok(Math.abs(indoors.firstStep-40/12)<1e-8,'first stair tread uses its rendered height');
assert.ok(Math.abs(indoors.lastStep-40)<1e-8,'top stair tread meets the upper floor');
assert.equal(indoors.besideStairs,.8,'hall floor beside the stairs stays at ground-floor height');
assert.equal(indoors.mall,.8,'non-hall indoor floors are grounded too');
const roadPoint=vm.runInContext(`({x:segs[0].a.x,y:segs[0].a.y})`,ctx);
vm.runInContext(`player={x:${roadPoint.x},y:${roadPoint.y},z:1.3,vz:0};st={sta:30};mode='play';photoOn=false;burst=()=>{};toast=()=>{};tryJump()`,ctx);
const jump=vm.runInContext(`({z:player.z,vz:player.vz,floor:zAt(player.x,player.y)})`,ctx);
assert.equal(jump.z,jump.floor+.6,'jump starts relative to the elevated road surface');
assert.equal(jump.vz,98,'jump velocity is preserved on elevated surfaces');
vm.runInContext('tryJump()',ctx);
assert.equal(vm.runInContext('player.z',ctx),jump.z,'jump cannot retrigger before landing');
console.log(JSON.stringify(result));
