// The smartphone: a home screen with the time, today's day and your next lecture, and ten
// apps: Chats, MoMo, UG Map, Courses, Campus Ride, Camera, Legon Feed, Contacts, Jobs and Hustle.
// Open it with Q or the phone button. The world pauses while it is open.

/* ---------- helpers ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SVG=p=>`<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const APPS=[
 ['chats','Chats','#15803d','<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/>'],
 ['momo','MoMo','#d4a106','<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.3"/>'],
 ['map','UG Map','#2563eb','<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'],
 ['courses','Courses','#7c3aed','<path d="M3 5h6a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5h-6a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H21z"/>'],
 ['ride','Campus Ride','#374151','<path d="M5 16V11l2-5h10l2 5v5"/><path d="M4 16h16v2H4z"/><circle cx="7.5" cy="18.5" r="1.5"/><circle cx="16.5" cy="18.5" r="1.5"/><path d="M5 11h14"/>'],
 ['camera','Camera','#475569','<path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'],
 ['feed','Legon Feed','#db2777','<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'],
 ['contacts','Contacts','#0f766e','<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'],
 ['jobs','Jobs','#c2410c','<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>'],
 ['hustle','Hustle','#0d9488','<path d="M4 20V13M9 20V9M14 20v-9M19 20V4"/>']];
const APPC={};APPS.forEach(a=>APPC[a[0]]=a);
let phApp=null,phSub=null,photo=null,photoOn=false;
const unread=()=>st.chat.filter(c=>!c.r).length;
function phoneBadge(){const b=$('phBadge');if(!b)return;const n=unread();b.textContent=n>9?'9+':n;b.style.display=n?'flex':'none'}
const PLACES=['commonwealth','volta','legon','akuafo','sarbah','jubilee','limann','kwapong','sey','aka','pent','balme','jqb','econ','stats','nblock','nb','ugbs','ugbsgrad','maths','greatHall','registry','ugcs','physics','chemistry','engsci','gcb','cafeteria','bush','market','mall','stadium','oval','pool','hospital','medical','gate'];
function placeName(k){return k==='commonwealth'?'Commonwealth Hall (your room)':P[k]&&P[k].n||BK[k]&&BK[k].n||ZK[k]&&ZK[k].n||k}
function placePos(k){if(P[k])return{x:P[k].x,y:P[k].y};if(k==='pool')return{x:POOL.x-30,y:POOL.cy};const z=ZK[k];return{x:z.x+z.w/2,y:z.y+z.h/2}}
function nearPlace(o,r){let best=null,bd=r||1e9;for(const k of PLACES){const d=dist(o,placePos(k));if(d<bd){bd=d;best=k}}return best}
const shortName=k=>BK[k]?BK[k].s:placeName(k);

/* ---------- open, close, draw ---------- */
function openPhone(app){if(mode!=='play'&&mode!=='phone')return;if(photoOn)return;audio();mode='phone';phApp=app||null;phSub=null;$('phoneOv').classList.add('show');drawPhone()}
function closePhone(){$('phoneOv').classList.remove('show');if(mode==='phone')mode='play';phApp=null;phSub=null}
function phBack(){if(phSub){phSub=null;drawPhone()}else if(phApp){phApp=null;drawPhone()}else closePhone()}
function go(app,sub){phApp=app;phSub=sub||null;drawPhone()}
function drawPhone(){const s=$('phScr');s.innerHTML=statusBar()+(phApp?appView():homeView())+'<button class="phBar" data-a="home" aria-label="Home"></button>';s.scrollTop=0;phoneBadge()}
function batText(){const b=st&&st.bat!==undefined?st.bat:82;return (typeof chg!=='undefined'&&chg?'⚡':'')+Math.round(b)+'%'}
function statusBar(){return `<div class="phSb"><b>${hm(gameMin)}</b><span class="phNotch"></span><span>MTN ▂▄▆ · ${batText()}</span></div>`}
function homeView(){const l=nextLecture(),last=[...st.chat].reverse().find(c=>!c.r)||st.chat[st.chat.length-1];
 const next=l?`Next lecture · ${esc(BK[l.v].s)} · ${l.at>=dayN()*1440+1440?esc(whenText(l.at)):hm(l.at)}`:'No lectures this week';
 return `<div class="phHomeTop"><div class="phDay">${DAYS[wday()]}</div><div class="phNext">${next}</div></div>
 <div class="phGrid">${APPS.map(([k,n,c,p])=>`<button class="app" data-a="open" data-k="${k}"><span class="ic" style="background:${c}">${SVG(p)}${k==='chats'&&unread()?`<i>${unread()}</i>`:k==='hustle'&&orderOpen()?'<i>1</i>':''}</span><span>${n}</span></button>`).join('')}</div>
 ${last?`<button class="phNote" data-a="thread" data-k="${esc(last.f)}"><span class="nAv" style="background:${avCol(last.f)}">${esc(last.f[0])}</span><span><b>${esc(last.f)} · ${gameMin-last.m<3?'Now':esc(ago(last.m))}</b><br>${esc(last.t)}</span></button>`:''}`}
