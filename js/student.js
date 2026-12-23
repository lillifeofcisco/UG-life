// Student life: health, hunger, energy, academic performance, MoMo, GPA, reputation and
// level, plus the places where you eat, sleep, study, exercise, see a doctor and go to
// lectures. Every stat changes what you can do (see "abilities" below).

/* ---------- stats ---------- */
const ST0={hp:95,hun:65,en:42,ac:78,rep:65,fit:30,gpaSum:3.42*20,gpaN:20,lvl:200,exLvl:0,min:7*60+40,
 log:[],chat:[],att:{},lastExam:-1,allow:-1,grades:[],wp:null,tip:0,rel:{},hag:{},unl:[],helped:0,
 nextCall:0,meet:null,debt:null,ign:{},job:null,feed:[],flags:{},docDay:-1,notesDay:-1,calls:{},
 bank:350,bat:82,inv:[],acq:{},acqN:0,hs:{}};
let st=null;
// Fill in anything an old or damaged save is missing. A field of the wrong type (NaN money,
// a string where a list goes) is reset to its default, so one bad value can't break a save.
function stFix(s){if(!s||typeof s!=='object'||Array.isArray(s))s={};
 for(const k in ST0){const d=ST0[k],v=s[k];let bad=v===undefined;
  if(!bad&&typeof d==='number')bad=typeof v!=='number'||!isFinite(v);
  else if(!bad&&Array.isArray(d))bad=!Array.isArray(v);
  else if(!bad&&d&&typeof d==='object')bad=!v||typeof v!=='object'||Array.isArray(v);
  if(bad)s[k]=JSON.parse(JSON.stringify(d))}
 s.bat=clamp(s.bat,0,100);s.inv=s.inv.filter(it=>it&&typeof it==='object'&&typeof it.n==='string');return s}
function initSt(){const s=stFix(save.st);save.st=s;st=s;gameMin=s.min}
if(!save.st&&save.money===50&&!done.size)save.money=125.5;
initSt();
const cl=v=>clamp(v,0,100);
const BARS=['hp','hun','en','ac','rep','fit'];
function addSt(o){for(const k in o)st[k]=BARS.includes(k)?cl(st[k]+o[k]):st[k]+o[k]}
function repName(r){r=r===undefined?st.rep:r;return r>=95?'Campus legend':r>=80?'Popular':r>=60?'Respected':r>=40?'Liked':r>=20?'Known':'Unknown'}
const gpa=()=>st.gpaN?st.gpaSum/st.gpaN:0;
const lvlName=()=>st.lvl>400?'Graduate':'Level '+st.lvl;
const GRADES=[[80,'A',4],[75,'B+',3.5],[70,'B',3],[65,'C+',2.5],[60,'C',2],[55,'D+',1.5],[50,'D',1],[45,'E',.5],[0,'F',0]];

/* ---------- time ---------- */
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const dayN=()=>Math.floor(gameMin/1440),wday=()=>(2+dayN())%7,tod=()=>gameMin%1440;
function hm(m){m=Math.floor(m)%1440;const h=Math.floor(m/60),mm=m%60;return ((h+11)%12+1)+':'+String(mm).padStart(2,'0')+(h<12?' AM':' PM')}
function whenText(m){const d=Math.floor(m/1440)-dayN();return (d===0?'':d===1?'Tomorrow ':DAYS[(2+Math.floor(m/1440))%7]+' ')+hm(m)}

/* ---------- lecturers and courses ---------- */
const LECT={
 mensah:{n:'Prof. Mensah',p:'Strict',late:5,ac:6,miss:-4,desc:'Strict. Locks the door 5 minutes after the start.',c:'#1f2937',pant:'#111'},
 owusu:{n:'Dr. Owusu',p:'Funny',late:40,ac:4,en:3,rep:1,miss:-2,desc:'Funny and relaxed. Lets you in up to 40 minutes late.',c:'#b45309',pant:'#1f2a44'},
 asante:{n:'Dr. Asante',p:'Tough',late:15,ac:6,miss:-3,ask:1,desc:'Tough. Asks surprise questions in class.',c:'#7f1d1d',pant:'#111'},
 boateng:{n:'Dr. Boateng',p:'Kind',late:30,ac:5,tip:1,miss:-2,desc:'Kind. Drops exam hints in class.',c:'#065f46',pant:'#2c3e50'}};
