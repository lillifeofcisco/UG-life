// Loads the game's own scripts into a Node vm with a stub page, so state logic
// (stats, phone apps, interactions, missions) can be tested without a browser.
//
//   const {loadGame}=require('./lib/game-vm.cjs');
//   const g=loadGame({save:{money:80,done:[]}});
//   g.run('addSt({hun:-10}); st.hun')
//
// opts: save (object written as the stored save), rawSave (the stored string as-is),
// seed (for Math.random, so haggling, tips and exam scores repeat).
//
// Every script listed in index.html loads in order, except main.js (the frame loop)
// and vendor/three.min.js (the 3D view needs WebGL and is never started here).
// Nothing in the game is changed: the stub page answers every DOM call with a
// harmless object, and toast(), banner() and setTimeout() are recorded so tests can
// read what the player would have seen and run delayed callbacks (fades) on demand.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..','..');

// A do-anything stand-in for DOM elements, canvases and contexts.
function stub(){
 const f=function(){};
 return new Proxy(f,{
  get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(!(k in t))t[k]=stub();return t[k]},
  set(t,k,v){t[k]=v;return true},
  apply(){return stub()},
  construct(){return stub()}
 })
}

function gameFiles(){
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 return [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>f!=='js/main.js')
}

let cached=null;
function loadGame(opts={}){
 const store={};
 if(opts.save!==undefined)store.legonlife1=JSON.stringify(opts.save);
 if(opts.rawSave!==undefined)store.legonlife1=opts.rawSave;
 const timers=[];
 let seedR=opts.seed||12345;
 const math=Object.create(Math);
 math.random=()=>{seedR=(seedR*16807)%2147483647;return (seedR-1)/2147483646};
 const ctx={
  console,JSON,Date,Math:math,
  setTimeout:(fn,ms)=>{timers.push({fn,ms:ms||0});return timers.length},clearTimeout(){},
  requestAnimationFrame(){},cancelAnimationFrame(){},performance:{now:()=>0},
  localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]}},
  innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},removeEventListener(){},
  navigator:{userAgent:'node',maxTouchPoints:0},matchMedia:()=>({matches:false,addEventListener(){},addListener(){}}),
  document:stub(),Path2D:class{moveTo(){}lineTo(){}closePath(){}rect(){}arc(){}quadraticCurveTo(){}bezierCurveTo(){}},
  Image:class{},location:{reload(){},search:'',hash:''},screen:stub()
 };
 ctx.window=ctx;ctx.top=ctx;
 vm.createContext(ctx);
 if(!cached)cached=gameFiles().map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n;\n');
 vm.runInContext(cached,ctx,{filename:'legon-life-game.js'});
 const run=code=>vm.runInContext(code,ctx);
 // record what the player is told
 const toasts=[],banners=[];
 ctx.__toasts=toasts;ctx.__banners=banners;
 run(`toast=t=>{__toasts.push(String(t))};banner=(h,p,fail)=>{__banners.push({h:String(h),p:String(p),fail:!!fail})};mode='play';`);
 // Runs every pending setTimeout callback, including ones they schedule (fade() nests two).
 function flush(limit=50){let n=0;while(timers.length&&n<limit){const t=timers.shift();t.fn();n++}return n}
 // Plays out the player's current timed action (doAct chains such as pay, take, eat)
 // and any fades it starts, as the frame loop would. Returns the seconds it took.
 function settle(maxSeconds=60,dt=.1){let t=0;
  for(;t<maxSeconds;t+=dt){flush();if(!run('player.act')&&!timers.length)break;run('actTick('+dt+')')}
  flush();return Math.round(t*10)/10}
 // Like run(), but copies the result out of the game's realm, for deepEqual.
 const val=code=>{const j=run('JSON.stringify('+code+')');return j===undefined?undefined:JSON.parse(j)};
 return {ctx,run,val,store,toasts,banners,timers,flush,settle,
  saved:()=>store.legonlife1?JSON.parse(store.legonlife1):null,
  lastToast:()=>toasts[toasts.length-1]}
}

module.exports={loadGame,root};