function ago(m){const d=Math.max(0,gameMin-m);return d<60?Math.round(d)+' min ago':d<1440?Math.round(d/60)+' h ago':Math.round(d/1440)+' d ago'}
function avCol(f){const k=f.toLowerCase().split(' ')[0];return FRIENDS[k]?FRIENDS[k].c:f.startsWith('Mum')?'#b45309':f.startsWith('Courses')?'#7c3aed':f.startsWith('Nana')?'#0ea5e9':'#475569'}
function head(t,col){return `<div class="phHead"><button data-a="back" aria-label="Back">‹</button><b>${esc(t)}</b><span class="dotc" style="background:${col}"></span></div>`}
function appView(){const a=APPC[phApp];const f={chats:vChats,momo:vMomo,map:vMap,courses:vCourses,ride:vRide,camera:vCamera,feed:vFeed,contacts:vContacts,jobs:vJobs,hustle:vHustle,photo:vPhoto}[phApp];
 return head(phApp==='photo'?'Your photo':a[1],a?a[2]:'#475569')+'<div class="phBody">'+f()+'</div>'}
const row=(main,sub,btn)=>`<div class="prow"><div><b>${main}</b>${sub?`<small>${sub}</small>`:''}</div>${btn||''}</div>`;
const pbtn=(t,act,k,cls)=>`<button class="pb${cls?' '+cls:''}" data-a="${act}" data-k="${esc(k===undefined?'':k)}">${esc(t)}</button>`;
const bar=(v,c)=>`<i class="pbar"><u style="width:${Math.round(v)}%;background:${c}"></u></i>`;

/* ---------- Chats ---------- */
function vChats(){if(phSub)return vThread(phSub);const th={};for(const c of st.chat){(th[c.f]=th[c.f]||[]).push(c)}
 const ks=Object.keys(th).sort((a,b)=>th[b][th[b].length-1].m-th[a][th[a].length-1].m);if(!ks.length)return '<p class="pmuted">No messages yet.</p>';
 return ks.map(k=>{const l=th[k][th[k].length-1],n=th[k].filter(c=>!c.r).length;return `<button class="prow pclick" data-a="thread" data-k="${esc(k)}"><span class="nAv" style="background:${avCol(k)}">${esc(k[0])}</span><div><b>${esc(k)}</b><small>${esc(l.t)}</small></div>${n?`<em class="pn">${n}</em>`:`<small>${esc(ago(l.m))}</small>`}</button>`}).join('')}
function vThread(k){st.chat.forEach(c=>{if(c.f===k)c.r=1});persist();const fk=k.toLowerCase().split(' ')[0];
 const ms=st.chat.filter(c=>c.f===k).map(c=>`<div class="bub"><span>${esc(c.t)}</span><small>${DAYS[(2+Math.floor(c.m/1440))%7].slice(0,3)} ${hm(c.m)}</small></div>`).join('');
 return (FRIENDS[fk]?`<div class="prow"><div><b>Friendship ${Math.round(rel(fk))}/100</b>${bar(rel(fk),FRIENDS[fk].c)}</div>${pbtn('Call','call',fk)}</div>`:'')+ms}