const COURSES={
 100:[['ECON 101','Introduction to Economics','mensah','jqb'],['ECON 103','Introductory Mathematics for Economists','boateng','econ'],['STAT 101','Introduction to Statistics','owusu','stats'],['STAT 103','Probability I','asante','nblock']],
 200:[['ECON 201','Intermediate Microeconomics','mensah','jqb'],['ECON 203','Intermediate Macroeconomics','boateng','econ'],['STAT 211','Probability Distributions','owusu','stats'],['STAT 213','Statistical Methods','asante','nblock']],
 300:[['ECON 301','Microeconomic Theory','mensah','jqb'],['ECON 303','Macroeconomic Theory','boateng','econ'],['STAT 331','Statistical Inference','owusu','stats'],['STAT 333','Regression Analysis','asante','nblock']],
 400:[['ECON 401','Advanced Microeconomics','mensah','jqb'],['ECON 405','Econometrics','boateng','econ'],['STAT 441','Time Series Analysis','owusu','stats'],['STAT 445','Sampling Techniques','asante','nblock']]};
const TT={1:[1,2],2:[0,3],3:[2,1],4:[3,0],5:[0,2]};
const SLOT=[8*60,13*60];
const courses=()=>COURSES[Math.min(400,st.lvl)];
function lecturesOn(d){const wd=(2+d)%7;if(!TT[wd])return[];return TT[wd].map((ci,s)=>{const c=courses()[ci];return{code:c[0],title:c[1],lec:LECT[c[2]],lk:c[2],v:c[3],at:d*1440+SLOT[s],key:d+'-'+s}})}
function nextLecture(){for(let d=dayN();d<dayN()+8;d++)for(const l of lecturesOn(d))if(l.at+l.lec.late>gameMin&&!st.att[l.key])return l;return null}

/* ---------- messages ---------- */
let notifT=0,notifFrom='';
function msg(from,text,quiet){st.chat.push({f:from,t:text,m:gameMin,r:0});if(st.chat.length>80)st.chat.shift();if(!quiet)notify(from,text);persist();phoneBadge()}
function notify(from,text){notifFrom=from;const e=$('notif');e.innerHTML='<b>'+esc(from)+'</b><span>'+esc(text)+'</span>';e.style.display='block';notifT=4.5;try{tone(1180,.08,'sine',.05);tone(1480,.1,'sine',.05,0,.1)}catch(x){}}

/* ---------- time passing ---------- */
// While you play, h is one for every real minute (studentUpdate), so a new student (65 hunger,
// 42 energy) can go a full hour without eating or sleeping. Tested in tests/student.test.cjs.
const DRAIN={hun:.6,hunSleep:.3,en:.25,enRun:.2};
function decayH(h,sleep){
 if(sleep){addSt({hun:-DRAIN.hunSleep*h,ac:-.1*h})}
 else addSt({hun:-DRAIN.hun*h,en:-DRAIN.en*(st.hun<20?2:1)*h,ac:-.3*h,rep:-.2*h,fit:-.15*h});
 if(st.hun<=0)addSt({hp:-10*h});if(st.en<=0)addSt({hp:-6*h});
 if(st.hun>40&&st.en>25)addSt({hp:(sleep?3:2)*h})}
function passTime(m,sleep){let left=m;while(left>0){const s=Math.min(60,left);decayH(s/60,sleep);left-=s}gameMin+=m;st.min=gameMin;if(typeof chg!=='undefined'&&chg&&st.bat!==undefined)st.bat=Math.min(100,st.bat+m*.9);studentChecks();persist()}

