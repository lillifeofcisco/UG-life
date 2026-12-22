// Smarter people: every student has a name, a personality, a home hall, a department and a
// daily routine (lectures, meals, friends, sleep, weekend events). They remember how you
// treat them. Named characters: your friends Esi and Kojo, Abena the class rep, the food
// vendors who haggle, and the lecturers. Friends call you, and helping people unlocks
// new missions.

/* ---------- personalities ---------- */
const MNAMES=['Kwame','Kofi','Yaw','Kwesi','Nana','Fiifi','Ekow','Selorm','Elikem','Mawuli','Kwabena','Edem','Ato','Senyo','Kwaku','Kobby','Delali','Nii'];
const FNAMES=['Ama','Akosua','Afua','Adwoa','Efua','Yaa','Akua','Dzifa','Mansa','Naa','Adjoa','Enyonam','Aseye','Esinam','Abla','Araba','Serwaa','Dede'];
const TRAITS={
 friendly:{d:'Friendly',hi:['Heyyy! Good to see you!','You again! How is school?','Chale, my person!'],intro:'I talk to everybody. Come to my hall anytime.'},
 shy:{d:'Shy',hi:['Oh... hi.','Hello...','Hi. Nice to see you.'],intro:'Um, hi. I don\'t talk much, but you seem nice.'},
 studious:{d:'Bookworm',hi:['Have you started revising?','Balme later?','Did you solve question 3?'],intro:'I basically live in Balme. Ask me anything about the course.'},
 hustler:{d:'Hustler',hi:['Chale, I sell earphones. Cheap!','Business is business, my guy.','You need anything? I fit get am.'],intro:'I run a small business from my room. Phone accessories, snacks, everything.'},
 party:{d:'Party lover',hi:['Night Market on Friday, you dey come?','Where is the jam tonight?','Life is short, chale!'],intro:'If there\'s a party on campus, I\'m there. Find me at the Night Market on Friday.'},
 sporty:{d:'Sporty',hi:['Training at the stadium later?','Inter-hall match on Saturday!','Did you run today?'],intro:'I play for my hall team. Come and watch on Saturday at the stadium.'}};
const TKEYS=Object.keys(TRAITS);
const PHALLS=['commonwealth','volta','legon','akuafo','sarbah','jubilee','ish','pent','au','evandy','bani','limann','kwapong','sey','aka'];
const PDEPTS=['jqb','nblock','ugbs','econ','stats','maths','compsci','law','psych','polsci','geog','humanities','ugcs','nursing','pharmacy'];
const PFOOD=['market','bush','market','bush','mall'];
const pidx=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- vendors and named friends ---------- */
const VENDORS={
 akos:{n:'Auntie Akos',base:.12,yes:['Ok, take it. Don\'t tell anybody.','Ei, you be clever. Take it.','Because you be my customer, ok.'],no:['Ei! You want me to sell at a loss?','My dear, gas is expensive!','Haha, you are funny. No.'],home:'market'},
 dede:{n:'Maame Dede',base:.42,yes:['Alright my child, take it.','Ok, eat well.','For you, ok.'],no:['Ah, the price of rice went up.','Small small, my dear.','I can\'t do that one.'],home:'bush'}};
const FRIENDS={
 esi:{n:'Esi',c:'#ec4899',home:'volta',dept:'stats',food:'market',after:'balme',trait:'studious',start:60,jam:1},
 kojo:{n:'Kojo',c:'#2563eb',home:'commonwealth',dept:'econ',food:'bush',after:'stadium',trait:'party',start:55},
 abena:{n:'Abena',c:'#7c3aed',home:'legon',dept:'jqb',food:'bush',after:'balme',trait:'studious',start:40}};
const NAMED={};
function rel(k){if(st.rel[k]===undefined)st.rel[k]=(FRIENDS[k]&&FRIENDS[k].start)||30;return st.rel[k]}
function addRel(k,d){st.rel[k]=cl(rel(k)+d);return st.rel[k]}