/* ---------- MoMo ---------- */
function vMomo(){const wk=Math.floor(dayN()/7),ok=st.flags.mumWk!==wk;
 return `<div class="pbig"><small>MoMo balance</small><b>${fmtM(save.money)}</b></div>`+
 row('Ask Mum for money',ok?'Once a week':'You already asked this week',pbtn('Ask','askMum','',ok?'':'off'))+
 (st.debt?row('Kojo owes you '+fmtM(st.debt.amt),'Due '+esc(whenText(st.debt.due))):'')+
 '<h4>Transactions</h4>'+(st.log.length?[...st.log].reverse().map(l=>`<div class="prow"><div><b>${esc(l.t)}</b><small>${DAYS[(2+Math.floor(l.m/1440))%7].slice(0,3)} ${hm(l.m)}</small></div><em class="${l.d<0?'neg':'pos'}">${l.d<0?'-':'+'}${fmtM(Math.abs(l.d))}</em></div>`).join(''):'<p class="pmuted">No transactions yet.</p>')}
function askMum(){const wk=Math.floor(dayN()/7);if(st.flags.mumWk===wk)return toast('Mum: "I sent you money already this week!"');st.flags.mumWk=wk;
 const g=gpa(),amt=g>=3.5?80:g>=3?50:30;cash(amt,null,'From Mum');msg('Mum',g>=3?'Here is '+fmtM(amt)+'. I\'m proud of your GPA. Keep it up!':'Here is '+fmtM(amt)+'. Your GPA must go up, you hear?',true);drawPhone();toast('Mum sent '+fmtM(amt))}

/* ---------- UG Map ---------- */
function vMap(){return (st.wp?row('Waypoint: '+esc(st.wp.n),'Follow the cyan marker',pbtn('Clear','clearWp')):'')+row('Full campus map','See everything at once',pbtn('Open','fullMap'))+
 '<h4>Set a waypoint</h4>'+PLACES.map(k=>{const d=Math.round(dist(player.veh||player,placePos(k))*UNIT_M);return row(esc(placeName(k)),d<1000?d+' m away':(d/1000).toFixed(1)+' km away',pbtn('Go','wp',k))}).join('')}
function setWp(k){const p=placePos(k);st.wp={x:p.x,y:p.y,n:shortName(k)};closePhone();toast('Waypoint set: '+st.wp.n)}

/* ---------- Courses ---------- */
function vCourses(){const done2=st.grades.filter(g=>g.l===st.lvl),nc=nextCourse();
 let h=`<div class="pbig"><small>${esc(lvlName())} · Economics and Statistics</small><b>GPA ${gpa().toFixed(2)}</b></div>`+
 `<div class="prow"><div><b>Academic performance ${Math.round(st.ac)}%</b>${bar(st.ac,'#3b82f6')}</div></div>`+
 row('Exams this level: '+done2.length+' of 4',st.lvl>400?'You have graduated':'Next: '+esc(nc[0])+'. Write it at JQB, N Block or the Great Hall, 8 AM to 5 PM')+(st.tip?row('Exam hint saved','+'+st.tip+' on your next exam'):'');
 h+='<h4>This week</h4>';for(let d=dayN();d<dayN()+7;d++){const ls=lecturesOn(d);if(!ls.length)continue;
  h+=`<div class="pday">${d===dayN()?'Today':DAYS[(2+d)%7]}</div>`+ls.map(l=>{const a=st.att[l.key];return row(esc(l.code)+' · '+hm(l.at)+' · '+esc(BK[l.v].s),esc(l.title)+' · '+esc(l.lec.n)+' ('+l.lec.p.toLowerCase()+')',a?`<em class="${a==='y'?'pos':'neg'}">${a==='y'?'Attended':'Missed'}</em>`:'')}).join('')}
 h+='<h4>Lecturers</h4>'+Object.values(LECT).map(L=>row(esc(L.n)+' · '+L.p,esc(L.desc))).join('');
 if(st.grades.length)h+='<h4>Grades</h4>'+[...st.grades].reverse().map(g=>row(esc(g.c)+' · Level '+g.l,'Score '+g.s+'%',`<em class="${g.g==='F'?'neg':'pos'}">${g.g}</em>`)).join('');
 return h}

