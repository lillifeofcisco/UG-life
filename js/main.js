// The game loop. This file loads last and starts the game.

/* ---------- loop ---------- */
addEventListener('resize',()=>{resize();if(bigOpen)drawBig()});resize();renderMoney();
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(mode==='play'||mode==='title')update(dt);
 try{if(v3==='ready'&&R3){render3D();hud3D()}else render()}catch(e){console.error(e)}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
load3D();
window.__game={player,veh,MIS,get mis(){return mis},get mode(){return mode},get view(){return view},get v3(){return v3},look,setMin(m){gameMin=m},enterExit,tryStart,get st(){return st},get callWho(){return callWho},get photoOn(){return photoOn},useSpot,nearSpot,allSpots,talkPed,talkTo,pickOpt,closeCard,openPhone,closePhone,drawPhone,answerCall,ringCall,missCall,needTick,npcTick,passTime,snap,cameraOn,postPhoto,book,takeJob,callContact,preorder,askMum,setWp,eatCard,writeExam,haggle,tryOffer,helpCard,feedPosts,rel,NAMED,VENDORS,EXTRA,checkUnlocks,studentChecks,routine,get cardOpts(){return cardOpts},get phApp(){return phApp},save,P,S,B,Z,IN,DOORS,benches,ATMS,interactNow,useE,doAct,sitDown,standUp,goIn,goOut,buy,consume,inv,bagCard,plugIn,unplug,atmMenu,roomDoor,tryJump,wx,setRain,cam3,lookDone,get chg(){return chg},roads,nodes,peds,trees,lamps,setView,onRoad,free,segs};