function spawnPeople(){
 for(const p of peds){const f=Math.random()<.5;p.name=pidx(f?FNAMES:MNAMES);p.trait=pidx(TKEYS);p.home=pidx(PHALLS);p.dept=pidx(PDEPTS);p.food=pidx(PFOOD);p.friend=pidx(PHALLS);p.hash=Math.floor(Math.random()*997);p.rel=30;p.mem={}}
 acqRestore();
 const mk=(k,o)=>{const at=P[o.home]||P.market,p={x:at.x+R(-30,30),y:at.y+R(-30,30),a:0,spd:R(46,58),c:o.c,sk:o.sk||pick(SKINS),state:'idle',t:1,tx:at.x,ty:at.y,bub:null,step:0,cool:0,st:0,pant:o.pant||'#1f2a44',named:k,name:o.n,trait:o.trait||'friendly',home:o.home,dept:o.dept||'jqb',food:o.food||'market',friend:o.after||'balme',hash:k.length*37,rel:30,mem:{}};collide(p,7);peds.push(p);NAMED[k]=p;return p};
 for(const k in FRIENDS)mk(k,FRIENDS[k]);
 for(const k in VENDORS){const z=VENDORS[k].home==='market'?{x:stalls[1].x+stalls[1].w/2,y:stalls[1].y+stalls[1].h+12}:{x:P.bush.x,y:P.bush.y};const p=mk(k,{n:VENDORS[k].n,c:'#f59e0b',pant:'#7c2d12',home:VENDORS[k].home,trait:'hustler'});p.fixed=z;p.x=z.x;p.y=z.y;VENDORS[k].p=p}
 for(const k in LECT){const L=LECT[k];const p=mk(k,{n:L.n,c:L.c,pant:L.pant,home:'guest',trait:'studious'});p.lect=k}}

/* ---------- daily routines ---------- */
function routine(p){const t=tod()/60,wd=wday(),we=wd===0||wd===6,h=p.hash+dayN();
 if(p.fixed){const open=p.named==='akos'?t>=10&&t<23:t>=7&&t<20;return open?{k:'stall'}:{k:p.home,sleep:1,gone:1}}
 if(p.lect){if(we||t<7.4||t>=17)return{k:'guest',sleep:1,gone:1};for(const l of lecturesOn(dayN()))if(l.lk===p.lect&&gameMin>=l.at-20&&gameMin<l.at+120)return{k:l.v,lec:1};
  const c=courses().find(c=>c[2]===p.lect);return{k:c?c[3]:'jqb'}}
 if(p.named==='esi'&&st.meet&&st.meet.who==='esi'&&gameMin<st.meet.until)return{k:st.meet.k};
 if(p.named==='kojo'&&st.meet&&st.meet.who==='kojo'&&gameMin<st.meet.until)return{k:st.meet.k};
 if(p.need)return{k:'stay'};
 const late=p.trait==='party';
 if(late?(t>=1.5&&t<8.5):(t>=23||t<(we?8:6.5)))return{k:p.home,sleep:1};
 if(wd===5&&t>=20&&(p.trait!=='shy'&&p.trait!=='studious'||FRIENDS[p.named]&&FRIENDS[p.named].jam))return{k:'market'};
 if(wd===6&&t>=15&&t<18&&['sporty','party','friendly'].includes(p.trait))return{k:'stadium'};
 if(!we&&((t>=8&&t<10)||(t>=13&&t<15))&&(p.trait==='studious'||p.named||h%3))return{k:p.named?(courseVenue(t)||p.dept):p.dept};
 if((t>=12&&t<13)||(t>=18.5&&t<19.5))return{k:p.food};
 if(t>=15&&t<18.5)return{k:{studious:'balme',sporty:h%2?'stadium':'oval',friendly:p.friend,hustler:'bush',party:'mall',shy:p.home}[p.trait]||p.friend};
 if(t>=19.5)return{k:{studious:'balme',party:'market',friendly:p.friend,hustler:'market',sporty:p.home,shy:p.home}[p.trait]||p.home};
 if(t<8)return{k:p.home};
 return{k:p.trait==='studious'?'balme':p.dept}}
function courseVenue(t){const l=lecturesOn(dayN()).find(l=>gameMin>=l.at-20&&gameMin<l.at+120);return l?l.v:null}
function goalPos(p,k){if(k==='stall')return p.fixed;if(k==='stay')return{x:p.x,y:p.y};return P[k]||P.market}
// on Legon Hill, a spot near a place only counts if you can walk from it to the place without going far round
const hillBy=(x,y,g)=>!onHill(x,y)||hillOpen(x,y)&&hillDist(x,y,g.x,g.y)<320;
function relocate(p,g){for(let i=0;i<25;i++){const x=g.x+R(-110,110),y=g.y+R(-90,90);if(x>WX+20&&y>20&&x<W-20&&y<H-20&&free(x,y,8)&&!onRoad(x,y)&&hillBy(x,y,g)){p.x=x;p.y=y;p.tx=x;p.ty=y;return}}p.x=g.x;p.y=g.y;p.tx=g.x;p.ty=g.y}
let rT=0;
function npcTick(dt,force){rT-=dt;if(rT>0&&!force)return;rT=1.2;acqSync();
 for(const p of peds){if(p.guard||p.follow||p.hold||p.fight)continue;
  // nobody is left standing where the hill's walls shut them in
  if(force&&!p.hidden&&!p.fixed&&onHill(p.x,p.y)&&hillSnap(p.x,p.y)<0)relocate(p,P[p.home]||P.market);
  const g=routine(p),key=g.k+(g.sleep?'*':'');const far=dist(p,player)>850;
  if(key!==p.gk||force){p.gk=key;const pos=goalPos(p,g.k);p.gx=pos.x;p.gy=pos.y;p.sleepGoal=!!g.sleep;
   if(p.fixed&&!g.sleep){p.hidden=false;p.x=pos.x;p.y=pos.y;continue}
   if(far){if(g.sleep){p.hidden=true;p.x=pos.x;p.y=pos.y}else{p.hidden=false;if(g.k==='stall'){p.x=pos.x;p.y=pos.y}else relocate(p,pos)}}
   else if(p.hidden&&!g.sleep){p.hidden=false;relocate(p,P[p.home]||pos)}}
  else if(far&&!g.sleep&&!p.fixed&&Math.hypot(p.x-p.gx,p.y-p.gy)>500)relocate(p,{x:p.gx,y:p.gy});
  if(!p.hidden&&p.sleepGoal&&(far||Math.hypot(p.x-p.gx,p.y-p.gy)<45))p.hidden=true}}