/* ---------- Campus Ride ---------- */
function fare(k,kind){const km=dist(player.veh||player,placePos(k))*UNIT_M/1000;return{f:Math.round((kind==='okada'?5+km*4:10+km*6)*2)/2,m:Math.round((kind==='okada'?3:5)+km*4)}}
function vRide(){if(SEC.w)return '<p class="pmuted">No driver will pick you up while security is chasing you. Lose them first.</p>';if(mis)return '<p class="pmuted">Campus Ride is off while you are on a mission. Finish it or quit it from the menu first.</p>';
 if(player.veh)return '<p class="pmuted">You are already in a vehicle. Get out first to book a ride.</p>';
 if(phSub){const k=phSub,o=fare(k,'okada'),t=fare(k,'taxi');return `<div class="pbig"><small>To</small><b style="font-size:22px">${esc(placeName(k))}</b></div>`+
  row('Okada · '+fmtM(o.f),'About '+o.m+' min · fast but bumpy',pbtn('Book','book','okada|'+k))+row('Taxi · '+fmtM(t.f),'About '+t.m+' min · comfortable, +3 energy',pbtn('Book','book','taxi|'+k))}
 return '<p class="pmuted">Where to? Okadas and taxis are waiting at the stops.</p>'+PLACES.filter(k=>dist(player,placePos(k))>300).map(k=>row(esc(placeName(k)),'Okada from '+fmtM(fare(k,'okada').f),pbtn('Choose','rideTo',k))).join('')}
function book(kind,k){if(SEC.w)return toast('No driver will pick you up while security is chasing you');const r=fare(k,kind);if(!pay(r.f,(kind==='okada'?'Okada':'Taxi')+' to '+shortName(k)))return;closePhone();
 fade(()=>{const p=placePos(k),o={x:p.x,y:p.y};collide(o,8);setDown(o.x,o.y);cx=o.x;cy=o.y;passTime(r.m);if(kind==='taxi')addSt({en:3});else addSt({hp:-1});if(st.wp&&dist(player,st.wp)<200)st.wp=null;npcTick(0,true);banner('Arrived',shortName(k)+' · '+hm(gameMin))})}

/* ---------- Camera and photos ---------- */
function vCamera(){return '<p class="pmuted">Frame your shot on campus, then press the shutter. Photos taken at landmarks get more likes on Legon Feed.</p>'+row('Open the camera','The menus hide while you shoot',pbtn('Open','camOn'))+
 (st.job&&st.job.k==='amb'?row('Brand ambassador job','Post a photo taken at Legon Mall'):'')}
function cameraOn(){closePhone();photoOn=true;document.body.classList.add('photo');$('shotUI').style.display='flex';toast('Frame your shot, then press the shutter')}
function cameraOff(){photoOn=false;document.body.classList.remove('photo');$('shotUI').style.display='none'}
function snap(){try{let src;if(v3==='ready'&&R3){render3D();src=R3.domElement}else{render();src=cv}
  const w=480,h=Math.round(w*src.height/src.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(src,0,0,w,h);
  const t=document.createElement('canvas');t.width=200;t.height=Math.round(200*h/w);t.getContext('2d').drawImage(c,0,0,t.width,t.height);
  const k=nearPlace(player.veh||player,300);photo={url:c.toDataURL('image/jpeg',.85),th:t.toDataURL('image/jpeg',.6),k,m:gameMin}}
 catch(e){toast('The camera could not take that photo');return}
 const f=$('flash');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),180);try{tone(2000,.05,'square',.04);tone(1200,.08,'square',.03,0,.06)}catch(x){}
 cameraOff();openPhone('photo')}
