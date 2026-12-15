// The game loop. This file loads last and starts the game.

/* ---------- loop ---------- */
addEventListener('resize',()=>{resize();if(bigOpen)drawBig()});resize();renderMoney();
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(mode==='play'||mode==='title')update(dt);
 try{if(view==='fp'&&R3){render3D();fpHud()}else render()}catch(e){console.error(e)}
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.__game={player,veh,MIS,get mis(){return mis},get mode(){return mode},get view(){return view},get v3(){return v3},look,setMin(m){gameMin=m},enterExit,tryStart,save,P,S,B,Z,roads,nodes,peds,trees,lamps,setView,onRoad,free,segs};