/* ---------- abilities ---------- */
function walkMul(){let m=1;if(st.en<25)m-=.2;if(st.en<10)m-=.15;if(st.hp<40)m-=.15;if(st.hun<15)m-=.1;return Math.max(.45,m)}
function canRun(){return st.en>=10&&st.hp>=20}
function runMul(){return 1+st.fit/400+(st.hs&&st.hs.shoes?.12:0)}
function driveMul(){return st.en<12||st.hp<25?.75:1}
function studyEff(){return(st.en<20?.5:1)*(st.hun<20?.7:1)*(st.hp<40?.8:1)}
function hurt(s){if(!player.veh)return;const d=Math.max(0,(s-170)/35)*(player.veh.kind==='okada'?1.8:1);if(d<=0)return;addSt({hp:-d});if(d>=3)floats.push({x:player.x,y:player.y-30,text:'-'+Math.round(d)+' health',c:'#ff7676',t:1.4})}

/* ---------- places ---------- */
const SPOTS=[],spotFns=[];
function spot(k,kind,label,p,extra){if(!p)return;SPOTS.push(Object.assign({k,kind,label,x:p.x,y:p.y,r:52},extra||{}))}
const HALLS=['commonwealth','volta','legon','akuafo','sarbah','jubilee','ish','pent','au','evandy','bani','empire','vikings','limann','kwapong','sey','aka'];
const EAT={
 market:{n:'Night Market',vendor:'akos',menu:[['Waakye with shito',15,45,4],['Kelewele',8,22,2],['Banku and tilapia',30,65,4],['Sobolo',4,6,10]]},
 bush:{n:'Bush Canteen',vendor:'dede',menu:[['Jollof and chicken',35,60,5],['Fried rice and egg',28,55,4],['Indomie and egg',18,48,3],['Bottled water',3,2,6]]},
 mall:{n:'Legon Mall food court',vendor:null,menu:[['Shawarma',50,62,4],['Pizza slice',40,45,3],['Ice cream',25,15,12],['Smoothie',30,12,16]]}};
spot('market','eat','Eat at the Night Market',P.market,{r:95});
spot('bush','eat','Eat at Bush Canteen',P.bush);
HALLS.forEach(k=>spot(k,'sleep',k==='commonwealth'?'Sleep in your room':'Rest at '+BK[k].s,P[k]));
['balme','nblock','ugbs','ugbsgrad','econ','stats','jqb','maths'].forEach(k=>spot(k,'study',(k==='balme'?'Study at ':'Study at ')+BK[k].s,P[k],{exam:['jqb','nblock'].includes(k)}));
spot('greatHall','exam','Write an exam at the Great Hall',P.greatHall);
spot('stadium','gym','Exercise at the stadium',P.stadium,{r:110});
spot('oval','gym','Exercise at the Athletic Oval',P.oval,{r:100});
spot('court','gym','Play basketball',{x:ZK.court.x+ZK.court.w/2,y:ZK.court.y+ZK.court.h/2},{r:90,ball:1});
spot('pool','gym','Swim training with the coach',{x:poolSide.chair.x-26,y:poolSide.chair.y+2},{r:34,swim:1});
spot('hospital','doc','See a doctor at UG Hospital',P.hospital);
spot('medical','doc','Check-up at the Medical Centre',P.medical,{free:1});
const KIND_ICON={eat:'🍲',sleep:'🛏️',study:'📚',exam:'📝',gym:'🏃',doc:'➕',lecture:'🎓',job:'💼',meet:'🤝',order:'📶'};
function lectureSpot(){for(const l of lecturesOn(dayN())){if(st.att[l.key])continue;if(gameMin>=l.at-30&&gameMin<=l.at+l.lec.late){const p=P[l.v];return{k:'lec',kind:'lecture',label:'Attend '+l.code+' with '+l.lec.n,x:p.x,y:p.y,r:60,l}}}return null}
function allSpots(){const a=[];const l=lectureSpot();if(l)a.push(l);for(const f of spotFns){const s=f();if(s)a.push(s)}return a.concat(SPOTS)}
function nearSpot(){if(player.veh||player.sw||mode!=='play')return null;let best=null,bd=1e9;for(const s of allSpots()){const d=dist(player,s);if(d<s.r&&d<bd){bd=d;best=s}}return best}

