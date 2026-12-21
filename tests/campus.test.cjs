// Runs the real campus traffic (all 14 NPC drivers on the real road map) for a
// while with a few fixed random seeds, and checks that nobody overlaps and
// nobody gets stuck. Usage: node tests/campus.test.cjs [gameDir] [seconds] [seeds]
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seconds=Number(process.argv[3]||60);
// 426 used to leave a car stuck behind the Main Gate trotro; 99 and 5555 used
// to end in head-on stand-offs and a junction that never freed up.
const seeds=(process.argv[4]||'426,99,5555').split(',').map(Number);
// Longest a driver may be held up: waiting to pass a parked car takes 5 s,
// and a stand-off is cleared by backing off, so 20 s means something is wrong.
const MAX_STUCK=20;
const source=name=>fs.readFileSync(path.join(game,'js',name),'utf8');
for(const seed of seeds){
 const ctx=vm.createContext({console,document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({getContext:()=>({})})},Path2D:class{moveTo(){}lineTo(){}},Math:Object.create(Math)});
 let rand=seed;ctx.Math.random=()=>{rand=(rand*16807)%2147483647;return rand/2147483647};
 vm.runInContext(['setup.js','blueprints.js','hill.js','hill-garden.js','balme.js','map.js','vehicles.js'].map(source).join('\n')+'\nconst player={x:-1000,y:-1000},peds=[]; const say=()=>{};\n'+source('world.js').split('{const pl=')[0],ctx);
 const result=vm.runInContext(`
const initial=veh.map(v=>({x:v.x,y:v.y})),far=veh.map(()=>0),still=veh.map(()=>0);
let overlaps=0,maxWait=0,maxStill=0,worst='';
for(let i=0;i<${seconds}*60;i++){
 for(const v of veh)if(v.npc)npcUpdate(v,1/60);
 for(let j=0;j<veh.length;j++){const v=veh[j];far[j]=Math.max(far[j],dist(v,initial[j]));
  if(v.npc){maxWait=Math.max(maxWait,v.wait);
   // Standing still counts every kind of hold-up, including queueing at a junction.
   still[j]=Math.abs(v.spd)<1?still[j]+1/60:0;if(still[j]>maxStill){maxStill=still[j];worst=v.kind+' heading to node '+v.to+' at '+(i/60).toFixed(1)+' s'}}
  for(let k=j+1;k<veh.length;k++)if(trafficOverlap(v.x,v.y,v.a,v,veh[k])>.01)overlaps++}
}
({overlaps,maxWait:+maxWait.toFixed(1),maxStill:+maxStill.toFixed(1),worst,riders:veh.filter(v=>v.npc).map(v=>({kind:v.kind,far:Math.round(far[veh.indexOf(v)]),wait:+v.wait.toFixed(1),spd:Math.round(v.spd)}))})
`,ctx);
 console.log('seed',seed,JSON.stringify({overlaps:result.overlaps,maxWait:result.maxWait,maxStill:result.maxStill,worst:result.worst}));
 assert.equal(result.overlaps,0,`seed ${seed}: NPC traffic footprints overlap`);
 assert.equal(result.riders.length,14,`seed ${seed}: all NPCs spawn`);
 assert.ok(result.riders.every(v=>v.far>100),`seed ${seed}: every vehicle moves at least 100 game units`);
 assert.ok(result.maxWait<MAX_STUCK,`seed ${seed}: a driver was blocked for ${result.maxWait} s`);
 assert.ok(result.maxStill<MAX_STUCK,`seed ${seed}: a driver stood still for ${result.maxStill} s (${result.worst})`);
}
console.log('PASS campus traffic keeps moving');