function inFrame(){try{return window.top!==window}catch(e){return true}}
function vPhoto(){if(!photo)return '<p class="pmuted">No photo.</p>';const tip=photo.k?'Taken at '+esc(shortName(photo.k)):'No landmark in the shot';
 const cd=st.flags.lastPost&&gameMin-st.flags.lastPost<120;
 return `<img class="pimg" src="${photo.url}" alt="Your photo">`+`<p class="pmuted">${tip}</p>`+
 row('Post to Legon Feed',cd?'You posted recently. Likes still count, but no reputation for 2 hours':'Reputation goes up with likes',pbtn('Post','post'))+
 (inFrame()?row('Save to your device','Works when you open the game from its own file, not inside a preview'):row('Save to your device','Downloads the picture',`<a class="pb" download="ugverse-photo.jpg" href="${photo.url}">Save</a>`))+row('Take another',null,pbtn('Retake','camOn'))}
function postPhoto(){if(!photo)return;const cd=st.flags.lastPost&&gameMin-st.flags.lastPost<120,lm=!!photo.k;
 st.feed.push({id:'me'+gameMin,th:photo.th,k:photo.k,m:gameMin,base:Math.round(4+st.rep*.9+(lm?14:0)+R(0,8))});while(st.feed.length>4)st.feed.shift();
 if(!cd){st.flags.lastPost=gameMin;addSt({rep:lm?3:1.5})}
 if(st.job&&st.job.k==='amb'&&photo.k==='mall'){finishJob('amb')}
 persist();photo=null;go('feed');toast(cd?'Posted':'Posted. Reputation '+repName())}

/* ---------- Legon Feed ---------- */
const FEEDACC={src:['UG SRC','#0ea5e9'],gist:['Legon Gist','#db2777'],nm:['Night Market Vibes','#f59e0b'],sport:['UG Sports','#10b981'],balme:['Balme Library','#2563eb']};
const FEEDPOOL=[['balme','Balme is open until midnight all this week. Silence please, it is not a chat room.'],['gist','Who parked a car right in front of JQB? Chale, the road is for everybody.'],['nm','Waakye queue is long tonight but Auntie Akos is moving fast. Come early!'],['src','Shuttles from the Main Gate run every 15 minutes from 6 AM.'],['gist','Overheard at Bush Canteen: "I will start reading tomorrow." Every semester.'],['sport','Training at the Athletic Oval at 4 PM. Everybody welcome.'],['gist','Lost: blue water bottle at N Block. Reward is my gratitude.'],['src','Remember to register your courses before the deadline. Ask your class rep if stuck.'],['nm','Kelewele is back on the menu at the Night Market, hot and spicy.'],['balme','Quiet reading rooms on the second floor are free this afternoon.']];
function feedPosts(){const out=[],h=(n)=>Math.abs(Math.sin(n*12.9898)*43758.5)%1;
 for(let d=dayN();d>=Math.max(0,dayN()-1);d--){const wd=(2+d)%7,base=d*1440;
  if(wd===5)out.push({id:'f'+d,a:'nm',t:'Friday Night Market jam from 8 PM! DJ, kelewele and good vibes. Who is coming?',m:base+9*60});
  if(wd===6||wd===5)out.push({id:'s'+d,a:'sport',t:'Inter-hall football on Saturday at 3 PM at the stadium. Commonwealth vs Akuafo!',m:base+10*60});
  if(wd===1)out.push({id:'w'+d,a:'src',t:'New week, new grind. Lectures start at 8 AM sharp. Don\'t sleep through Prof. Mensah\'s class.',m:base+7*60});
  for(let i=0;i<3;i++){const p=FEEDPOOL[Math.floor(h(d*7+i)*FEEDPOOL.length)];out.push({id:'p'+d+i,a:p[0],t:p[1],m:base+(8+i*4)*60})}
  if(rel('esi')>=50&&h(d+.5)<.6)out.push({id:'e'+d,a:'esi',t:'Balme again today. Somebody bring me kelewele 😩',m:base+15*60});
  if(h(d+.7)<.6)out.push({id:'k'+d,a:'kojo',t:'Who dey Night Market tonight? I need people to gist with.',m:base+18*60})}
 for(const f of st.feed)out.push({id:f.id,a:'me',t:f.k?'At '+shortName(f.k)+' 📍':'Campus life 📸',m:f.m,th:f.th,base:f.base});
 return out.filter(p=>p.m<=gameMin).sort((a,b)=>b.m-a.m)}
