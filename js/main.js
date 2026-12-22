// The game loop. This file loads last and starts the game.

/* ---------- loop ---------- */
addEventListener('resize',()=>{resize();if(bigOpen)drawBig()});resize();renderMoney();
let last=performance.now();
// a saved game shows Continue (this runs after every script, so ST0 from student.js exists)
try{if(done.size||(save.st&&typeof ST0!=='undefined'&&save.st.min!==ST0.min)){$('playB').textContent='Continue ('+fmtM(save.money)+')';$('resetB').style.display='block'}showUndo()}catch(e){console.error(e)}
let errN3=0,errShown=false;
function showErr(where,e){console.error(e);if(errShown)return;errShown=true;const b=$('errBox');if(!b)return;
 b.textContent='Something went wrong ('+where+'): '+(e&&e.message?e.message:String(e))+'. The game is trying to carry on. A screenshot of this helps me fix it.';b.style.display='block';setTimeout(()=>{b.style.display='none'},12000)}
function drop3D(why){if(v3==='fail')return;v3='fail';try{$('c3').style.display='none';ctx.setTransform(1,0,0,1,0,0)}catch(x){}try{toast(why)}catch(x){}}
addEventListener('error',e=>showErr('script',e.error||e.message||e));
addEventListener('unhandledrejection',e=>showErr('script',e.reason));
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(now-last)/1000)||0);last=now;
 try{if(mode==='play')update(dt)}catch(e){showErr('update',e)}
 if(mode==='title'||mode==='arrival'||mode==='classroom')return;
 if(v3==='ready'&&R3){try{render3D();hud3D();errN3=0}catch(e){showErr('3D',e);if(++errN3>20){drop3D("The 3D view stopped working here, so you're on the flat map.");}}}
 if(v3!=='ready'||!R3){try{render()}catch(e){showErr('map',e)}}}
requestAnimationFrame(frame);
paintCover();
load3D();
window.__game={player,veh,MIS,get mis(){return mis},get mode(){return mode},get view(){return view},get v3(){return v3},look,setMin(m){gameMin=m},enterExit,tryStart,get st(){return st},get callWho(){return callWho},get photoOn(){return photoOn},useSpot,nearSpot,allSpots,talkPed,talkTo,pickOpt,closeCard,openPhone,closePhone,drawPhone,answerCall,ringCall,missCall,needTick,npcTick,passTime,snap,cameraOn,postPhoto,book,takeJob,callContact,preorder,askMum,setWp,eatCard,writeExam,haggle,tryOffer,helpCard,feedPosts,rel,NAMED,VENDORS,EXTRA,checkUnlocks,studentChecks,routine,get cardOpts(){return cardOpts},get phApp(){return phApp},save,P,S,B,Z,IN,DOORS,benches,ATMS,interactNow,useE,doAct,sitDown,standUp,goIn,goOut,buy,consume,inv,bagCard,plugIn,unplug,atmMenu,roomDoor,tryJump,wx,setRain,cam3,lookDone,get chg(){return chg},roads,nodes,peds,trees,lamps,setView,onRoad,free,segs,SEC,FT,punch,fighters,offence,secClearAll,buyers,sellCard,buyData,get hs(){return HS()}};
