const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=readFileSync(path.join(__dirname,'../js/vehicles.js'),'utf8');
const context=vm.createContext({console});
vm.runInContext(`
const roads=[{pts:[{x:0,y:100},{x:1400,y:100}],w:76}];
const pick=a=>a[0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(t,a)=>Math.atan2(Math.sin(t-a),Math.cos(t-a));
const free=()=>true,onRoad=(x,y,p=0)=>Math.abs(y-100)<=38+p;
const player={x:9000,y:9000},peds=[];
const say=()=>{};
`+src+`
function rider(x,y,dir,kind='okada'){
 const v=addVeh(kind,x,y,dir>0?0:Math.PI,'orange',true);
 v.from=dir>0?0:1;v.to=1-v.from;v.lw=76;v.cruise=90;return v;
}
function tick(n=1,dt=.025){for(let i=0;i<n;i++){for(const v of veh)if(v.npc)npcUpdate(v,dt);for(let j=0;j<veh.length;j++)for(let k=j+1;k<veh.length;k++){
 const v=veh[j],o=veh[k];if(trafficOverlap(v.x,v.y,v.a,v,o)>0.001)throw Error('overlap at frame '+i+' '+JSON.stringify([v,o]));}}}
function reset(){veh.length=0;peds.length=0;player.x=9000;player.y=9000;player.veh=null}
`,context);
function run(code){return vm.runInContext(code,context)}
function scenario(name,code){run('reset();');assert.ok(run(code),name);console.log('PASS',name)}
scenario('normal opposing lanes',`{const a=rider(400,122,1),b=rider(700,78,-1);tick(220);a.x>700&&b.x<400}`);
scenario('opposing riders initially on same centreline',`{const a=rider(400,100,1),b=rider(470,100,-1);tick(240);a.x>470&&b.x<400}`);
scenario('stationary NPC and safe same-direction pass',`{const o=rider(500,122,1);o.cruise=0;const a=rider(440,122,1);tick(400);a.x>550&&o.npc&&!o.parked}`);
scenario('parked bike and safe pass',`{const o=addVeh('okada',500,122,0,'red',false),a=rider(440,122,1);o.parked=true;tick(400);a.x>550&&o.parked&&!o.npc}`);
scenario('parked bike waits five seconds before passing',`{const o=addVeh('okada',500,122,0,'red',false),a=rider(440,122,1);o.parked=true;tick(140);const waited=!a.pass&&a.x<o.x&&a.blockedFor<5;tick(260);waited&&a.x>550&&o.parked}`);
scenario('player on road is never forced through',`{player.x=495;player.y=122;const a=rider(440,122,1);tick(400);a.x<480&&a.spd<8}`);
scenario('same-direction following without clipping',`{const a=rider(400,122,1),b=rider(470,122,1);b.cruise=45;tick(220);a.x>470&&b.x>a.x}`);
scenario('parked blocker plus approaching oncoming car',`{const o=addVeh('car',510,122,0,'red',false),a=rider(440,122,1),b=rider(710,78,-1,'car');o.parked=true;let passedA=false,passedB=false;for(let i=0;i<500;i++){tick();passedA||=a.x>550;passedB||=b.x<440}passedA&&passedB}`);
scenario('pedestrian remains protected after long wait',`{peds.push({x:495,y:122});const a=rider(440,122,1);tick(400);a.x<480&&a.spd<8}`);
scenario('opposing riders on a centreline at max game frame delta',`{const a=rider(400,100,1),b=rider(470,100,-1);tick(150,.05);a.x>470&&b.x<400}`);
scenario('same-direction moving traffic cannot be classified as parked',`{const a=rider(400,122,1),b=rider(470,122,1);b.cruise=25;tick(240);b.npc&&a.x<b.x}`);
// Deadlock regressions (Dec 21): each of these used to stall for good.
scenario('car the player left in the lane is passed',`{const o=addVeh('car',500,122,0,'red',false),a=rider(440,122,1,'car');let p=false;for(let i=0;i<500;i++){tick();p||=a.x>560}p&&!o.npc&&Math.abs(o.x-500)<1}`);
scenario('two trotros meet on a narrow road',`{const a=rider(300,114,1,'trotro'),b=rider(700,86,-1,'trotro');a.lw=b.lw=60;let pa=false,pb=false;for(let i=0;i<300;i++){tick();pa||=a.x>700;pb||=b.x<300}pa&&pb}`);
// A player crash can leave two NPCs overlapping. They must be able to drive
// apart instead of each treating the other as a wall for ever.
function crashScenario(name,code){run('reset();');assert.ok(run(`{${code};let pa=false,pb=false;for(let i=0;i<400;i++){for(const v of veh)npcUpdate(v,.025);pa||=a.x>600;pb||=b.x>600||b.x<300}pa&&pb&&trafficOverlap(a.x,a.y,a.a,a,b)===0}`),name);console.log('PASS',name)}
crashScenario('cars left overlapping in one lane drive apart',`const a=rider(440,122,1,'car'),b=rider(472,124,1,'car')`);
crashScenario('oncoming cars left overlapping drive apart',`const a=rider(440,112,1,'car'),b=rider(470,90,-1,'car')`);