function likesOf(p){if(p.a==='me')return Math.round(p.base*Math.min(1,(gameMin-p.m)/90+.1));const h=Math.abs(Math.sin(p.id.length*91+p.m*.37)*1e4)%1;return Math.round(8+h*140)+(st.flags.lk&&st.flags.lk[p.id]?1:0)}
function vFeed(){const ps=feedPosts();if(!ps.length)return '<p class="pmuted">Nothing yet.</p>';
 return ps.map(p=>{const acc=p.a==='me'?['You',FRIENDS.esi?'#fcd116':'#fcd116']:FRIENDS[p.a]?[FRIENDS[p.a].n,FRIENDS[p.a].c]:FEEDACC[p.a],lk=st.flags.lk&&st.flags.lk[p.id];
  return `<div class="post"><div class="ph1"><span class="nAv" style="background:${acc[1]};color:#111">${esc(acc[0][0])}</span><b>${esc(acc[0])}</b><small>${esc(ago(p.m))}</small></div>${p.th?`<img class="pimg" src="${p.th}" alt="">`:''}<p>${esc(p.t)}</p>
  ${p.a==='me'?`<small class="pl">❤ ${likesOf(p)} likes</small>`:`<button class="pl${lk?' on':''}" data-a="like" data-k="${esc(p.id)}">${lk?'❤':'♡'} ${likesOf(p)}</button>`}</div>`}).join('')}
function like(id){st.flags.lk=st.flags.lk||{};if(st.flags.lk[id])delete st.flags.lk[id];else st.flags.lk[id]=1;persist();drawPhone()}

/* ---------- Contacts and calls ---------- */
function vContacts(){const today=dayN();let h=row('Mum','Can send you money once a week',pbtn('Call','call','mum'));
 for(const k of ['esi','kojo','abena']){const r=rel(k);h+=`<div class="prow"><span class="nAv" style="background:${FRIENDS[k].c}">${FRIENDS[k].n[0]}</span><div><b>${FRIENDS[k].n}${k==='abena'?' (class rep)':''}</b>${bar(r,FRIENDS[k].c)}<small>${esc(friendLine(k))}</small></div>${pbtn('Call','call',k)}</div>`}
 const pre=st.flags.pre&&st.flags.pre.d===today;
 h+=row('Auntie Akos (Night Market)',pre?(st.flags.pre.got?'You collected today\'s waakye':'Your waakye is waiting at her stall'):'Pre-order waakye for 10% off',pre?'':pbtn('Order','preorder'));
 if(st.unl.includes('src'))h+=row('Nana Yaw (SRC candidate)','Thanks you for every vote',pbtn('Call','call','nana'));
 return h}
function callContact(k){closePhone();const today=dayN();
 if(k==='mum')return card('Mum on the phone','"My child, how is school? Are you eating well?"',[{t:'Ask for money',d:'Once a week',fn:askMum},{t:'Just say hi',d:'+2 health. Mum makes you feel better',fn:()=>{if(st.flags.mumHi===today)return toast('Mum: "You called already today, go and learn!"');st.flags.mumHi=today;addSt({hp:2});toast('Mum prayed for you. You feel better')}}],'#b45309');
 if(k==='nana')return card('Nana Yaw','"Thank you for the posters, my friend. When I win, I won\'t forget you."',[{t:'Wish him luck',d:'+1 reputation',fn:()=>{if(st.flags.nana===today)return;st.flags.nana=today;addSt({rep:1})}}],'#0ea5e9');
 const f=FRIENDS[k],r=rel(k);if(r<25&&k!=='abena'){addRel(k,-1);msg(f.n,k==='esi'?'Don\'t call me. You never pick my calls.':'Chale, I\'m busy.',true);return toast(f.n+' declined your call')}
 if(k==='abena'){const c=nextCourse(),l=nextLecture();return card('Abena (class rep)','"Hello! '+(l?'Next lecture is '+l.code+' at '+BK[l.v].s+', '+whenText(l.at)+'. ':'')+(c?'Your next exam is '+c[0]+'.':'You are done with exams!')+'"',[{t:'Thank her',d:'+2 friendship',fn:()=>{if(st.flags.ab===today)return;st.flags.ab=today;addRel('abena',2)}}],f.c)}
 const o=[];
 if(k==='esi')o.push({t:'Study together at Balme',d:'Meet within 2 hours',dis:!!st.meet,why:'You already have a plan',fn:()=>meet('esi','balme',120,'Study at Balme with Esi')});
 else o.push({t:'Meet at the Night Market',d:'Meet within 3 hours · food is GH₵15',dis:!!st.meet,why:'You already have a plan',fn:()=>meet('kojo','market',180,'Hang out with Kojo')});
 o.push({t:'Just gist',d:'+3 friendship, once a day',fn:()=>{if(st.flags['g'+k]===today)return toast(f.n+': "We talked already, chale!"');st.flags['g'+k]=today;addRel(k,3);passTime(15);toast(f.n+' enjoyed the call. Friendship '+Math.round(rel(k)))}});
 card(f.n+' picked up',r>=70?'"Heyyy! I was just thinking about you."':r>=40?'"Hello, what\'s up?"':'"Hmm. Hello."',o,f.c)}
