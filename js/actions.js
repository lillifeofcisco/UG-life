// Actions: getting in and out of vehicles, the horn, running a mission, and the
// pause and title screens.

/* ---------- actions ---------- */
function nearVeh(){let best=null,bd=1e9;for(const v of veh){if(v.npc)continue;const d=dist(v,player);if(d<v.len/2+30&&d<bd){bd=d;best=v}}return best}
function nearMission(){if(mis)return null;const o=player.veh||player;return MIS.find(m=>dist(o,m.at)<(player.veh?60:42))||null}
function enterExit(){if(mode!=='play'||busy()||player.ins||player.sw)return;if(player.pose)standUp();
 if(player.veh){const v=player.veh,ca=Math.cos(v.a),sa=Math.sin(v.a),off=v.wid/2+14;
  const tries=[[sa,-ca],[-sa,ca],[-ca*1.4,-sa*1.4],[ca*1.4,sa*1.4]];
  for(const[tx,ty]of tries){const x=v.x+tx*off,y=v.y+ty*off;if(free(x,y,8)){player.x=x;player.y=y;player.veh=null;player.a=v.a;v.spd=0;look.yaw=0;return}}
  toast('No room to get out here');return}
 const v=nearVeh();if(v){player.veh=v;v.spd=0;look.yaw=0;player.vx=player.vy=0;player.z=0;player.hold=null;cam3.yaw=v.a;toast((v.kind==='okada'?'You hopped on the ':'You got into the ')+vehName(v))}}
function honk(){if(mode!=='play'||photoOn)return;sfx.horn();const o=player.veh||player;say(o,'Peep peep!',0.8);
 const a=player.veh?player.veh.a:player.a,ca=Math.cos(a),sa=Math.sin(a);
 for(const p of peds){if(p.hidden||p.fixed)continue;const dx=p.x-o.x,dy=p.y-o.y,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(f>-20&&f<190&&Math.abs(l)<90&&p.state!=='fallen'){p.state='flee';p.t=.6;if(p.rel!==undefined&&!player.veh)p.rel=Math.max(0,p.rel-2);const s=l>=0?1:-1;p.fx=-sa*s;p.fy=ca*s;if(Math.random()<.5&&p.cool<=0){say(p,pick(DODGE),1.3);p.cool=2}}}}
function tryStart(){if(mode!=='play'||photoOn)return;const m=nearMission();if(!m){const b=buyerNear();if(b)return talkTo(b);const s=nearSpot();if(s)return useSpot(s);const t=talkPed();if(t)talkTo(t.p);return}
 if(m.id==='friend'&&rel('esi')<20){toast('Esi isn\'t talking to you right now. Be a better friend first.');return}
 $('misK').style.background=m.col;$('misH').textContent=m.name;$('misP').textContent=m.intro;
 $('misR').textContent='Reward '+fmtM(done.has(m.id)?Math.round(m.reward/2):m.reward)+(done.has(m.id)?' (replay)':'');$('misTm').textContent='Time '+fmtT(m.time);
 $('misOv').classList.add('show');mode='misCard';$('goB').dataset.id=m.id}
$('goB').addEventListener('click',()=>{const m=MIS.find(x=>x.id===$('goB').dataset.id);$('misOv').classList.remove('show');mode='play';if(m){mis={m,i:0,t:m.time,veh:null,pax:0};stepBegin();sfx.coin()}});
$('noB').addEventListener('click',()=>{$('misOv').classList.remove('show');mode='play'});
const fmtT=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function stepBegin(){$('obj').style.display='block';$('obj').style.borderColor=mis.m.col;$('objN').textContent=mis.m.name+' · step '+(mis.i+1)+' of '+mis.m.steps.length}
function curStep(){return mis&&mis.m.steps[mis.i]}
function needVehOk(){return !mis.veh||player.veh===mis.veh}
function target(){const s=curStep();if(!s)return null;
 if(s.veh){let best=null,bd=1e9;for(const v of veh){if(v.npc||(s.veh!=='any'&&v.kind!==s.veh))continue;const d=dist(v,player);if(d<bd){bd=d;best=v}}return best?{x:best.x,y:best.y,veh:1}:null}
 if(!needVehOk())return{x:mis.veh.x,y:mis.veh.y,veh:1,back:1};
 return s.to}
function objText(){const s=curStep();if(!s)return'';if(s.to&&!needVehOk())return'Get back on your '+NAMES[mis.veh.kind];return s.text}
function misUpdate(dt){mis.t-=dt;const s=curStep();
 if(s.veh){if(player.veh&&(s.veh==='any'||player.veh.kind===s.veh)){mis.veh=player.veh;advance()}}
 else if(s.to&&needVehOk()){const o=player.veh||player;if(dist(o,s.to)<(player.veh?80:46)){if(!s.ok||s.ok())advance();else if(s.wait&&!mis.waitT){toast(s.wait);mis.waitT=3}}}
 if(mis&&mis.waitT)mis.waitT=Math.max(0,mis.waitT-dt);
 if(mis&&mis.t<=0){banner('Time up!',mis.m.name+(mis.m.job?' failed.':' failed. Try again at its marker.'),1);sfx.lose();endMis()}}