/* ---------- action cards ---------- */
let cardOpts=[];
let cardNot=null;
function card(title,text,opts,col,onNot,notText){cardNot=onNot||null;$('actH').textContent=title;$('actP').textContent=text||'';$('actK').style.background=col||'var(--gold)';
 const box=$('actO');box.innerHTML='';cardOpts=opts.concat([{t:notText||'Not now',alt:1,fn:onNot||null}]);
 cardOpts.forEach((o,i)=>{const b=document.createElement('button');b.className='big'+(o.alt?' alt':'')+(o.dis?' dis':'');b.innerHTML='<span>'+esc((i<9&&!touchUI?(i+1)+'. ':'')+o.t)+'</span><small>'+esc(o.d||'')+'</small>';b.addEventListener('click',()=>pickOpt(i));box.appendChild(b)});
 $('actOv').classList.add('show');mode='actCard'}
function pickOpt(i){const o=cardOpts[i];if(!o)return;if(o.dis){toast(o.why||'You can\'t do that right now');return}$('actOv').classList.remove('show');mode='play';cardNot=null;if(o.fn)o.fn();renderMoney()}
function closeCard(){$('actOv').classList.remove('show');mode='play';const f=cardNot;cardNot=null;if(f)f()}
function pay(n,label){if(save.money<n-1e-9){toast('Not enough MoMo. You have '+fmtM(save.money));return false}cash(-n,null,label);return true}

function useSpot(s){
 if(s.kind==='eat')return eatCard(s.k);
 if(s.kind==='sleep')return sleepCard(s);
 if(s.kind==='study')return studyCard(s);
 if(s.kind==='exam')return examCard(s);
 if(s.kind==='gym')return gymCard(s);
 if(s.kind==='doc')return docCard(s);
 if(s.kind==='lecture')return lectureCard(s.l);
 if(s.use)return s.use()}

/* eating, with haggling at the vendors */
function vend(v){return typeof VENDORS!=='undefined'?VENDORS[v]:null}
function priceFor(k,base){const v=EAT[k].vendor;let p=base;if(v&&(st.rel[v]||0)>=70)p*=.9;return Math.round(p*2)/2}
function eatCard(k){const E=EAT[k],v0=E.vendor&&vend(E.vendor),v=v0&&!(v0.p&&v0.p.hidden)?v0:null;
 const ev=eventNow();const opts=E.menu.map(([n,pr,h,e])=>{const p=priceFor(k,pr);return{t:n+'  '+fmtM(p),d:'+'+h+' hunger'+(e?', +'+e+' energy':''),dis:st.hun>=97,why:'You are full',fn:()=>v?haggle(k,n,p,h,e):buy(k,n,p,h,e)}});
 if(v0&&!v)opts.length&&(opts[0].d+=' · '+v0.n+' is closed, so no haggling');
 if(k!=='mall')opts.push({t:'Hang out with friends  '+fmtM(10),d:'1 hour · +5 reputation',fn:()=>{if(pay(10,'Hangout at '+E.n)){passTime(60);addSt({rep:5,en:-3,hun:4});toast('Good vibes. Reputation up')}}});
 else opts.push({t:'Watch a movie  '+fmtM(45),d:'2 hours · +4 reputation, +6 energy',fn:()=>{if(pay(45,'Movie at Legon Mall')){passTime(120);addSt({rep:4,en:6});toast('Nice film. You feel rested')}}});
 if(ev&&ev.k===k)opts.unshift({t:ev.n,d:'1 hour · free · +9 reputation',fn:()=>{const at=gameMin;passTime(60);addSt({rep:9,en:-6});toast('You owned the dance floor. Reputation up');if(typeof meetCheck==='function')meetCheck(k,at)}});
 card(E.n,(v?v.n+' is serving. ':'')+'You have '+fmtM(save.money)+'. Hunger '+Math.round(st.hun)+'%.',opts,'#f59e0b')}