function preorder(){const today=dayN();if(st.flags.pre&&st.flags.pre.d===today)return;if(!pay(13.5,'Pre-order from Auntie Akos'))return;st.flags.pre={d:today,got:0};st.rel.akos=cl((st.rel.akos||30)+2);msg('Auntie Akos','Your waakye is ready, my dear. Come for it at the Night Market.',true);drawPhone();toast('Order paid. Collect it at the Night Market')}
spotFns.push(()=>{const p=st.flags.pre;if(!p||p.d!==dayN()||p.got)return null;const m=P.market;return{k:'pickup',kind:'pickup',label:'Collect your waakye from Auntie Akos',x:m.x,y:m.y,r:95,use:()=>{p.got=1;passTime(5);addSt({hun:45,en:4});toast('Auntie Akos: "Hot and fresh, just for you!" Hunger '+Math.round(st.hun)+'%')}}});
KIND_ICON.pickup='🥡';

/* ---------- Jobs ---------- */
const JOBS={
 typing:{n:'Typing assistant at UGCS',pay:20,h:1,at:'ugcs',d:'1 hour of typing lecture notes',need:()=>st.en<15?'Too tired. Rest first':null},
 tutor:{n:'Statistics tutor at Balme',pay:60,h:2,at:'balme',d:'2 hours tutoring Level 100 students',need:()=>gpa()<3?'Needs a GPA of 3.00 or more':st.ac<60?'Needs academic performance of 60% or more':st.en<20?'Too tired. Rest first':null},
 deliver:{n:'Food delivery rider',pay:25,d:'Take an order from the Night Market to a hall, plus tips',need:()=>mis?'Finish your mission first':null},
 amb:{n:'Brand ambassador for Legon Mall',pay:40,at:'mall',d:'Post a photo taken at Legon Mall on Legon Feed',need:()=>st.rep<60?'Needs a Respected reputation':null}};
function vJobs(){const today=dayN();let h='';
 if(st.job){const J=JOBS[st.job.k];h+=`<div class="pbig"><small>Current job</small><b style="font-size:20px">${esc(J.n)}</b></div>`+row(esc(J.d),'Pays '+fmtM(J.pay),pbtn('Cancel','quitJob'))}
 h+='<h4>Jobs on campus</h4>'+Object.entries(JOBS).map(([k,J])=>{const did=st.flags['job'+k]===today,why=J.need();
  return row(esc(J.n)+' · '+fmtM(J.pay),esc(J.d)+(did?' · done for today':why?' · '+esc(why):''),st.job&&st.job.k===k?'<em class="pos">Active</em>':pbtn('Take it','takeJob',k,did||why||st.job?'off':''))}).join('');
 return h}