function advance(){const s=curStep();
 if(s.cost){if(save.money<s.cost){if(!mis.waitT){toast('You need '+fmtM(s.cost)+' for this. Check your MoMo.');mis.waitT=3}return}cash(-s.cost,null,mis.m.name)}
 if(s.pax){mis.pax+=s.pax;if(mis.veh)mis.veh.pax+=s.pax}
 if(s.drop&&mis.veh){mis.veh.pax=0}
 if(s.fare){const n=2+Math.floor(Math.random()*3);if(mis.veh)mis.veh.pax=Math.min(14,mis.veh.pax+n);cash(s.fare,n+' passengers paid. "Mate, I dey go!"','Trotro fares')}
 if(s.msg&&!s.fare)toast(s.msg);else if(s.msg)setTimeout(()=>toast(s.msg),1300);
 mis.i++;if(mis.i>=mis.m.steps.length){const m=mis.m,rw=m.job?m.reward:done.has(m.id)?Math.round(m.reward/2):m.reward;if(!m.job)done.add(m.id);
  if(m.onDone)m.onDone();if(m.done)m.done();
  if(m.id==='trotro'&&mis.veh)mis.veh.pax=0;endMis(1);if(rw)cash(rw,null,m.name);banner('Sharp! Done.',m.name+(rw?'  +'+fmtM(rw):''));sfx.win();if(!m.job)checkAll()}
 else stepBegin()}
function endMis(ok){if(mis&&mis.veh&&mis.m.id!=='trotro')mis.veh.pax=0;if(mis&&mis.m.onEnd)mis.m.onEnd(ok);mis=null;$('obj').style.display='none';persist()}
function checkAll(){if(MIS.filter(m=>!m.extra).every(m=>done.has(m.id))&&!save.allDone){save.allDone=1;persist();setTimeout(()=>banner('Campus legend!','All 5 missions done. Replay any for half pay.'),3200)}}

/* ---------- pause / title ---------- */
function openPause(){mode='pause';$('stCard').innerHTML=cardHTML();const L=$('misList');L.innerHTML=MIS.map(m=>`<li><span class="dot" style="background:${m.col}"></span>${m.name}<em>${done.has(m.id)?'Done':fmtM(m.reward)}</em></li>`).join('');
 $('quitB').style.display=mis?'block':'none';$('pauseOv').classList.add('show')}
function resume(){$('pauseOv').classList.remove('show');mode='play'}
$('resumeB').addEventListener('click',resume);
$('gfxB').addEventListener('click',()=>{fpsDone=true;setGfx(GFX_NEXT[gfx]||'high');toast({high:'High graphics: see furthest, with the sharpest shadows',medium:'Medium graphics: shadows on, and lighter for phones',low:'Low graphics: fastest, with no shadows'}[gfx])});
$('quitB').addEventListener('click',()=>{if(mis){toast('Mission dropped');endMis()}resume()});
// back to the title screen: drop any mission, save, hide the in-game UI and show the title with Continue
function backToTitle(){if(mis)endMis();if(bigOpen)toggleMap();for(const k in keys)keys[k]=false;held.run=false;$('pauseOv').classList.remove('show');persist();mode='title';
 $('stats').classList.remove('show');for(const id of['phoneB','viewB','btns','joyHint','holdP'])if($(id))$(id).style.display='none';
 $('playB').textContent='Continue ('+fmtM(save.money)+')';$('resetB').style.display='block';showUndo();$('title').classList.add('show');paintCover()}
$('backTitle').addEventListener('click',backToTitle);
function startPlay(v){audio();if(!save.lookSet){$('title').classList.remove('show');openLook(()=>startPlay(v));return}
 $('title').classList.remove('show');mode='play';$('stats').classList.add('show');$('phoneB').style.display='inline-block';lastStats='';npcTick(0,true);phoneBadge();showTouch();renderMoney();if(typeof bagPill==='function')bagPill();$('viewB').style.display='inline-block';
 setView(v||'tp');toast(touchUI?'Walk to the blue marker and tap START. Drag the right side to look around.':'Walk to the blue marker and press F. E opens doors, sits and uses things. Space jumps.')}
$('playB').addEventListener('click',()=>startPlay('tp'));
$('playFpB').addEventListener('click',()=>startPlay('fp'));
$('playTopB').addEventListener('click',()=>startPlay('top'));
// Starting over asks first, and keeps the student you had so the title screen can bring them back
const SAVE_KEY='legonlife1',OLD_KEY='legonlife1_last';
const stored=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
function showUndo(){$('undoB').style.display=stored(OLD_KEY)?'block':'none'}
function closeReset(){$('resetOv').classList.remove('show')}
$('resetB').addEventListener('click',()=>{
 $('resetP').textContent='Level '+st.lvl+' · Day '+(dayN()+1)+' · '+fmtM(save.money);
 $('resetN').textContent=stored(OLD_KEY)?'This student is kept, so you can bring them back from the title screen. The one kept there now will be lost.':'This student is kept, so you can bring them back from the title screen.';
 $('resetYes').dataset.noCopy='';$('resetOv').classList.add('show');$('resetNo').focus()});
$('resetNo').addEventListener('click',closeReset);
$('resetYes').addEventListener('click',()=>{const now=stored(SAVE_KEY);
 if(!$('resetYes').dataset.noCopy)try{if(now)localStorage.setItem(OLD_KEY,now)}catch(e){
  $('resetN').textContent='There is no room to keep a copy of this student. Press again to start over without one.';$('resetYes').dataset.noCopy='1';return}
 try{localStorage.removeItem(SAVE_KEY)}catch(e){}location.reload()});
// swap the two students, so bringing one back never loses the other
$('undoB').addEventListener('click',()=>{const old=stored(OLD_KEY),now=stored(SAVE_KEY);if(!old)return;
 const played=$('resetB').style.display==='block';
 try{localStorage.removeItem(OLD_KEY);localStorage.setItem(SAVE_KEY,old);if(now&&played)localStorage.setItem(OLD_KEY,now)}
 catch(e){try{localStorage.setItem(OLD_KEY,old);if(now)localStorage.setItem(SAVE_KEY,now)}catch(x){}return}
 location.reload()});

