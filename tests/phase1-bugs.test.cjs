// Regression tests for the Phase 1 bug fixes: Return to title, photos in third person,
// campus footway grounding, the player's backpack in 2D, a full bag, mission-cost
// messages, the phone's battery, the graphics button label and .gitignore.
// Run from the repo: node tests/phase1-bugs.test.cjs
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const js=name=>read('js/'+name);
// slice "function name..." up to the next "function next" in a source file
const fnSrc=(text,name,next)=>{const a=text.indexOf('function '+name);const b=next?text.indexOf('function '+next,a+1):text.indexOf('\n',a);
 assert.ok(a>=0&&b>a,'found '+name);return text.slice(a,b)};
let passed=0;const ok=(name,f)=>{f();passed++;console.log('PASS',name)};

// A forgiving fake DOM element: remembers listeners, classes, styles and text.
function fakeDoc(){const els={};
 const el=id=>els[id]||(els[id]={id,on:{},style:{},dataset:{},textContent:'',innerHTML:'',
  classList:{s:new Set(),add(c){this.s.add(c)},remove(c){this.s.delete(c)},contains(c){return this.s.has(c)}},
  addEventListener(t,f){(this.on[t]||(this.on[t]=[])).push(f)},click(){(this.on.click||[]).forEach(f=>f({stopPropagation(){}}))}});
 return {els,el,document:{getElementById:el}}}

/* 1. #backTitle returns to the title screen */
ok('Return to title button is wired and leaves play cleanly',()=>{
 assert.match(read('index.html'),/id="backTitle"/);
 const d=fakeDoc(),toasts=[];
 const c=vm.createContext({console,document:d.document,toasts});
 vm.runInContext(`const $=id=>document.getElementById(id);
  let mode='pause',mis=null,gfx='high',save={money:12.5,done:[]},persisted=0,painted=0;const done=new Set(),keys={w:true},held={run:true},MIS=[],veh=[],peds=[];
  const player={x:0,y:0};function persist(){persisted++}function paintCover(){painted++}function toast(t){toasts.push(t)}
  const fmtM=v=>'GH₵'+(+v).toFixed(2);function setGfx(){}function busy(){return false}function cardHTML(){return''}
  let bigOpen=true;function toggleMap(){bigOpen=!bigOpen}`,c);
 vm.runInContext(js('actions.js'),c);
 vm.runInContext(`mis={m:{id:'x',steps:[{}]},i:0,t:9,veh:null,pax:0};$('pauseOv').classList.add('show');$('stats').classList.add('show')`,c);
 d.el('backTitle').click();
 const r=vm.runInContext(`({mode,mis,persisted,painted,keyW:keys.w,run:held.run,bigOpen})`,c);
 assert.equal(r.bigOpen,false,'full map closed');
 assert.equal(r.mode,'title');assert.equal(r.mis,null,'mission dropped');assert.ok(r.persisted>0,'game saved');assert.ok(r.painted>0,'cover painted');
 assert.equal(r.keyW,false,'held keys released');assert.equal(r.run,false);
 assert.ok(d.el('title').classList.contains('show'),'title shown');
 assert.ok(!d.el('pauseOv').classList.contains('show'),'pause closed');
 assert.ok(!d.el('stats').classList.contains('show'),'stats hidden');
 for(const id of['phoneB','viewB','btns','holdP'])assert.equal(d.el(id).style.display,'none',id+' hidden');
 assert.match(d.el('playB').textContent,/^Continue \(GH₵12\.50\)/);
 assert.equal(d.el('resetB').style.display,'block');
});

/* 2. snap() photographs the 3D view in every camera, not only first person */
ok('snap() uses the 3D view in third-person and top cameras',()=>{
 const phone=js('phone.js');const src=fnSrc(phone,'snap()','inFrame()');
 for(const view of['tp','top','fp']){
  const c=vm.createContext({console,out:{},setTimeout:()=>0});
  vm.runInContext(`let view='${view}',v3='ready',photo=null,gameMin=0;const player={x:0,y:0};
   const R3={domElement:{tag:'webgl',width:800,height:600}},cv={tag:'flat',width:800,height:600};
   let r3=0,r2=0;function render3D(){r3++}function render(){r2++}
   const document={createElement:()=>({getContext:()=>({drawImage(s){out.src=out.src||s.tag}}),toDataURL:()=>'data:'})};
   function nearPlace(){return null}function toast(t){out.err=t}function $(){return{classList:{add(){},remove(){}}}}
   function tone(){}function cameraOff(){}function openPhone(a){out.opened=a}
   ${src}; snap(); out.r3=r3; out.r2=r2;`,c);
  assert.equal(c.out.err,undefined,view+': no camera error');
  assert.equal(c.out.src,'webgl',view+': photo taken from the 3D canvas');
  assert.equal(c.out.r3,1);assert.equal(c.out.r2,0);assert.equal(c.out.opened,'photo');
 }
 // flat-map fallback still works
 const c=vm.createContext({console,out:{},setTimeout:()=>0});
 vm.runInContext(`let view='tp',v3='fail',photo=null,gameMin=0;const player={x:0,y:0};const R3=null,cv={tag:'flat',width:800,height:600};
  function render3D(){out.bad=1}function render(){}const document={createElement:()=>({getContext:()=>({drawImage(s){out.src=out.src||s.tag}}),toDataURL:()=>'data:'})};
  function nearPlace(){return null}function toast(){}function $(){return{classList:{add(){},remove(){}}}}function tone(){}function cameraOff(){}function openPhone(){}
  ${src}; snap();`,c);
 assert.equal(c.out.src,'flat');assert.equal(c.out.bad,undefined);
});