function takeJob(k){const J=JOBS[k],why=J.need();if(st.flags['job'+k]===dayN())return toast('You did that job today. Come back tomorrow');if(why)return toast(why);if(st.job)return toast('Finish your current job first');
 if(k==='deliver'){const hall=pick(['volta','legon','akuafo','sarbah','jubilee','commonwealth','pent','ish']);closePhone();st.flags.jobdeliver=dayN();
  mis={m:{id:'deliver',job:1,name:'Food delivery',col:'#c2410c',time:170,reward:J.pay,steps:[{to:P.market,text:'Collect the order at the Night Market',msg:'Order collected. Keep it hot!'},{to:P[hall],text:'Deliver it to '+BK[hall].s,msg:'Delivered!'}],
   onDone:()=>{const tip=mis&&mis.t>75?Math.round(R(4,12)):0;if(tip)setTimeout(()=>cash(tip,'The customer tipped you '+fmtM(tip),'Delivery tip'),1500)}},i:0,t:170,veh:null,pax:0};stepBegin();sfx.coin();return}
 st.job={k,d:dayN()};const p=placePos(J.at);st.wp={x:p.x,y:p.y,n:shortName(J.at)};persist();closePhone();toast(k==='amb'?'Go to Legon Mall and post a photo from there':'Go to '+shortName(J.at)+' to start your shift')}
function finishJob(k){const J=JOBS[k];st.flags['job'+k]=dayN();st.job=null;cash(J.pay,null,'Pay: '+J.n);banner('Job done','+'+fmtM(J.pay));persist()}
spotFns.push(()=>{const j=st.job;if(!j)return null;const J=JOBS[j.k];if(!J.h)return null;const p=placePos(J.at);return{k:'job',kind:'job',label:'Start your shift: '+J.n,x:p.x,y:p.y,r:60,use:()=>{const why=J.need();
 if(why)return toast(why);card(J.n,J.d+'. Pays '+fmtM(J.pay)+'.',[{t:'Work the shift',d:J.h+' hour'+(J.h>1?'s':'')+' · -'+8*J.h+' energy',fn:()=>fade(()=>{passTime(J.h*60);addSt({en:-8*J.h,hun:-3*J.h,ac:j.k==='tutor'?2:0});finishJob(j.k)})}],'#c2410c')}}});

/* ---------- clicks ---------- */
$('phScr').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,k=b.dataset.k;audio();
 if(b.classList.contains('off')&&!['call','buyData','hsUp'].includes(a)){const J=JOBS[k];if(a==='takeJob'&&J){toast(st.flags['job'+k]===dayN()?'You did that job today. Come back tomorrow':J.need()||'Finish your current job first')}else if(a==='askMum')toast('Mum: "I sent you money already this week!"');return}
 ({home:()=>{phApp=null;phSub=null;drawPhone()},back:phBack,open:()=>go(k),thread:()=>go('chats',k),call:()=>callContact(k),askMum,clearWp:()=>{st.wp=null;drawPhone()},fullMap:()=>{closePhone();toggleMap()},wp:()=>setWp(k),
  rideTo:()=>go('ride',k),book:()=>{const[kind,to]=k.split('|');book(kind,to)},camOn:cameraOn,post:postPhoto,like:()=>like(k),preorder,takeJob:()=>takeJob(k),buyData:()=>buyData(+k),hsUp:()=>buyUpgrade(k),takeOrder,quitJob:()=>{st.job=null;persist();drawPhone();toast('Job cancelled')}}[a]||(()=>{}))()});
$('phoneOv').addEventListener('click',e=>{if(e.target.id==='phoneOv')closePhone()});
$('phoneB').addEventListener('click',()=>{if(mode==='play')openPhone()});
$('notif').addEventListener('click',()=>{$('notif').style.display='none';notifT=0;if(mode==='play'){if(notifFrom==='Hustle')return openPhone('hustle');const l=st.chat[st.chat.length-1];openPhone('chats');if(l&&!['Courses'].includes(l.f)){phSub=l.f;drawPhone()}}});
$('shutB').addEventListener('click',e=>{e.stopPropagation();snap()});
$('shotX').addEventListener('click',e=>{e.stopPropagation();cameraOff()});
$('callYes').addEventListener('click',()=>{if(callWho)answerCall()});
$('callNo').addEventListener('click',()=>{if(callWho)declineCall()});
phoneBadge();
