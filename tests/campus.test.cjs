const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const game=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const seconds=Number(process.argv[3]||60);
const source=name=>fs.readFileSync(path.join(game,'js',name),'utf8');
const ctx=vm.createContext({console,document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({getContext:()=>({})})},Path2D:class{moveTo(){}lineTo(){}},Math:Object.create(Math)});
let rand=426;ctx.Math.random=()=>{rand=(rand*16807)%2147483647;return rand/2147483647};
vm.runInContext(['setup.js','map.js','vehicles.js'].map(source).join('\n')+'\nconst player={x:-1000,y:-1000},peds=[]; const say=()=>{};\n'+source('world.js').split('{const pl=')[0],ctx);
const result=vm.runInContext(`
const initial=veh.map(v=>({x:v.x,y:v.y})),far=veh.map(()=>0);
let overlaps=0,maxWait=0;
for(let i=0;i<${seconds}*60;i++){
 for(const v of veh)if(v.npc)npcUpdate(v,1/60);
 for(let j=0;j<veh.length;j++){const v=veh[j];far[j]=Math.max(far[j],dist(v,initial[j]));maxWait=Math.max(maxWait,v.wait);for(let k=j+1;k<veh.length;k++)if(trafficOverlap(v.x,v.y,v.a,v,veh[k])>.01)overlaps++}
}
({overlaps,maxWait,riders:veh.filter(v=>v.npc).map(v=>({kind:v.kind,far:Math.round(far[veh.indexOf(v)]),wait:+v.wait.toFixed(1),spd:Math.round(v.spd)}))})
`,ctx);
console.log(JSON.stringify(result,null,2));assert.equal(result.overlaps,0,'NPC traffic footprints overlap');assert.equal(result.riders.length,14,'all NPCs spawn');assert.ok(result.riders.every(v=>v.far>100),'every vehicle moves at least 100 game units');