/* 3. Walkway grounding reads the real campus footway (campusPath), not the missing `trail` */
ok('surfaceHeightAt() grounds the player on the real campus footway',()=>{
 assert.doesNotMatch(js('map.js'),/\btrail\b/,'map.js no longer refers to trail');
 const ctx=vm.createContext({console,document:{getElementById:()=>({getContext:()=>({})}),createElement:()=>({getContext:()=>({})})},Path2D:class{moveTo(){}lineTo(){}}});
 vm.runInContext(js('setup.js')+'\n'+js('blueprints.js')+'\n'+js('hill.js')+'\n'+js('hill-garden.js')+'\n'+js('balme.js')+'\n'+js('map.js'),ctx);
 // the footway definition from campus-art.js (first lines, before any drawing code)
 const art=js('campus-art.js');vm.runInContext(art.slice(0,art.indexOf('function campusPathAt')),ctx);
 const r=vm.runInContext(`let hit=null;for(let i=1;i<campusPath.length&&!hit;i++){const a=campusPath[i-1],b=campusPath[i];
   for(let t=.1;t<.9&&!hit;t+=.1){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(!onRoad(x,y,9))hit={x,y}}}
   let n=0,bad=[];for(let i=1;i<campusPath.length;i++){const a=campusPath[i-1],b=campusPath[i];
   for(let t=0;t<1;t+=.05){const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;if(onRoad(x,y,9))continue;n++;if(surfaceHeightAt(x,y)!==landH(x,y)+.8)bad.push([x,y])}}
   ({hit,h:hit&&surfaceHeightAt(hit.x,hit.y)-landH(hit.x,hit.y),n,bad:bad.length})`,ctx);
 assert.ok(r.hit,'found a footway point away from roads');
 assert.ok(Math.abs(r.h-.8)<1e-9,'footway surface matches its rendered paving');
 assert.ok(r.n>100,'sampled the whole footway');
 assert.equal(r.bad,0,'every off-road footway point (including across the hill) is at paving height');
});

/* 4. The player's backpack is drawn in 2D (st.bag was never set, so it vanished) */
ok('player backpack is drawn on the flat map',()=>{
 const fills=[];
 const g=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>{},set:(t,k,v)=>{if(k==='fillStyle')fills.push(v);t[k]=v;return true}});
 const c=vm.createContext({console,ctx:g,fills,tNow:0,document:{getElementById:()=>null}});
 const setup=js('setup.js');
 vm.runInContext(setup.split('\n').filter(l=>/^function (shade|rr|ellipse|len)\(|^const (rr|ellipse|len|clamp)=/.test(l)).join('\n'),c);
 vm.runInContext(`const T={};let st={};const save={look:null};function $(){return{addEventListener(){},classList:{add(){},remove(){}},style:{}}}`+'\n'+js('body.js'),c);
 vm.runInContext(`if(typeof rr==='undefined')globalThis.rr=()=>{};if(typeof ellipse==='undefined')globalThis.ellipse=()=>{};
  if(typeof len==='undefined')globalThis.len=(a,l)=>Math.cos(a)*l;
  globalThis.player={x:0,y:0,a:0,look:{...randLook(rngOf(5),'m'),bag:'backpack',bagCol:'#abcdef'}};
  player.anim=newAnim();animBody(player,.016);drawBody2D(player,true)`,c);
 assert.ok(fills.includes('#abcdef'),'backpack colour painted for the player');
});

/* 5. A full bag never makes an item disappear */
ok('stash() with a full bag consumes the item instead of losing it',()=>{
 const inter=js('interact.js');
 const src=['inv()','addItem(it)','stashFull(it)','stash(it)'].map((n,i,a)=>fnSrc(inter,n)).join('\n');
 const c=vm.createContext({console});
 vm.runInContext(`let st={inv:[]},cap=2,eaten=[],toasts=[],acts=[];const player={hold:{k:'food',n:'Waakye'}};
  function bagCap(){return cap}function bagPill(){}function toast(t){toasts.push(t)}const sfx={zip(){}};
  function consume(it){eaten.push(it.n);player.hold={k:'food',n:it.n}}
  function doAct(k,d,o){acts.push(k);if(o&&o.fn)o.fn()}
  ${src}`,c);
 const r=vm.runInContext(`stash({n:'Waakye',h:30});stash({n:'Pie',h:10});const before=st.inv.length;
  stash({n:'Kelewele',h:20,dr:false});
  ({before,after:st.inv.map(i=>i.n),eaten:[...eaten],toasts:[...toasts]})`,c);
 assert.equal(r.before,2);assert.deepEqual([...r.after],['Waakye','Pie'],'bag unchanged when full');
 assert.deepEqual([...r.eaten],['Kelewele'],'item eaten instead of vanishing');
 assert.ok(r.toasts.some(t=>/bag is full/i.test(t)));
 // bag fills up during the bag-off animation: still not lost
 const r2=vm.runInContext(`st.inv=[{n:'A'}];eaten.length=0;doAct=(k,d,o)=>{acts.push(k);if(k==='bagoff')st.inv.push({n:'B'});if(o&&o.fn)o.fn()};
  stash({n:'Malt',dr:true});({inv:st.inv.map(i=>i.n),eaten:[...eaten]})`,c);
 assert.deepEqual([...r2.inv],['A','B']);assert.deepEqual([...r2.eaten],['Malt']);
});