function routineTarget(p){if(p.gx===undefined)return false;const d=Math.hypot(p.x-p.gx,p.y-p.gy);
 const at={x:p.gx,y:p.gy};
 if(d>150){p.tx=p.gx+R(-35,35);p.ty=p.gy+R(-35,35);if(onHill(p.tx,p.ty)&&!(free(p.tx,p.ty,8)&&hillBy(p.tx,p.ty,at))){p.tx=p.gx;p.ty=p.gy}return true}
 for(let k=0;k<8;k++){const x=p.gx+R(-120,120),y=p.gy+R(-100,100);if(free(x,y,9)&&(!onRoad(x,y)||Math.random()<.1)&&hillBy(x,y,at)){p.tx=x;p.ty=y;return true}}return false}
function specialPed(p,dt){if(p.bub){p.bub.t-=dt;if(p.bub.t<=0)p.bub=null}
 if(p.fixed){p.x=p.fixed.x;p.y=p.fixed.y;const d=dist(p,player);if(d<160)p.a=Math.atan2(player.y-p.y,player.x-p.x);if(d<120&&!p.bub&&Math.random()<dt*.15)say(p,pick(['Waakye! Hot waakye!','Come and buy, my dear!','Kelewele dey!','Fresh banku and tilapia!']),2);return true}
 if(p.follow){const d=dist(p,player);if(d>45){
   // on Legon Hill they take the stairs after you; if you went into a building there, they wait at its door
   const door=player.ins&&player.ins.door,to=door&&onHill(door.ox,door.oy)?{x:door.ox,y:door.oy}:player,way=hillWay(p,to.x,to.y,dt),q=way||to,e=Math.hypot(q.x-p.x,q.y-p.y);
   if(to!==player&&!way&&e<45)p.state='idle';
   else{const s=way?Math.min(175,Math.max(110,d*2)):Math.min(175,d*2);if(e>0){const m=way?Math.min(s*dt,e):s*dt;p.x+=(q.x-p.x)/e*m;p.y+=(q.y-p.y)/e*m;p.a=Math.atan2(q.y-p.y,q.x-p.x)}p.step+=dt*s*.16;p.state='walk';collide(p,7)}}else p.state='idle';
  if(d>320&&!p.bub)say(p,'Wait for me!',1.5);return true}
 if(p.hold){p.state='idle';if(dist(p,player)<200)p.a=Math.atan2(player.y-p.y,player.x-p.x);if(p.need&&!p.bub&&Math.random()<dt*.25)say(p,p.need.cry,2.2);return true}
 return false}

/* ---------- talking ---------- */
function talkPed(){if(player.veh||mode!=='play')return null;let best=null,bd=46;for(const p of peds){if(p.hidden||p.state==='fallen')continue;const d=dist(p,player);if(d<bd){bd=d;best=p}}
 if(!best)return null;return{p:best,label:best.fight?'Say sorry':best.need?'Help '+(best.mem.met||best.named?best.name:'a student'):'Talk to '+(best.named||best.mem.met||best.lect?best.name:'a student')}}
