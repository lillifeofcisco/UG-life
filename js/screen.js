// Landscape play: full screen + sideways lock on phones, a "turn your phone" note when held upright,
// and a full-screen button. Phones that can't lock (iPhone Safari) just get the note.
let upright=false; // they chose to keep playing upright
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function goLand(){try{
 const el=document.documentElement;if(!el)return;
 const req=el.requestFullscreen||el.webkitRequestFullscreen;
 const lock=()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}};
 try{if(!isFull()&&req){const p=req.call(el,{navigationUI:'hide'});if(p&&p.then)p.then(lock,lock);else lock()}else lock()}catch(e){lock()}
}catch(e){}}
function leaveFull(){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}
function tall(){return innerHeight>innerWidth*1.05}
function checkTurn(){if(typeof touchUI==='undefined')return;
 const show=touchUI&&!upright&&tall()&&(mode==='play'||mode==='pause');
 $('rotOv').classList.toggle('show',show);
 $('fullB').style.display=(mode==='play'&&(document.fullscreenEnabled||document.webkitFullscreenEnabled))?'inline-block':'none';
 $('fullB').textContent=isFull()?'Exit full screen':'Full screen';
}
$('rotGo').addEventListener('click',()=>{goLand();setTimeout(checkTurn,400)});
$('rotNo').addEventListener('click',()=>{upright=true;checkTurn()});
$('fullB').addEventListener('click',()=>{if(isFull())leaveFull();else goLand();setTimeout(checkTurn,400)});
addEventListener('resize',checkTurn);addEventListener('orientationchange',()=>setTimeout(()=>{resize();checkTurn()},250));
try{document.addEventListener('fullscreenchange',checkTurn);document.addEventListener('webkitfullscreenchange',checkTurn)}catch(e){}
// every way into the game goes sideways on a phone
['playB','playFpB','playTopB','lookDone'].forEach(id=>$(id).addEventListener('click',()=>{if(touchUI)goLand();setTimeout(checkTurn,50)}));
if(typeof setInterval==='function')setInterval(()=>{try{checkTurn()}catch(e){}},1000);
