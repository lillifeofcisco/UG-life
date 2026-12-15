// Actions: getting in and out of vehicles, the horn, running a mission, and the
// pause and title screens.

/* ---------- actions ---------- */
function nearVeh(){let best=null,bd=1e9;for(const v of veh){if(v.npc)continue;const d=dist(v,player);if(d<v.len/2+30&&d<bd){bd=d;best=v}}return best}
function nearMission(){if(mis)return null;const o=player.veh||player;return MIS.find(m=>dist(o,m.at)<(player.veh?60:42))||null}
function enterExit(){if(mode!=='play')return;
 if(player.veh){const v=player.veh,ca=Math.cos(v.a),sa=Math.sin(v.a),off=v.wid/2+14;
  const tries=[[sa,-ca],[-sa,ca],[-ca*1.4,-sa*1.4],[ca*1.4,sa*1.4]];
  for(const[tx,ty]of tries){const x=v.x+tx*off,y=v.y+ty*off;if(free(x,y,8)){player.x=x;player.y=y;player.veh=null;player.a=v.a;v.spd=0;look.yaw=0;return}}
  toast('No room to get out here');return}
 const v=nearVeh();if(v){player.veh=v;v.spd=0;look.yaw=0;toast('You hopped on the '+NAMES[v.kind])}}
function honk(){if(mode!=='play')return;sfx.horn();const o=player.veh||player;say(o,'Peep peep!',0.8);
 const a=player.veh?player.veh.a:player.a,ca=Math.cos(a),sa=Math.sin(a);
 for(const p of peds){const dx=p.x-o.x,dy=p.y-o.y,f=dx*ca+dy*sa,l=-dx*sa+dy*ca;if(f>-20&&f<190&&Math.abs(l)<90&&p.state!=='fallen'){p.state='flee';p.t=.6;const s=l>=0?1:-1;p.fx=-sa*s;p.fy=ca*s;if(Math.random()<.5&&p.cool<=0){say(p,pick(DODGE),1.3);p.cool=2}}}}
function tryStart(){if(mode!=='play')return;const m=nearMission();if(!m)return;
 $('misK').style.background=m.col;$('misH').textContent=m.name;$('misP').textContent=m.intro;
 $('misR').textContent='Reward ₵'+(done.has(m.id)?Math.round(m.reward/2)+' (replay)':m.reward);$('misTm').textContent='Time '+fmtT(m.time);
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
 else if(s.to&&needVehOk()){const o=player.veh||player;if(dist(o,s.to)<(player.veh?80:46))advance()}
 if(mis&&mis.t<=0){banner('Time up!',mis.m.name+' failed. Try again at its marker.',1);sfx.lose();endMis()}}
function advance(){const s=curStep();
 if(s.cost)cash(-s.cost);
 if(s.pax){mis.pax+=s.pax;if(mis.veh)mis.veh.pax+=s.pax}
 if(s.drop&&mis.veh){mis.veh.pax=0}
 if(s.fare){const n=2+Math.floor(Math.random()*3);if(mis.veh)mis.veh.pax=Math.min(14,mis.veh.pax+n);cash(s.fare,n+' passengers paid. "Mate, I dey go!"')}
 if(s.msg&&!s.fare)toast(s.msg);else if(s.msg)setTimeout(()=>toast(s.msg),1300);
 mis.i++;if(mis.i>=mis.m.steps.length){const m=mis.m,rw=done.has(m.id)?Math.round(m.reward/2):m.reward;done.add(m.id);
  if(m.id==='trotro'&&mis.veh)mis.veh.pax=0;endMis();cash(rw);banner('Sharp! Done.',m.name+'  +₵'+rw);sfx.win();checkAll()}
 else stepBegin()}
function endMis(){if(mis&&mis.veh&&mis.m.id!=='trotro')mis.veh.pax=0;mis=null;$('obj').style.display='none';persist()}
function checkAll(){if(done.size===MIS.length&&!save.allDone){save.allDone=1;persist();setTimeout(()=>banner('Campus legend!','All 5 missions done. Replay any for half pay.'),3200)}}

/* ---------- pause / title ---------- */
function openPause(){mode='pause';const L=$('misList');L.innerHTML=MIS.map(m=>`<li><span class="dot" style="background:${m.col}"></span>${m.name}<em>${done.has(m.id)?'Done':'₵'+m.reward}</em></li>`).join('');
 $('quitB').style.display=mis?'block':'none';$('pauseOv').classList.add('show')}
function resume(){$('pauseOv').classList.remove('show');mode='play'}
$('resumeB').addEventListener('click',resume);
$('gfxB').addEventListener('click',()=>{setGfx(gfx==='high'?'low':'high');toast(gfx==='high'?'High graphics: shadows, bushes and clouds on':'Low graphics: faster on older phones')});
$('quitB').addEventListener('click',()=>{if(mis){toast('Mission dropped');endMis()}resume()});
if(save.money!==50||done.size){$('playB').textContent='Continue (₵'+save.money+')';$('resetB').style.display='block'}
function startPlay(fp){audio();$('title').classList.remove('show');mode='play';showTouch();renderMoney();$('viewB').style.display='inline-block';
 if(fp)setView('fp');else toast(touchUI?'Walk to the blue marker and tap START':'Walk to the blue marker and press F')}
$('playB').addEventListener('click',()=>startPlay(false));
$('playFpB').addEventListener('click',()=>startPlay(true));
$('resetB').addEventListener('click',()=>{save={money:50,done:[]};done.clear();persist();renderMoney();startPlay(false)});