function talkTo(p,chat){p.a=Math.atan2(player.y-p.y,player.x-p.x);
 if(p.guard)return guardCard(p);
 if(p.fight)return sorryCard(p);
 if(p.need)return helpCard(p);
 if(!chat&&wantsData(p))return sellCard(p);
 if(VENDORS[p.named])return eatCard(VENDORS[p.named].home);
 if(FRIENDS[p.named])return friendCard(p.named);
 if(p.lect)return lecturerCard(p);
 const today=dayN();if(p.mem.day===today&&p.mem.talks>=2){say(p,pick(['We just talked, chale.','I have to go now.','Later!']),1.6);return}
 if(p.mem.day!==today){p.mem.day=today;p.mem.talks=0}p.mem.talks++;
 const T=TRAITS[p.trait];let line;
 if(p.mem.beat){p.mem.talks--;say(p,pick(['Stay away from me!','You again? I will call security!','I have nothing to say to you.']),2);if(p.rel>=30)p.mem.beat=0;else p.rel=cl(p.rel+3);return}
 if(p.mem.hit&&p.rel<30)line=pick(['You again! You nearly knocked me down the other time.','Hmm. I remember you. Drive carefully.']);
 else if(p.mem.helped)line=pick(['My guy! Thanks again for helping me.','My saviour! I owe you one.']);
 else if(!p.mem.met)line='I\'m '+p.name+'. '+T.intro;
 else line=pick(T.hi);
 const first=!p.mem.met;p.mem.met=1;rememberPed(p);say(p,line,3);
 const g=(first?4:2)*(1-st.rep/130)*(p.trait==='shy'?.6:1)*(p.rel<20?.3:1);p.rel=cl(p.rel+(first?6:3));addSt({rep:g,en:-.5});
 if(p.trait==='studious'&&p.mem.talks===1&&Math.random()<.5){addSt({ac:1});toast(p.name+' explained a tricky topic. Academic +1')}
 else if(p.mem.helped&&Math.random()<.25&&!p.mem.paid){p.mem.paid=1;cash(10,p.name+' bought you a drink','Gift from '+p.name)}
 else toast(p.name+' · '+T.d+(p.rel>=60?' · likes you':''))}
function friendCard(k){const f=FRIENDS[k],r=rel(k),p=NAMED[k];say(p,r>=70?'My favourite person!':r>=40?'Hey you!':r>=20?'Oh. Hi.':'Hmm.',1.8);
 const o=[{t:'Chat',d:'+2 friendship',fn:()=>{const today=dayN();if(st.flags['chat'+k]===today){say(p,'We\'ve been talking all day, haha.',1.6);return}st.flags['chat'+k]=today;addRel(k,2);addSt({rep:1});toast(f.n+' laughed at your joke. Friendship '+Math.round(rel(k)))}}];
 if(k==='esi')o.push({t:'Ask for lecture notes',d:'Needs a good friendship',fn:()=>{if(st.notesDay===dayN())return toast('Esi: "I already gave you the notes today."');if(rel('esi')>=50){st.notesDay=dayN();addSt({ac:4});addRel('esi',1);toast('Esi shared her notes. Academic +4')}else{addRel('esi',-1);toast('Esi: "Hmm, you don\'t even pick my calls. Get your own notes."')}}});
 if(k==='kojo')o.push({t:'Ask Kojo what\'s happening',fn:()=>{const e=eventNow();toast('Kojo: "'+(e?e.n+'. Let\'s go!':wday()===5?'Friday jam at the Night Market from 8 PM!':'Inter-hall match on Saturday at 3 PM, chale.')+'"')}});
 if(k==='abena')o.push({t:'Ask about the next exam',fn:()=>{const c=nextCourse();toast('Abena: "'+(c?'Your next exam is '+c[0]+'. Write it at JQB, N Block or the Great Hall, 8 AM to 5 PM.':'You\'re done with exams!')+'"')}});
 card(f.n,friendLine(k),o,f.c)}
function friendLine(k){const r=rel(k);return 'Friendship '+Math.round(r)+'/100. '+(r>=70?'You two are close.':r>=40?'You are good friends.':r>=20?'Things are a bit cold between you.':'You are not on speaking terms.')}
function lecturerCard(p){const L=LECT[p.lect];card(L.n,L.desc,[{t:'Ask a question about the course',d:'+2 academic, once a day',fn:()=>{if(st.flags['ask'+p.lect]===dayN())return say(p,'Come to my office hours next time.',1.8);st.flags['ask'+p.lect]=dayN();
 if(L.p==='Strict'&&st.ac<50){say(p,'Read your notes before you ask me questions.',2.2);addSt({rep:-1})}else{say(p,pick(['Good question.','Ah, that one will come in the exam.','Interesting. Let me explain.']),2.2);addSt({ac:2});if(L.p==='Kind')st.tip=Math.max(st.tip,3)}}}],'#7c3aed')}

