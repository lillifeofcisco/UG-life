// Controls: keyboard, mouse, touch joystick and on-screen buttons.

/* ---------- input ---------- */
// A clicked button keeps the browser's focus, and Enter would then press it again. So let go
// of it after a mouse or touch click, or once you play on with another key. A button reached
// with Tab keeps focus, and Enter or Space presses only that button.
addEventListener('click',e=>{const b=e.detail>0&&e.target.closest&&e.target.closest('button');if(b)b.blur()},true);
function focusedBtn(){const b=document.activeElement;return b&&b.tagName==='BUTTON'?b:null}
addEventListener('keydown',e=>{if(!e.key)return;const k=e.key.toLowerCase(),fb=focusedBtn();
 if(fb){if(k==='enter'||k===' ')return;if(mode==='play'&&k!=='tab'&&k!=='shift')fb.blur()}
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(!keys[k])press(k);keys[k]=true});
addEventListener('keyup',e=>{if(e.key)keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;held.run=held.block=false});
function press(k){audio();if(bigOpen){if(k==='m'||k==='escape')toggleMap();return}
 if(mode==='look'){if(k==='escape'||k==='enter')lookDone();return}
 if(mode==='actCard'){if(/^[1-9]$/.test(k))pickOpt(+k-1);else if(k==='escape')closeCard();return}
 if(mode==='phone'){if(k==='escape'||k==='backspace')phBack();else if(k==='q')closePhone();return}
 if(photoOn){if(k===' '||k==='enter'||k==='f')snap();else if(k==='escape'||k==='q')cameraOff();return}
 if(mode==='play'&&callWho){if(k==='y'){answerCall();return}if(k==='n'){declineCall();return}}
 if(mode==='misCard'){if(k==='enter'||k==='f'){$('goB').click()}else if(k==='escape')$('noB').click();return}
 if(mode==='title'){if($('resetOv').classList.contains('show')){if(k==='escape')closeReset();return}if(k==='enter')$('playB').click();return}
 if(mode==='pause'){if(k==='escape'||k==='p')resume();return}
 if(k==='e')useE();else if(k===' '&&!player.veh)tryJump();else if(k==='b')bagCard();else if(k==='f'||k==='enter')tryStart();else if(k==='r')punch();else if(k==='h')honk();else if(k==='m')toggleMap();else if(k==='v')toggleView();else if(k==='q')openPhone();else if(k==='escape'||k==='p')openPause()}
// E (or the GET IN button): get in or out, or do whatever is in front of you
function useE(){if(mode!=='play'||busy())return;if(player.veh)return enterExit();const a=interactNow(),nv=player.ins?null:nearVeh();if(a&&!(nv&&dist(nv,player)<40))return a.fn();if(player.pose)return standUp();enterExit()}
const v3on=()=>v3==='ready';
function kb(){let x=0,y=0;if(keys.a||keys.arrowleft)x--;if(keys.d||keys.arrowright)x++;if(keys.w||keys.arrowup)y--;if(keys.s||keys.arrowdown)y++;return{x,y}}
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play')return;
 if((view==='fp'||view==='tp')&&v3on()&&!look.on&&(e.pointerType==='mouse'||e.clientX>vw*.45)){look.on=true;look.id=e.pointerId;look.lx=e.clientX;look.ly=e.clientY;return}
 if(joy.on)return;if(e.clientX>vw*.6&&e.pointerType!=='mouse')return;
 joy.on=true;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=joy.m=0;const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.style.display='block';$('knob').style.transform='';$('joyHint').style.display='none'});
addEventListener('pointermove',e=>{
 if(look.on&&e.pointerId===look.id){const dx=e.clientX-look.lx,dy=e.clientY-look.ly;look.lx=e.clientX;look.ly=e.clientY;
  if(view==='tp'){cam3.yaw+=dx*.006;cam3.pitch=clamp(cam3.pitch+dy*.004,-.05,1.1);cam3.idle=0;return}
  if(player.veh)look.yaw=clamp(look.yaw+dx*.006,-2.2,2.2);else player.a+=dx*.006;look.pitch=clamp(look.pitch-dy*.005,-.7,.6);return}
 if(!joy.on||e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),M=55;if(d>M){dx*=M/d;dy*=M/d}
 joy.x=dx/M;joy.y=dy/M;joy.m=Math.min(d/M,1);$('knob').style.transform=`translate(${dx}px,${dy}px)`});
function joyEnd(e){if(look.on&&e.pointerId===look.id){look.on=false;look.id=null}if(e.pointerId!==joy.id)return;joy.on=false;joy.id=null;joy.x=joy.y=joy.m=0;$('joy').style.display='none'}
addEventListener('pointerup',joyEnd);addEventListener('pointercancel',joyEnd);
let touchUI=matchMedia('(pointer:coarse)').matches;
addEventListener('touchstart',()=>{if(!touchUI){touchUI=true;showTouch()}},{passive:true});
function showTouch(){if(!touchUI||mode!=='play')return;$('btns').style.display='grid';$('joyHint').style.display=joy.on?'none':'flex';$('mapHint').style.display='none'}
function hold(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(x){}on&&on()});
 // no follow-up click on touch: it would land on whatever just opened under the finger
 b.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 const up=()=>{b.classList.remove('on');off&&off()};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
hold('bEnter',()=>useE());hold('bAct',()=>{if(!busy())tryStart()});hold('bHorn',()=>{if(player.veh)honk();else tryJump()});hold('bRun',()=>{held.run=true},()=>{held.run=false});
$('menuB').addEventListener('click',()=>{audio();if(mode==='play')openPause()});
$('viewB').addEventListener('click',()=>{audio();if(mode==='play')toggleView()});
$('mini').addEventListener('click',()=>{if(mode==='play')toggleMap()});
$('bigmap').addEventListener('click',()=>toggleMap());$('mapX').addEventListener('click',()=>toggleMap());

$('holdP').addEventListener('click',()=>{audio();if(mode==='play')bagCard()});
$('lookB').addEventListener('click',()=>{audio();$('pauseOv').classList.remove('show');openLook(()=>openPause())});
// mouse wheel or pinch distance for the camera behind you
addEventListener('wheel',e=>{if(mode==='play'&&view==='tp'){cam3.dist=clamp(cam3.dist+e.deltaY*.05,34,140)}},{passive:true});