// buy() lives in interact.js: you pay, take the food, then eat it or bag it
function haggle(k,n,p,h,e){const V=vend(EAT[k].vendor),vk=EAT[k].vendor,hg=st.hag[vk]&&st.hag[vk].d===dayN()?st.hag[vk]:(st.hag[vk]={d:dayN(),f:0});
 if(hg.f>=3)return card(V.n,'"You again? No more haggling today. '+fmtM(p)+', fixed."',[{t:'Pay '+fmtM(p),fn:()=>buy(k,n,p,h,e)}],'#f59e0b');
 const off=c=>Math.round(p*(1-c)*2)/2;
 card(V.n,'"'+n+'? '+fmtM(p)+', my dear."',[
  {t:'Pay '+fmtM(p),d:V.n+' will like you a bit more',fn:()=>{st.rel[vk]=cl((st.rel[vk]||30)+1);buy(k,n,p,h,e)}},
  {t:'Ask for '+fmtM(off(.2)),d:'A fair ask',fn:()=>tryOffer(k,n,p,h,e,.2)},
  {t:'Ask for '+fmtM(off(.4)),d:'Cheeky. She may get annoyed',fn:()=>tryOffer(k,n,p,h,e,.4)}],'#f59e0b')}
function tryOffer(k,n,p,h,e,c){const vk=EAT[k].vendor,V=vend(vk),hg=st.hag[vk],rel=st.rel[vk]||30;
 const pr=clamp(V.base+rel/150+st.rep/400-c*1.6,.03,.95),o=Math.round(p*(1-c)*2)/2;
 if(Math.random()<pr){say(near(V.p)||player,pick(V.yes),2);toast(V.n+': "'+pick(V.yes)+'"');buy(k,n,o,h,e);return}
 hg.f++;if(c>=.4)st.rel[vk]=cl(rel-2);const ct=Math.round(p*(1-c/2.5)*2)/2;
 card(V.n,'"'+pick(V.no)+' '+fmtM(ct)+', last price."',[{t:'Deal at '+fmtM(ct),fn:()=>buy(k,n,ct,h,e)},{t:'Walk away',alt:0,d:'She will remember',fn:()=>{st.rel[vk]=cl((st.rel[vk]||30)-1);toast('You walked away')}}],'#f59e0b')}
function near(p){return p&&!p.hidden&&dist(p,player)<200?p:null}

/* sleeping */
function sleepCard(s){const own=s.k==='commonwealth',t=tod();
 if(!own&&st.rep<40)return card(BK[s.k].n,'Nobody here knows you well enough to let you rest in their room. Your own room is in Commonwealth Hall.',[],'#6366f1');
 const night=t>=20*60||t<5*60,toMorn=((6*60+30)-t+1440)%1440;
 card(own?'Your room, Commonwealth Hall':BK[s.k].n,'Energy '+Math.round(st.en)+'%. Sleeping passes time and restores energy. You still get a bit hungry.',[
  {t:'Take a nap',d:'2 hours · +22 energy',fn:()=>sleep(120)},
  night?{t:'Sleep until 6:30 AM',d:Math.round(toMorn/60)+' hours · full rest',fn:()=>sleep(toMorn)}:{t:'Sleep for 8 hours',d:'+75 energy, +10 health',fn:()=>sleep(480)}],'#6366f1')}
function sleep(m){fade(()=>{passTime(m,true);addSt({en:Math.min(85,m/60*10.5),hp:m>=360?6:2});banner(m>=360?'Good morning!':'Refreshed',hm(gameMin)+' · Energy '+Math.round(st.en)+'%')})}
function fade(fn){const f=$('fade');f.classList.add('on');setTimeout(()=>{fn();setTimeout(()=>f.classList.remove('on'),350)},450)}

/* studying and exams */
function studyCard(s){const lib=s.k==='balme',eff=studyEff()*(lib?1.3:1);
 const opts=[{t:'Study for 1 hour',d:'+'+(2.6*eff).toFixed(1)+' academic, -6 energy',dis:st.en<8,why:'Too tired to read. Get some sleep.',fn:()=>study(1,eff)},
  {t:'Study for 3 hours',d:'+'+(7.8*eff).toFixed(1)+' academic, -18 energy',dis:st.en<20,why:'Too tired for a long session. Nap first.',fn:()=>study(3,eff)}];
 if(s.exam)opts.push(examOpt());
 card(BK[s.k].n,'Academic performance '+Math.round(st.ac)+'%. '+(eff<1?'You are tired or hungry, so you learn less. ':'')+(lib?'Balme is quiet, so you learn faster here.':''),opts,'#3b82f6')}
