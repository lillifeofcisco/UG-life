// Controls: keyboard, mouse, touch joystick and on-screen buttons.

/* ---------- input ---------- */
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(!keys[k])press(k);keys[k]=true});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;held.run=false});
function press(k){audio();if(bigOpen){if(k==='m'||k==='escape')toggleMap();return}
 if(mode==='actCard'){if(/^[1-9]$/.test(k))pickOpt(+k-1);else if(k==='escape')closeCard();return}
 if(mode==='phone'){if(k==='escape'||k==='backspace')phBack();else if(k==='q')closePhone();return}
 if(photoOn){if(k===' '||k==='enter'||k==='f')snap();else if(k==='escape'||k==='q')cameraOff();return}
 if(mode==='play'&&callWho){if(k==='y'){answerCall();return}if(k==='n'){declineCall();return}}
 if(mode==='misCard'){if(k==='enter'||k==='f'){$('goB').click()}else if(k==='escape')$('noB').click();return}
 if(mode==='title'){if(k==='enter')$('playB').click();return}
 if(mode==='pause'){if(k==='escape'||k==='p')resume();return}
 if(k==='e')enterExit();else if(k==='f'||k==='enter')tryStart();else if(k==='h')honk();else if(k==='m')toggleMap();else if(k==='v')toggleView();else if(k==='q')openPhone();else if(k==='escape'||k==='p')openPause()}
function kb(){let x=0,y=0;if(keys.a||keys.arrowleft)x--;if(keys.d||keys.arrowright)x++;if(keys.w||keys.arrowup)y--;if(keys.s||keys.arrowdown)y++;return{x,y}}
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play')return;
 if(view==='fp'&&!look.on&&(e.pointerType==='mouse'||e.clientX>vw*.45)){look.on=true;look.id=e.pointerId;look.lx=e.clientX;look.ly=e.clientY;return}
 if(joy.on)return;if(e.clientX>vw*.6&&e.pointerType!=='mouse')return;
 joy.on=true;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.x=joy.y=joy.m=0;const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.style.display='block';$('knob').style.transform='';$('joyHint').style.display='none'});
addEventListener('pointermove',e=>{
 if(look.on&&e.pointerId===look.id){const dx=e.clientX-look.lx,dy=e.clientY-look.ly;look.lx=e.clientX;look.ly=e.clientY;
  if(player.veh)look.yaw=clamp(look.yaw+dx*.006,-2.2,2.2);else player.a+=dx*.006;look.pitch=clamp(look.pitch-dy*.005,-.7,.6);return}
 if(!joy.on||e.pointerId!==joy.id)return;let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),M=55;if(d>M){dx*=M/d;dy*=M/d}
 joy.x=dx/M;joy.y=dy/M;joy.m=Math.min(d/M,1);$('knob').style.transform=`translate(${dx}px,${dy}px)`});
function joyEnd(e){if(look.on&&e.pointerId===look.id){look.on=false;look.id=null}if(e.pointerId!==joy.id)return;joy.on=false;joy.id=null;joy.x=joy.y=joy.m=0;$('joy').style.display='none'}
addEventListener('pointerup',joyEnd);addEventListener('pointercancel',joyEnd);
let touchUI=matchMedia('(pointer:coarse)').matches;
addEventListener('touchstart',()=>{if(!touchUI){touchUI=true;showTouch()}},{passive:true});
function showTouch(){if(!touchUI||mode!=='play')return;$('btns').style.display='grid';$('joyHint').style.display=joy.on?'none':'flex';$('mapHint').style.display='none'}
function hold(id,on,off){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(x){}on&&on()});
 const up=()=>{b.classList.remove('on');off&&off()};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up)}
hold('bEnter',()=>enterExit());hold('bAct',()=>tryStart());hold('bHorn',()=>honk());hold('bRun',()=>{held.run=true},()=>{held.run=false});
$('menuB').addEventListener('click',()=>{audio();if(mode==='play')openPause()});
$('viewB').addEventListener('click',()=>{audio();if(mode==='play')toggleView()});
$('mini').addEventListener('click',()=>{if(mode==='play')toggleMap()});
$('bigmap').addEventListener('click',()=>toggleMap());$('mapX').addEventListener('click',()=>toggleMap());