/* ---------- help requests that unlock missions ---------- */
const FETCH=[['calculator','balme'],['ID card','bush'],['lab coat','nursing'],['laptop charger','ugcs'],['textbook','bookshop'],['slides','cedi']];
let needT=60;
function needTick(dt){needT-=dt;if(needT>0)return;needT=R(90,160);const t=tod()/60;if(t<8||t>21||mis||peds.some(p=>p.need))return;
 const c=peds.filter(p=>!p.hidden&&!p.named&&!p.lect&&dist(p,player)>200&&dist(p,player)<1600);if(!c.length)return;const p=pick(c);
 const r=Math.random();
 if(r<.4){const dk=pick(['econ','stats','law','compsci','psych','geog','jqb','nblock','ugbs'].filter(k=>dist(P[k],p)>1000))||'jqb';p.need={type:'lost',dest:dk,cry:'Please, where is '+BK[dk].s+'?'}}
 else if(r<.8){const [item,pl]=pick(FETCH);p.need={type:'fetch',item,pl,cry:'Ei, I left my '+item+'! Can you help?'}}
 else p.need={type:'cash',cry:'Please, I\'m short of trotro fare...'};
 p.hold=true;p.needT=gameMin+240;say(p,p.need.cry,2.5)}
function helpCard(p){const n=p.need,nm=p.name,o=[];
 if(n.type==='lost')o.push({t:'Walk '+nm+' there',d:'They follow you · +4 reputation',fn:()=>startHelp(p,{name:'Help '+nm,col:'#facc15',time:150,steps:[{to:P[n.dest],text:'Walk '+nm+' to '+BK[n.dest].s,ok:()=>dist(p,P[n.dest])<140,wait:'Wait for '+nm+' to catch up'}]},()=>{p.follow=true})});
 if(n.type==='fetch')o.push({t:'Get the '+n.item,d:'From '+BK[n.pl].s+' · +4 reputation',fn:()=>{const back={x:p.x,y:p.y};startHelp(p,{name:'Help '+nm,col:'#facc15',time:190,steps:[{to:P[n.pl],text:'Find '+nm+'\'s '+n.item+' at '+BK[n.pl].s,msg:'Found the '+n.item+'!'},{to:back,text:'Bring the '+n.item+' back to '+nm}]})}});
 if(n.type==='cash')o.push({t:'Give '+fmtM(5),d:'+3 reputation',fn:()=>{if(pay(5,'Gave '+nm+' trotro fare'))helped(p,3)}});
 o.push({t:'Sorry, I can\'t',alt:1,d:nm+' will remember',fn:()=>{p.rel=cl(p.rel-8);p.mem.ign=1;say(p,'Okay... thanks anyway.',2);clearNeed(p)}});
 card(nm+' needs help',n.cry,o,'#facc15')}
function clearNeed(p){p.need=null;p.hold=false;p.follow=false;p.gk=null}
function startHelp(p,m,pre){if(mis)return toast('Finish your mission first');pre&&pre();p.hold=true;
 m.id='help';m.job=1;m.reward=0;m.onDone=()=>helped(p,4);m.onEnd=()=>{if(p.need)clearNeed(p)};
 mis={m,i:0,t:m.time,veh:null,pax:0};stepBegin();sfx.coin()}
function helped(p,r){addSt({rep:r});p.rel=cl(p.rel+25);p.mem.helped=1;p.mem.met=1;rememberPed(p);say(p,'Thank you so much! I won\'t forget this.',3);clearNeed(p);st.helped++;
 if(Math.random()<.5)cash(10,p.name+' insisted on giving you something','Thank-you from '+p.name);else toast(p.name+' will remember this. Reputation up');checkUnlocks()}

/* ---------- unlockable missions ---------- */
const EXTRA={
 src:{when:()=>st.helped>=2,from:'Nana Yaw (SRC candidate)',text:'People say you help others. I need someone reliable to put up my campaign posters. Meet me at Bush Canteen.',
  m:{id:'src',extra:1,name:'SRC campaign posters',col:'#0ea5e9',k:'bush',time:280,reward:45,intro:'Nana Yaw is running for SRC president. Put his posters up at Commonwealth, Legon Hall, Akuafo and Mensah Sarbah before the electoral commission closes the board.',steps:[{to:'commonwealth',text:'Put up a poster at Commonwealth Hall'},{to:'legon',text:'Put up a poster at Legon Hall'},{to:'akuafo',text:'Put up a poster at Akuafo Hall'},{to:'sarbah',text:'Put up a poster at Mensah Sarbah Hall',msg:'Posters up! Nana Yaw owes you.'}]}},
 bday:{when:()=>rel('esi')>=70,from:'Kojo',text:'Chale, Esi\'s birthday is today. Let\'s surprise her! Buy a cake at Legon Mall and take it to Volta Hall.',
  m:{id:'bday',extra:1,name:'Esi\'s birthday surprise',col:'#ec4899',k:'mall',time:180,reward:30,intro:'It\'s Esi\'s birthday. Buy a cake at Legon Mall and get it to Volta Hall before she comes back from Balme.',steps:[{to:'mall',text:'Buy a cake at Legon Mall',cost:40,msg:'Got a chocolate cake for ₵40'},{to:'volta',text:'Take the cake to Volta Hall',msg:'SURPRISE! Esi is in tears.'}],done:()=>addRel('esi',15)}},
 idcard:{when:()=>rel('kojo')>=65,from:'Kojo',text:'Chale, I lost my student ID and I need it for the exam! I think I left it at Bush Canteen. Please help me.',
  m:{id:'idcard',extra:1,name:'Kojo\'s lost ID card',col:'#2563eb',k:'commonwealth',time:200,reward:35,intro:'Kojo lost his student ID before his exam. Find it at Bush Canteen, get it checked at the Registry, then bring it back to Commonwealth Hall.',steps:[{to:'bush',text:'Find Kojo\'s ID at Bush Canteen',msg:'Found it under a table!'},{to:'registry',text:'Get it checked at the Registry'},{to:'commonwealth',text:'Bring the ID to Kojo at Commonwealth',msg:'Kojo: "You be my brother for life!"'}],done:()=>addRel('kojo',12)}}};