/* 6. Not enough MoMo for a mission step: one message, not one every frame */
ok('mission-cost warning is not repeated every frame',()=>{
 const d=fakeDoc(),toasts=[];
 const c=vm.createContext({console,document:d.document,toasts});
 vm.runInContext(`const $=id=>document.getElementById(id);
  let mode='play',mis=null,gfx='high',save={money:2,done:[]};const done=new Set(),keys={},held={},veh=[],peds=[];
  const player={x:0,y:0};function persist(){}function paintCover(){}function toast(t){toasts.push(t)}function banner(){}const sfx={lose(){},win(){},coin(){}};
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let spent=0;function cash(v){save.money+=v;spent+=v}
  const fmtM=v=>'GH₵'+(+v).toFixed(2);function setGfx(){}function busy(){return false}function cardHTML(){return''}
  const MIS=[{id:'m',name:'Test',col:'#fff',time:999,steps:[{to:{x:0,y:0},cost:5,text:'Pay'},{to:{x:999,y:999},text:'Next'}]}];`,c);
 vm.runInContext(js('actions.js'),c);
 vm.runInContext(`mis={m:MIS[0],i:0,t:999,veh:null,pax:0};for(let i=0;i<120;i++)misUpdate(1/60)`,c);
 assert.equal(toasts.filter(t=>/You need/.test(t)).length,1,'one warning over 2 seconds');
 vm.runInContext(`for(let i=0;i<120;i++)misUpdate(1/60)`,c);
 assert.equal(toasts.filter(t=>/You need/.test(t)).length,2,'reminded again after 3 seconds');
 assert.equal(vm.runInContext('mis.i',c),0,'step not advanced without money');
 vm.runInContext(`save.money=20;misUpdate(1/60)`,c);
 assert.equal(vm.runInContext('mis.i',c),1,'step advances once you can pay');assert.equal(vm.runInContext('spent',c),-5);
});

/* 7. The phone's status bar shows the real battery */
ok('phone status bar shows the real battery level',()=>{
 const phone=js('phone.js');
 const c=vm.createContext({console});
 vm.runInContext(`let st={bat:37},chg=null,gameMin=600;function hm(){return '10:00'}`+'\n'+fnSrc(phone,'batText()','statusBar()')+fnSrc(phone,'statusBar()','appView()'),c);
 assert.match(vm.runInContext('statusBar()',c),/· 37%</);
 vm.runInContext('st.bat=99.6;gameMin=1300',c);assert.match(vm.runInContext('statusBar()',c),/· 100%</);
 vm.runInContext('chg={x:0,y:0};st.bat=12',c);assert.match(vm.runInContext('statusBar()',c),/· ⚡12%</,'charging shows a bolt');
 vm.runInContext('chg=null;st={}',c);assert.match(vm.runInContext('statusBar()',c),/· 82%</,'new game shows the starting charge');
});

/* 8. The graphics button matches the saved setting when the game loads */
ok('#gfxB label matches the saved graphics setting',()=>{
 const v=js('view3d.js');const line=v.split('\n').find(l=>l.startsWith('let gfx='));
 const src=line+'\n'+v.slice(v.indexOf('function gfxLabel'),v.indexOf('function load3D'));
 for(const [saved,label] of[['low','Graphics: Low'],['high','Graphics: High'],[null,'Graphics: High']]){
  const b={textContent:'Graphics: High'};const store={legonlife_gfx:saved};
  const c=vm.createContext({console,document:{getElementById:id=>id==='gfxB'?b:null},
   window:{localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}}}});
  vm.runInContext('let R3=null;'+src,c);
  assert.equal(b.textContent,label,'saved '+saved);
  vm.runInContext(`setGfx('${saved==='low'?'high':'low'}')`,c);
  assert.equal(b.textContent,saved==='low'?'Graphics: High':'Graphics: Low','after toggling');
 }
});

/* 9. .gitignore covers the single-file build output */
ok('.gitignore ignores the single-file build',()=>{
 const out=read('tools/make-single-file.js').match(/writeFileSync\(path\.join\(root,'([^']+)'\)/)[1];
 const ignored=read('.gitignore').split(/\r?\n/).map(s=>s.trim());
 assert.ok(ignored.includes(out),out+' is ignored');
});

console.log(passed+' Phase 1 regression checks passed');