function study(h,eff){fade(()=>{passTime(h*60);addSt({ac:2.6*h*eff,en:-6*h});toast('Academic performance '+Math.round(st.ac)+'%')})}
function examCard(s){card('Great Hall','Exams run from 8 AM to 5 PM. You can write one a day.',[examOpt()],'#8b5cf6')}
function nextCourse(){const done2=st.grades.filter(g=>g.l===st.lvl).map(g=>g.c);return courses().find(c=>!done2.includes(c[0]))}
function examOpt(){const t=tod(),c=nextCourse();
 if(st.lvl>400)return{t:'You have graduated',dis:1,why:'No more exams. Congratulations!'};
 const ok=t>=8*60&&t<=17*60&&st.lastExam!==dayN();
 return{t:'Write the '+c[0]+' exam',d:'3 hours · grade depends on academic performance',dis:!ok,why:st.lastExam===dayN()?'You already wrote an exam today':'Exams run from 8 AM to 5 PM',fn:()=>writeExam(c)}}
function writeExam(c){fade(()=>{
 let sc=st.ac+(st.tip||0)+((st.rel.esi||0)>=60?3:0)-(st.en<20?8:0)-(st.hp<40?6:0)-(st.hun<20?5:0)+R(-7,7);sc=clamp(Math.round(sc),0,100);st.tip=0;
 const g=GRADES.find(x=>sc>=x[0]);st.gpaSum+=g[2];st.gpaN++;st.grades.push({c:c[0],g:g[1],s:sc,l:st.lvl});st.lastExam=dayN();st.exLvl++;
 passTime(180);addSt({en:-15,rep:g[2]>=3.5?2:g[2]===0?-2:0});
 banner(g[1]+' in '+c[0],'Score '+sc+'% · GPA '+gpa().toFixed(2),g[2]<1);g[2]>=2?sfx.win():sfx.lose();
 if(st.exLvl>=4){st.exLvl=0;st.lvl+=100;setTimeout(()=>{banner(st.lvl>400?'You graduated!':'Level '+st.lvl+'!',st.lvl>400?'Final GPA '+gpa().toFixed(2):'New courses are on your timetable');sfx.win()},3300);msg('Abena (class rep)',st.lvl>400?'Congratulations, graduate! See you at the Great Hall.':'Welcome to Level '+st.lvl+'. New timetable is out, check Courses.')}
 persist()})}

/* exercise */
function gymCard(s){const o=[];const ev=eventNow();
 if(s.ball)o.push({t:'Pick-up basketball',d:'1 hour · +8 health, +5 fitness, +4 reputation',dis:st.en<20,why:'Too tired to play',fn:()=>work(60,{hp:8,fit:5,rep:4,en:-20,hun:-10})});
 else if(s.swim)o.push({t:'Swim training  '+fmtM(10),d:'45 min · +12 health, +6 fitness',dis:st.en<16,why:'Too tired to swim',fn:()=>{if(pay(10,'Swimming pool'))work(45,{hp:12,fit:6,en:-16,hun:-10})}});
 else{o.push({t:'Jog four laps',d:'30 min · +6 health, +4 fitness, -12 energy',dis:st.en<15,why:'Too tired to jog',fn:()=>work(30,{hp:6,fit:4,en:-12,hun:-6,rep:s.k==='stadium'?1:0})});
  o.push({t:'Full training session',d:'1 hour · +12 health, +8 fitness, -24 energy',dis:st.en<28,why:'Not enough energy for full training',fn:()=>work(60,{hp:12,fit:8,en:-24,hun:-12})})}
 if(ev&&ev.k===s.k)o.unshift({t:ev.n,d:'1 hour · +7 reputation',fn:()=>{const at=gameMin;passTime(60);addSt({rep:7,en:-4});toast('What a match! Reputation up');if(typeof meetCheck==='function')meetCheck(s.k,at)}});
 card(s.label.replace('Exercise at ','').replace(/^\w/,c=>c.toUpperCase()),'Health '+Math.round(st.hp)+'% · Fitness '+Math.round(st.fit)+'%. Fitness makes you sprint faster and tire less.',o,'#10b981')}