function addExtra(id){const e=EXTRA[id];if(MIS.some(m=>m.id===id))return;const m=Object.assign({},e.m);m.at=nearDoor(m.k,m.k==='commonwealth'?-90:50);const o={x:m.at.x,y:m.at.y};collide(o,14);m.at=o;
 m.steps=m.steps.map(s=>Object.assign({},s,{to:P[s.to]}));MIS.push(m)}
function checkUnlocks(){for(const id in EXTRA){if(st.unl.includes(id))continue;if(EXTRA[id].when()){st.unl.push(id);addExtra(id);msg(EXTRA[id].from,EXTRA[id].text);setTimeout(()=>banner('New mission unlocked',EXTRA[id].m.name),900);persist()}}}
st.unl.forEach(addExtra);

/* ---------- friends who call you ---------- */
let callT=0,callWho=null;
function callTick(dt){
 if(callWho){callT-=dt;if(callT<=0)missCall();return}
 if(!st.nextCall)st.nextCall=gameMin+R(120,300);
 if(st.meet&&gameMin>st.meet.until&&!st.meet.met){const m=st.meet;st.meet=null;addRel(m.who,-10);st.ign[m.who]=(st.ign[m.who]||0)+1;msg(FRIENDS[m.who].n,m.who==='esi'?'I waited for you at '+BK[m.k]?.s+' for so long. Not cool.':'Chale, you didn\'t show up. I was waiting at the '+(EAT[m.k]?EAT[m.k].n:'spot')+'.')}
 if(st.meet&&st.meet.met&&gameMin>st.meet.until)st.meet=null;
 if(st.debt&&gameMin>=st.debt.due){const d=st.debt;st.debt=null;if(rel(d.who)>=40){cash(d.amt,null,'Kojo paid you back');msg('Kojo','Here is your GH₵'+d.amt+'. I added small on top. Thanks chale!')}else msg('Kojo','About the money... I go pay you next month. Sorry.')}
 const t=tod()/60;if(gameMin<st.nextCall||mis||SEC.w||mode!=='play'||t<8||t>21)return;
 st.nextCall=gameMin+R(300,720);
 const c=['kojo'];if(rel('esi')>=25)c.push('esi','esi');else if(Math.random()<.3)msg('Esi','...',true);
 ringCall(pick(c))}
function ringCall(who){if(typeof phoneDead==='function'&&phoneDead()){callWho=who;missCall();toast(FRIENDS[who].n+' tried to call, but your phone is dead.');return}callWho=who;callT=12;$('callN').textContent=FRIENDS[who].n;$('callAv').textContent=FRIENDS[who].n[0];$('callAv').style.background=FRIENDS[who].c;$('call').classList.add('show');ringTone()}
function ringTone(){if(!callWho)return;tone(880,.25,'sine',.05);tone(660,.25,'sine',.05,0,.3);setTimeout(ringTone,1500)}
function endCall(){$('call').classList.remove('show');callWho=null}
function missCall(){const w=callWho;endCall();addRel(w,-4);st.ign[w]=(st.ign[w]||0)+1;st.calls[w]=(st.calls[w]||0)+1;
 if(st.ign[w]>=3){addRel(w,-6);st.ign[w]=0;msg(FRIENDS[w].n,w==='esi'?'You never pick my calls anymore. Fine.':'Chale, you dey ignore me? Ok o.')}
 else msg(FRIENDS[w].n,w==='esi'?'Why aren\'t you picking up? Call me back.':'Missed call. Chale, call me.',true);toast('Missed call from '+FRIENDS[w].n)}
