// Game state and saving, sound effects, and small HUD helpers (toast, banner, money).

/* ---------- state ---------- */
let save={money:50,done:[]};
try{const s=JSON.parse(localStorage.getItem('legonlife1'));if(s&&typeof s.money==='number'&&Array.isArray(s.done))save=s}catch(e){}
const done=new Set(save.done);
function persist(){save.done=[...done];try{localStorage.setItem('legonlife1',JSON.stringify(save))}catch(e){}}
let mode='title',mis=null,gameMin=7*60+40,cx=player.x,cy=player.y,zoom=1,shake=0,tNow=0,bigOpen=false;
const floats=[];
const keys={},held={run:false},joy={on:false,id:null,ox:0,oy:0,x:0,y:0,m:0};
const look={on:false,id:null,lx:0,ly:0,yaw:0,pitch:0};
let view='tp';
// third-person camera: which way it looks, how far up, and how far back
const cam3={yaw:-Math.PI/2,pitch:.3,dist:64,drag:0,idle:0};

/* ---------- audio ---------- */
let ac=null;
function audio(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function tone(f,d,type,vol,f2,delay){if(!ac)return;try{const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const sfx={horn(){tone(390,.28,'square',.05);tone(490,.28,'square',.04)},coin(){tone(880,.12,'sine',.08,1320)},win(){[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.07,0,i*.11))},lose(){tone(300,.4,'sawtooth',.05,140)},bump(){tone(90,.15,'square',.06,50)}};

/* ---------- ui helpers ---------- */
let toastT=0,banT=0;
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';toastT=2.6}
function banner(h,p,fail){$('banH').textContent=h;$('banP').textContent=p;const b=$('banner');b.className=fail?'fail':'';b.style.display='block';banT=3}
const fmtM=v=>'GH₵'+(+v).toFixed(2);
function cash(d,why,label){save.money=Math.round((save.money+d)*100)/100;if(typeof st!=='undefined'&&st){st.log.push({t:label||(d>0?'Received':'Paid'),d,m:gameMin});if(st.log.length>40)st.log.shift()}persist();const o=player.veh||player;floats.push({x:o.x,y:o.y-20,text:(d>0?'+':'-')+fmtM(Math.abs(d)),c:d>0?'#7CFC8A':'#ff7676',t:1.4});if(why)toast(why);if(d>0)sfx.coin();renderMoney()}
function renderMoney(){$('money').innerHTML='GH₵ <b>'+(+save.money).toFixed(2)+'</b>'}
function say(o,text,t){o.bub={text,t:t||1.6}}
function clockText(){const m=Math.floor(gameMin)%1440,h=Math.floor(m/60),mm=m%60;return ((h+11)%12+1)+':'+String(mm).padStart(2,'0')+(h<12?' am':' pm')}