function work(m,d){fade(()=>{passTime(m);addSt(d);toast('Health '+Math.round(st.hp)+'% · Fitness '+Math.round(st.fit)+'%')})}

/* doctor */
function docCard(s){if(s.free)return card('Students Medical Centre','A quick free check-up, once a day.',[{t:'Free check-up',d:'30 min · +12 health',dis:st.docDay===dayN(),why:'You already had a check-up today',fn:()=>{st.docDay=dayN();work(30,{hp:12})}}],'#ef4444');
 card('UG Hospital','Health '+Math.round(st.hp)+'%.',[{t:'See a doctor  '+fmtM(30),d:'1 hour · +45 health',fn:()=>{if(pay(30,'UG Hospital'))work(60,{hp:45})}}],'#ef4444')}

/* lectures */
function lectureCard(l){const late=Math.max(0,Math.round(gameMin-l.at));
 card(l.code+' · '+l.title,l.lec.n+'. '+l.lec.desc+(late>0?' You are '+late+' minutes late.':''),[{t:'Go in and attend',d:'2 hours · +'+l.lec.ac+' academic',fn:()=>attend(l)}],'#7c3aed')}
function attend(l){fade(()=>{st.att[l.key]='y';const L=l.lec;passTime(Math.max(30,l.at+120-gameMin));addSt({ac:L.ac*studyEff(),en:-8+(L.en||0),rep:L.rep||0});let note='';
 if(L.ask){if(st.ac>=75){addSt({rep:3});note=' Dr. Asante asked you a question and you nailed it.'}else if(st.ac<60){addSt({rep:-2});note=' Dr. Asante asked you a question and you froze.'}}
 if(L.tip){st.tip=5;note=' Dr. Boateng dropped a hint for the next exam.'}
 toast(l.code+' done. Academic '+Math.round(st.ac)+'%.'+note);if(typeof friendAt==='function')friendAt('esi',l.v,Math.max(l.at,Math.min(gameMin-1,l.at+60)))})}

/* events */
function eventNow(){const wd=wday(),t=tod()/60;if(wd===5&&t>=20)return{k:'market',n:'Join the Friday Night Market jam'};if(wd===6&&t>=15&&t<18)return{k:'stadium',n:'Watch the inter-hall football match'};return null}

/* ---------- checks that run over time ---------- */
const warned={};
function warn(k,on,text){if(on&&!warned[k]){warned[k]=1;toast(text)}else if(!on)warned[k]=0}
function studentChecks(){
 const d=dayN();
 for(const l of lecturesOn(d)){if(st.att[l.key])continue;
  if(gameMin>=l.at-30&&gameMin<l.at&&!st.flags['r'+l.key]){st.flags['r'+l.key]=1;notify('Courses',l.code+' at '+BK[l.v].s+' at '+hm(l.at)+' with '+l.lec.n)}
  if(gameMin>=l.at+2&&gameMin<l.at+l.lec.late&&!st.flags['w'+l.key]&&dist(player,P[l.v])>220){st.flags['w'+l.key]=1;if((st.rel.esi||0)>=25)msg('Esi',pick(['Ei, where are you? The lecturer is already here oo.','You dey come? '+l.lec.n+' has started.','Chale, '+l.code+' has started. I saved you a seat.']))}
  if(gameMin>=l.at+l.lec.late){st.att[l.key]='n';addSt({ac:l.lec.miss});toast('You missed '+l.code+'. Academic '+Math.round(st.ac)+'%')}}
 if(wday()===1&&tod()>=7*60&&st.allow!==d){st.allow=d;cash(100,null,'Allowance from Mum');msg('Mum','I have sent your feeding money for the week, GH₵100. Don\'t spend it all on Indomie.')}
 if(st.hp<=0)faint()}