function declineCall(){const w=callWho;endCall();addRel(w,-2);msg(FRIENDS[w].n,'Ok, later then.',true)}
function answerCall(){const w=callWho;endCall();st.ign[w]=0;addRel(w,1);
 const opts=[];let text;const r=Math.random();
 if(w==='esi'){
  if(r<.45){text='"Let\'s study together at Balme. Can you come in the next two hours?"';opts.push({t:'I\'m coming',d:'Meet Esi at Balme within 2 hours',fn:()=>meet('esi','balme',120,'Study at Balme with Esi')})}
  else if(r<.8){text='"I\'m so hungry and stuck at Volta Hall. Please bring me kelewele from the Night Market. I\'ll pay you back."';opts.push({t:'On my way',d:'Buy kelewele and take it to Volta Hall',fn:()=>{if(mis)return toast('Finish your mission first');mis={m:{id:'esikel',job:1,name:'Kelewele for Esi',col:'#ec4899',time:190,reward:12,steps:[{to:P.market,text:'Buy kelewele at the Night Market',cost:8,msg:'Bought kelewele for ₵8'},{to:P.volta,text:'Take it to Esi at Volta Hall',msg:'Esi: "You are the best!"'}],onDone:()=>addRel('esi',10)},i:0,t:170,veh:null,pax:0};stepBegin()}})}
  else{text='"Dr. Owusu says the next quiz is on Thursday. Have you been reading?"';addSt({ac:1});opts.push({t:'Thanks for the heads-up',fn:()=>addRel('esi',2)})}}
 else{
  if(r<.4&&!st.debt){text='"Chale, lend me GH₵20. I\'ll pay you back in two days, I promise."';opts.push({t:'Send GH₵20',d:'Kojo remembers who helps him',fn:()=>{if(pay(20,'Lent Kojo')){st.debt={who:'kojo',amt:25,due:gameMin+2*1440};addRel('kojo',8);msg('Kojo','Received! You be real one.',true)}}})}
  else{text='"Night Market tonight? Let\'s chop and gist. Meet me there."';opts.push({t:'I\'ll be there',d:'Meet Kojo at the Night Market within 3 hours',fn:()=>meet('kojo','market',180,'Hang out with Kojo')})}}
 card(FRIENDS[w].n+' on the phone',text,opts.concat([{t:'Sorry, I can\'t',alt:1,d:'A little friendship lost',fn:()=>{addRel(w,-2);msg(FRIENDS[w].n,'Ok, next time.',true)}}]),FRIENDS[w].c)}
function meet(who,k,mins,label){st.meet={who,k,until:gameMin+mins,label,met:0};st.wp={x:P[k].x,y:P[k].y,n:BK[k]?BK[k].s:EAT[k]?EAT[k].n:'the meeting spot'};npcTick(0,true);toast('Meet '+FRIENDS[who].n+' by '+hm(gameMin+mins))}
spotFns.push(()=>{const m=st.meet;if(!m||m.met||gameMin>m.until)return null;const p=P[m.k];return{k:'meet',kind:'meet',label:m.label,x:p.x,y:p.y,r:m.k==='market'?95:60,use:()=>doMeet()}});
function doMeet(){const m=st.meet,f=FRIENDS[m.who];m.met=1;
 if(m.who==='esi')fade(()=>{passTime(120);addSt({ac:8*studyEff(),en:-10,rep:1});addRel('esi',8);toast('You and Esi studied for 2 hours. Academic '+Math.round(st.ac)+'%')});
 else{if(!pay(15,'Food with Kojo'))return;fade(()=>{passTime(90);addSt({hun:40,rep:6,en:-3});addRel('kojo',8);toast('Good food and gist with Kojo. Reputation up')})}
 checkUnlocks()}

/* ---------- bumping into friends at lectures and events ---------- */
// Where a friend's routine puts them at a given game minute (lectures and events are
// checked at the time they happened, not after the time skip).
function routineAt(p,m){const g0=gameMin;gameMin=m;try{return routine(p)}finally{gameMin=g0}}
const PLACE_N={market:'the Night Market jam',stadium:'the inter-hall match'};
const MEETLINES={
 esi:{lecture:['"You made it! I saved you a seat."','"Did you catch that last part? I\'ll explain it at Balme."','"Ei, this lecturer talks fast oo. Let\'s compare notes later."'],
  market:['"Ah, you came! I never come to these things, but Kojo dragged me."','"Okay okay, one dance. Then kelewele."'],
  stadium:['"I don\'t even understand football, but this is fun!"']},
 kojo:{lecture:['"Chale, wake me up if he asks a question."','"You came to class? Respect."'],
  market:['"My guy! The jam is hot tonight!"','"Chale, see the crowd! Let\'s chop and gist."'],
  stadium:['"Commonwealth for the win! Vandals!"','"Did you see that goal, chale?!"']},
 abena:{lecture:['"Good, you\'re here. I\'m taking attendance today."','"Sit in front. The exam questions come from this one."'],
  market:['"Even class reps need a break."'],stadium:['"I\'m only here for my hall."']}};