// put the player down on the ground somewhere else, whatever height they were at (Legon Hill is high)
function setDown(x,y){player.x=x;player.y=y;player.z=landH(x,y);player.vz=0;collide(player,8);player.z=landH(player.x,player.y)}
let fainting=false; // one faint at a time: time passes in hospital, and that checks your health again
function faint(){if(fainting)return;fainting=true;const bill=Math.min(save.money,40);fade(()=>{if(player.pose)standUp();Swim.leave();player.ins=null;player.act=null;if(player.veh){player.veh.spd=0;player.veh=null}if(mis){toast('Mission dropped');endMis()}
 const h=P.hospital;setDown(h.x,h.y);st.hp=60;passTime(180,true);st.hp=60;fainting=false;addSt({hun:Math.max(0,40-st.hun),en:Math.max(0,40-st.en)});if(bill>0)cash(-bill,null,'Hospital bill');
 banner('You fainted','You woke up at UG Hospital'+(bill>0?' · bill '+fmtM(bill):''),1);msg('Mum','The hospital called me! Please eat well and sleep. Your health comes first.')})}

let stT=0,lastSx=null;
function studentUpdate(dt){const h=dt/60;
 decayH(h,false);
 if(!player.veh&&player.ran)addSt({en:-DRAIN.enRun*h*(1-st.fit/250)});player.ran=false;
 if(notifT>0){notifT-=dt;if(notifT<=0)$('notif').style.display='none'}
 stT+=dt;if(stT>2){stT=0;st.min=gameMin;studentChecks();persist();
  warn('hun',st.hun<20,'You are hungry. Eat at the Night Market, Bush Canteen or Legon Mall.');
  warn('en',st.en<20,'You are tired. Sleep in your room at Commonwealth Hall, or take a nap.');
  warn('hp',st.hp<30,'Your health is low. Eat, rest, or see a doctor at UG Hospital.');
  if(st.rep>=60&&Math.random()<.35){const p=peds.find(p=>!p.hidden&&!p.guard&&!p.bub&&dist(p,player)<110&&p.state!=='fallen');if(p)say(p,pick(['Chale!','How far?','Hello o!','My guy!','Sharp sharp!']),1.4)}}
 if(st.wp&&!player.veh&&dist(player,st.wp)<70||st.wp&&player.veh&&dist(player,st.wp)<110){toast('You have arrived at '+st.wp.n);st.wp=null}}

/* ---------- HUD ---------- */
const fmtPct=v=>Math.round(v)+'%';
let lastStats='';
function studentHud(){const v=[st.hp,st.hun,st.en,st.ac].map(Math.round),key=v.join(',');if(key===lastStats)return;lastStats=key;
 [['Hp',v[0]],['Hun',v[1]],['En',v[2]],['Ac',v[3]]].forEach(([k,x])=>{$('b'+k).style.width=x+'%';$('v'+k).textContent=x+'%';$('s'+k).classList.toggle('low',x<25)})}
function cardHTML(){const bar=(n,v,c)=>`<div class="sc"><span>${n}</span><b>${Math.round(v)}%</b><i><u style="width:${Math.round(v)}%;background:${c}"></u></i></div>`;
 return bar('Health',st.hp,'#ef4444')+bar('Hunger',st.hun,'#f59e0b')+bar('Energy',st.en,'#eab308')+bar('Academic performance',st.ac,'#3b82f6')+bar('Fitness',st.fit,'#10b981')+
 `<div class="sc2"><div><span>MoMo balance</span><b>${fmtM(save.money)}</b></div><div><span>Current GPA</span><b>${gpa().toFixed(2)}</b></div><div><span>Social reputation</span><b>${repName()}</b></div><div><span>Academic level</span><b>${lvlName()}</b></div></div>`}
function spotIcons2D(vis){ctx.textAlign='center';ctx.textBaseline='middle';
 for(const s of allSpots()){if(!vis(s.x,s.y,40))continue;const b=Math.sin(tNow*3+s.x)*2;ctx.fillStyle='rgba(14,18,26,.72)';ctx.beginPath();ctx.arc(s.x,s.y-24+b,13,0,7);ctx.fill();ctx.strokeStyle=s.kind==='lecture'||s.kind==='job'||s.kind==='meet'?'#fcd116':'rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.stroke();ctx.font='14px sans-serif';ctx.fillText(KIND_ICON[s.kind]||'•',s.x,s.y-23+b)}}

/* waypoint shared by the top view, maps and 3D */
function guideT(){return mis?target():st.wp}
function guideCol(){return mis?mis.m.col:'#22d3ee'}