const MEETGAIN={lecture:3,market:5,stadium:4};
// One friend, one place: friendship goes up once a day and they say something.
// Returns the line they said, or null if they weren't there or you already met today.
function friendAt(k,v,at){const f=FRIENDS[k],p=NAMED[k];if(!f||!p||!st)return null;at=at===undefined?gameMin:at;
 const g=routineAt(p,at);if(g.sleep||g.gone||g.k!==v)return null;
 const kind=PLACE_N[v]?v:'lecture',fk='met'+k+'@'+v;if(st.flags[fk]===Math.floor(at/1440))return null;
 st.flags[fk]=Math.floor(at/1440);addRel(k,MEETGAIN[kind]);
 const line=pick((MEETLINES[k]||MEETLINES.esi)[kind]);
 if(near(p))say(p,line.replace(/"/g,''),3);
 if(kind==='lecture'){card(f.n+' was in class too',line+' Friendship '+Math.round(rel(k))+'/100.',[
   {t:'Sit with '+f.n,d:'+1 friendship',fn:()=>{addRel(k,1);toast(f.n+' is happy you sat together')}}],f.c);checkUnlocks();persist()}
 return line}
// Called after you join an event (Friday jam, Saturday match): every friend there joins in.
function meetCheck(v,at){if(!st)return[];const met=[];for(const k in FRIENDS){const line=friendAt(k,v,at);if(line)met.push([k,line])}
 if(!met.length)return met;
 const txt=met.map(([k,l])=>FRIENDS[k].n+': '+l).join('  ')+' '+met.map(([k])=>FRIENDS[k].n+' '+Math.round(rel(k))).join(', ')+'.';
 card('Friends at '+(PLACE_N[v]||'the event'),txt,[{t:'Stay with them a bit',d:'+1 friendship each',fn:()=>{met.forEach(([k])=>addRel(k,1));toast('Good times with your friends')}}],FRIENDS[met[0][0]].c);
 checkUnlocks();persist();return met}

/* ---------- campus students you've met are remembered between visits ---------- */
// Random students get a fresh name every time the game loads. Anyone you've actually met
// (talked to or helped) is saved in st.acq with their identity and memory, and is put back
// on one of the random students the next time the game loads.
const ACQ_MAX=40,ACQ_KEYS=['name','trait','home','dept','food','friend','hash','c','sk','pant'];
function acqData(p){const o={};for(const k of ACQ_KEYS)o[k]=p[k];o.rel=Math.round(p.rel);
 const m=p.mem||{};o.mem={};for(const k of['met','helped','hit','paid','ign'])if(m[k])o.mem[k]=m[k];return o}
function rememberPed(p){if(!st||!p||p.named||p.lect||p.fixed)return;
 if(!p.aid){const ids=Object.keys(st.acq);
  if(ids.length>=ACQ_MAX){const drop=ids.map(id=>[id,st.acq[id]]).sort((a,b)=>((a[1].mem&&a[1].mem.helped?100:0)+a[1].rel)-((b[1].mem&&b[1].mem.helped?100:0)+b[1].rel))[0][0];
   delete st.acq[drop];for(const q of peds)if(q.aid===drop)delete q.aid}
  p.aid='a'+(++st.acqN)}
 st.acq[p.aid]=acqData(p);persist()}
function acqSync(){if(!st)return;for(const p of peds)if(p.aid&&st.acq[p.aid])st.acq[p.aid]=acqData(p)}
function acqRestore(){if(!st||!st.acq)return;const free=peds.filter(p=>!p.named&&!p.lect&&!p.fixed&&!p.aid);let i=0;
 for(const id in st.acq){const a=st.acq[id],p=free[i];if(!a||typeof a!=='object'||typeof a.name!=='string'){delete st.acq[id];continue}if(!p)break;i++;
  for(const k of ACQ_KEYS)if(a[k]!==undefined)p[k]=a[k];
  if(!TRAITS[p.trait])p.trait='friendly';if(!P[p.home])p.home=pidx(PHALLS);if(!P[p.dept])p.dept=pidx(PDEPTS);if(!P[p.food])p.food=pidx(PFOOD);if(!P[p.friend])p.friend=pidx(PHALLS);
  p.rel=Number.isFinite(a.rel)?cl(a.rel):30;p.mem=Object.assign({},a.mem||{},{met:1});delete p.look;p.aid=id}}
