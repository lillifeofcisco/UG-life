// Characters: how people look (skin, hair, build, clothes, shoes, bags, faces), a
// skeleton with walk, run, sit and action animations, the 3D model built on that
// skeleton, the map-view drawing, and the screen where you design your own student.

/* ---------- looks ---------- */
const LK={
 skin:['#f1c9a5','#d9a477','#b97c4f','#8d5a36','#6b4630','#5b3a26','#4a2e1e','#36210f'],
 hairCol:['#120d0a','#2b1a10','#5a3a22','#8a5a2b','#c9a15a','#7a2e1e','#9a9a9a'],
 hair:['fade','afro','cornrows','braids','locs','bun','puff','bald'],
 build:['slim','average','athletic','heavy'],
 top:['tee','polo','shirt','hoodie','kente','dress'],
 bottom:['jeans','trousers','shorts','skirt'],
 shoes:['sneakers','sandals','loafers'],
 bag:['backpack','sling','tote','none'],
 beard:['none','stubble','goatee','full'],
 cols:['#e74c3c','#3498db','#f1c40f','#9b59b6','#1abc9c','#ecf0f1','#e67e22','#2ecc71','#34495e','#ff6f91','#d4ac0d','#1b1b1b','#7b2d26','#2d5d8a','#ec4899','#2563eb','#7c3aed'],
 pants:['#2d4a7a','#1f2a44','#2c3e50','#5d4037','#111111','#7f8c8d','#c8b48a','#3d5a80','#6b2737'],
 shoeCol:['#f5f5f5','#111111','#7b4a2a','#c0392b','#2d5d8a','#d4ac0d'],
 bagCol:['#1f2a44','#7b2d26','#2d5d8a','#222222','#d35400','#16a085']};
const LKN={hair:{fade:'Low fade',afro:'Afro',cornrows:'Cornrows',braids:'Long braids',locs:'Locs',bun:'Bun',puff:'Afro puff',bald:'Bald'},
 build:{slim:'Slim',average:'Average',athletic:'Athletic',heavy:'Big'},top:{tee:'T-shirt',polo:'Polo',shirt:'Long-sleeve shirt',hoodie:'Hoodie',kente:'Kente shirt',dress:'Dress'},
 bottom:{jeans:'Jeans',trousers:'Trousers',shorts:'Shorts',skirt:'Skirt'},shoes:{sneakers:'Sneakers',sandals:'Charlie wote',loafers:'Loafers'},
 bag:{backpack:'Backpack',sling:'Sling bag',tote:'Tote bag',none:'No bag'},beard:{none:'Clean shaven',stubble:'Stubble',goatee:'Goatee',full:'Full beard'}};
function rngOf(seed){let s=(Math.abs(Math.floor(seed))%2147483646)+1;return()=>{s=s*16807%2147483647;return(s-1)/2147483646}}
function randLook(r,sex){r=r||Math.random;const pk=a=>a[Math.floor(r()*a.length)],w=(a,ws)=>{let t=r()*ws.reduce((x,y)=>x+y,0);for(let i=0;i<a.length;i++){t-=ws[i];if(t<=0)return a[i]}return a[0]};
 const f=sex?sex==='f':r()<.5,L={sex:f?'f':'m',skin:2+Math.floor(r()*6),hairCol:w([0,1,2,3,4,5,6],[50,22,8,4,3,2,2]),h:.95+r()*.1,glasses:r()<.16};
 L.hair=f?w(['braids','bun','puff','afro','cornrows','locs','fade'],[30,16,14,12,12,8,4]):w(['fade','afro','cornrows','locs','bald','braids'],[48,12,10,12,14,4]);
 L.build=w(LK.build,[26,44,16,14]);L.top=f?w(['tee','polo','shirt','hoodie','kente','dress'],[26,12,14,12,10,26]):w(['tee','polo','shirt','hoodie','kente'],[34,18,20,16,12]);
 L.bottom=L.top==='dress'?'skirt':f?w(['jeans','trousers','shorts','skirt'],[36,18,10,36]):w(['jeans','trousers','shorts'],[46,34,20]);
 L.shoes=w(LK.shoes,[56,28,16]);L.bag=w(LK.bag,[46,16,f?16:4,22]);L.beard=f?'none':w(LK.beard,[56,22,12,10]);
 L.topCol=pk(LK.cols);L.botCol=pk(LK.pants);L.shoeCol=pk(LK.shoeCol);L.bagCol=pk(LK.bagCol);return L}
const NAMESEX={esi:'f',kojo:'m',abena:'f',akos:'f',dede:'f',mensah:'m',owusu:'f',asante:'m',boateng:'f'};
function ensureLook(p){if(p.look)return p.look;let sex=p.named&&NAMESEX[p.named];
 if(!sex&&p.name&&typeof FNAMES!=='undefined')sex=FNAMES.includes(p.name)?'f':'m';
 const r=rngOf((p.hash||1)*131+(p.name||'x').length*7919+(p.named?p.named.charCodeAt(0)*31:0));const L=randLook(r,sex);
 if(p.c&&(p.named||p.lect))L.topCol=p.c;if(p.pant&&(p.named||p.lect))L.botCol=p.pant;
 if(p.lect){L.top=L.sex==='f'?'dress':'shirt';L.bottom=L.sex==='f'?'skirt':'trousers';L.bag='tote';L.shoes='loafers';L.glasses=p.lect!=='owusu';L.hairCol=6;L.hair=L.sex==='f'?'bun':'fade';L.h=1.02}
 if(p.fixed){L.top='tee';L.bag='none';L.topCol=p.c||'#f59e0b';L.apron=1;L.hair='bun';L.build='heavy'}
 if(p.named==='esi'){L.hair='braids';L.top='tee';L.bottom='jeans';L.bag='backpack';L.skin=5;L.build='slim'}
 if(p.named==='kojo'){L.hair='fade';L.top='hoodie';L.bottom='shorts';L.bag='sling';L.beard='stubble';L.build='athletic';L.skin=6}
 if(p.named==='abena'){L.hair='puff';L.top='kente';L.bottom='skirt';L.glasses=true;L.skin=4}
 p.look=L;p.c=L.topCol;p.sk=LK.skin[L.skin];p.pant=L.botCol;return L}
function playerLook(){if(!save.look){const L=randLook(Math.random,'m');L.hair='fade';L.top='tee';L.topCol='#ce1126';L.bottom='jeans';L.botCol='#2d4a7a';L.bag='backpack';L.skin=5;L.build='average';L.glasses=false;L.beard='none';save.look=L}
 const L=save.look;player.look=L;player.c=L.topCol;player.sk=LK.skin[L.skin];player.pant=L.botCol;return L}

// what you swim in: trunks, or a one-piece with shorts, a cap over long hair, goggles, bare feet, no bag
function swimLook(L){const f=L.sex==='f',pale=c=>['#ecf0f1','#f1c40f','#d4ac0d'].includes(c),c=pale(L.topCol)?'#1f4e8c':L.topCol;
 return Object.assign({},L,{top:f?'swimsuit':'bare',topCol:c,bottom:'shorts',botCol:f?shade(c,-.3):c,shoes:'bare',bag:'none',glasses:false,goggles:true,apron:0,hair:['fade','bald','cornrows'].includes(L.hair)?L.hair:'cap',capCol:f?shade(c,.15):'#f1f5f9'})}

/* body measurements from a look; game units, a person is about 34 tall */
function dimsOf(L){const f=L.sex==='f',hs=(L.h||1)*(f?.96:1),g={slim:.86,average:1,athletic:1.05,heavy:1.24}[L.build]||1;
 return{hs,g,f,sw:(f?.9:1)*({athletic:1.13,heavy:1.1}[L.build]||1)*(L.build==='slim'?.94:1),hip:(f?1.14:1)*(L.build==='heavy'?1.12:1),arm:L.build==='athletic'?1.16:L.build==='heavy'?1.2:L.build==='slim'?.88:1,
  belly:L.build==='heavy'?1.25:1,hipY:17.2*hs,thigh:7.6*hs,shin:8.4*hs,up:6.1*hs,fore:5.5*hs,hand:2.3*hs,spine:2*hs,chest:3.2*hs,neck:5.8*hs,head:1.1*hs}}

/* ---------- animation ---------- */
const PK=['y','lean','tw','hy','hp','shL','shR','aoL','aoR','elL','elR','thL','thR','knL','knR','ftL','ftR','brow','smile','jaw','lids','hem','hair','sit','lie'];
const EXPR={neutral:[0,.08,0,.04],happy:[.15,.95,.12,0],sad:[.5,-.7,0,.25],angry:[-1,-.45,0,.1],surprised:[1,0,.85,0],tired:[-.1,-.15,0,.58],talk:[.1,.3,0,0],pain:[-.6,-.8,.5,.6]};
function newAnim(){const c={};for(const k of PK)c[k]=0;return{c,ph:Math.random()*6,blink:2+Math.random()*3,bt:0,px:null,py:null,spd:0,look:0,lookT:0}}
const bump=u=>u<=0||u>=1?0:Math.sin(u*Math.PI);
function animBody(o,dt){const A=o.anim||(o.anim=newAnim()),c=A.c,T={};for(const k of PK)T[k]=0;
 // speed from how far the body actually moved
 if(A.px!==null){const d=Math.hypot(o.x-A.px,o.y-A.py)/Math.max(dt,1e-3);A.spd+=((d>600?0:d)-A.spd)*Math.min(1,dt*10)}
 const sp=A.spd,w=clamp(sp/28,0,1),r=clamp((sp-(o===player?165:110))/70,0,1),run=r;
 const phaseStep=dt*Math.PI*2*sp/(42+sp*.24);
 A.ph+=typeof WalkingIK!=='undefined'?WalkingIK.advancePhase(o,A,dt,phaseStep):phaseStep;
 A.px=o.x;A.py=o.y;const ph=A.ph,s=Math.sin(ph),co=Math.cos(ph),tt=tNow+(o.hash||0);
 // standing, breathing, walking and running blended by speed
 const br=Math.sin(tt*1.7)*(1+(o===player?(player.breath||0)*2:0));
 T.lean=.03+br*.01+w*(.05+run*.22);T.aoL=T.aoR=.07+br*.01;T.elL=T.elR=.12+w*.18+run*1.15;
 T.shL=-s*w*(.38+run*.55);T.shR=s*w*(.38+run*.55);
 T.thL=s*w*(.42+run*.38);T.thR=-s*w*(.42+run*.38);
 T.knL=.06+w*(.15+(.55+run*.75)*Math.max(0,co))+run*.15;T.knR=.06+w*(.15+(.55+run*.75)*Math.max(0,-co))+run*.15;
 T.ftL=-T.thL*.3+w*.15*Math.max(0,-co);T.ftR=-T.thR*.3+w*.15*Math.max(0,co);
 T.y=w*((.55+run*.9)*(1-s*s)-.35-run*.5);T.tw=-s*w*.1;T.hem=-w*.12-run*.15+Math.sin(ph*2)*w*.05;T.hair=-w*.15-run*.2;
 T.hy=-T.tw*.6;
 // what the body is doing
 const k=o.pose||(o.state==='fallen'?'fallen':null),act=o.act;
 if(k==='sit'||k==='sitfloor'){T.sit=1;T.y=(k==='sit'?(o.seatH||9.6):3.2)-(o.anim.hipY||17.2);T.thL=T.thR=1.52;T.knL=T.knR=k==='sit'?1.5:2.4;T.ftL=T.ftR=.05;T.lean=-.04+br*.01;T.shL=T.shR=.35;T.elL=T.elR=.75;T.aoL=T.aoR=.12;T.hem=.5;T.tw=0}
 if(k==='lie'||k==='fallen'){T.lie=1;T.y=k==='lie'?(o.bedH||9):1.5;T.thL=T.thR=.05;T.knL=T.knR=.15;T.shL=T.shR=.1;T.elL=T.elR=.3;T.aoL=T.aoR=.25;T.hem=0;T.lean=0}
 if(k==='crouch'){T.y=-6;T.thL=T.thR=1.2;T.knL=T.knR=2.1;T.lean=.45;T.ftL=T.ftR=.5}
 const floor=typeof zAt==='function'?zAt(o.x,o.y):0;if((o.z||0)>floor+.5){T.thL=.5;T.thR=-.1;T.knL=.9;T.knR=.6;T.shL=T.shR=-.25;T.aoL=T.aoR=.45;T.elL=T.elR=.5}
 if(o.land>0){const u=o.land/.22;T.y-=2.6*u;T.knL+=1*u;T.knR+=1*u;T.thL+=.5*u;T.thR+=.5*u;T.lean+=.25*u}
 if(o.rainCover&&!k&&!act){T.shL=T.shR=2.5;T.elL=T.elR=1.75;T.aoL=T.aoR=.35;T.hp=.12}
 // fists up in a fight (2: covering your face)
 const stance=()=>{const b=o.fist===2;T.shL=b?1.5:1.1;T.shR=b?1.45:.85;T.elL=b?2.2:1.75;T.elR=b?2.3:2.15;T.aoL=T.aoR=b?-.22:-.08;T.lean+=b?.16:.08;T.hp=b?.3:.1};
 if(o.fist&&!k)stance();
 if(act){const u=clamp(act.t/act.d,0,1),at=act.t;T.hy=0;
  switch(act.k){
   case'door':T.shR=1.35*bump(u*1.25)+.1;T.elR=.25;T.aoR=.1;T.lean+=.06*bump(u);break;
   case'knock':{const tap=Math.max(0,Math.sin(at*13));T.shR=1.25-tap*.18;T.elR=1.55+tap*.35;T.aoR=-.12;T.hy=.05;break}
   case'wait':T.shL=T.shR=.05;T.aoL=T.aoR=.05;T.hy=Math.sin(at*.9)*.35;break;
   case'pay':case'phone':T.shR=.85;T.elR=1.65;T.aoR=-.12;T.hp=.38;if(act.k==='pay')T.shR+=.25*bump(clamp((u-.55)/.4,0,1));break;
   case'call':T.shR=1;T.elR=2.5;T.aoR=.45;T.hy=.1;break;
   case'take':T.shL=T.shR=.95*bump(u);T.elL=T.elR=.4;T.aoL=T.aoR=-.05;T.lean+=.1*bump(u);break;
   case'eat':{const b=bump((at%1.5)/.9);T.shL=.65;T.elL=1.45;T.aoL=-.18;T.shR=.7+.6*b;T.elR=1.2+1.1*b;T.aoR=-.25;T.hp=.28-.18*b;if(b>.7)T.jaw=.55;break}
   case'drink':{const b=bump(clamp(u*1.3,0,1));T.shR=.7+.9*b;T.elR=1.3+1.1*b;T.aoR=-.25;T.hp=-.35*b;T.shL=.15;break}
   case'atm':{T.shL=.95;T.elL=.85;T.aoL=-.08;T.shR=1.05+Math.max(0,Math.sin(at*9))*.12;T.elR=.75;T.aoR=-.18;T.hp=.12;break}
   case'cash':T.shR=1.05;T.elR=.65;T.aoR=-.1;T.hp=.2;T.lean+=.05;break;
   case'plug':case'pick':T.y=-6.5;T.thL=T.thR=1.25;T.knL=T.knR=2.2;T.lean=.55;T.shR=1.2*bump(u)+.4;T.elR=.3;T.ftL=T.ftR=.5;T.hp=.3;break;
   case'stretch':T.shL=T.shR=2.9*bump(u);T.elL=T.elR=.2;T.lean=-.1*bump(u);T.jaw=.6*bump(u);break;
   case'bagoff':case'bagon':T.shL=T.shR=-.45*bump(u);T.aoL=T.aoR=.35*bump(u);T.elL=T.elR=1.2*bump(u);break;
   // a punch: the arm shoots straight out and the body turns into it. wind is how long they pull back first
   case'punch':{stance();const w0=act.wind||0,v=clamp((at-w0)/(act.d-w0),0,1),e=at<w0?-.5*at/w0:Math.min(1,Math.sin(Math.min(1,v*1.25)*Math.PI)*1.5),R0=act.side>0,out=Math.max(0,e);
    T[R0?'shR':'shL']=1+.55*out+Math.min(0,e)*.9;T[R0?'elR':'elL']=2.1*(1-out)+.08;T.tw=(R0?1:-1)*.6*e;T.lean+=.16*out;if(act.big){T.lean+=.12*out;T[R0?'thR':'thL']+=.3*out}T.jaw=.3*out;break}
   case'guard':stance();T.shL=T.shR=1.5;T.elL=T.elR=2.25;T.lean+=.1;break;
   case'stagger':T.lean=-.42*bump(u*.9+.1);T.hp=-.4*bump(u);T.shL=T.shR=.5;T.elL=T.elR=.9;T.aoL=T.aoR=.55*bump(u);T.jaw=.5;break;
   case'wave':T.shR=2.5;T.aoR=.25;T.elR=.4+Math.sin(at*10)*.35;T.smile=1;break;
   case'cheer':T.shL=T.shR=2.6;T.aoL=T.aoR=.3;T.elL=T.elR=.3;break;
   case'shrug':T.shL=T.shR=.3*bump(u);T.aoL=T.aoR=.4*bump(u);T.elL=T.elR=1.4*bump(u);break;
   case'read':T.shL=T.shR=.8;T.elL=T.elR=1.5;T.aoL=T.aoR=-.25;T.hp=.45;break;
   // on the edge of the pool: arms swing back, knees bend, then spring
   case'dive':case'hop':{const big=act.k==='dive'?1:.6,c2=bump(clamp(u*1.12,0,1)),go=clamp((u-.5)/.32,0,1);T.y=-6*big*c2;T.thL=T.thR=1.15*big*c2;T.knL=T.knR=1.75*big*c2;T.ftL=T.ftR=.5*big*c2;T.lean=.75*big*c2+.25*go;T.shL=T.shR=-1*big*c2*(1-go)+2.5*big*go;T.elL=T.elR=.15;T.aoL=T.aoR=.1;break}
   case'sitdown':case'standup':break}
 }
 // where the head looks
 if(o.lookAt&&!T.lie){const da=angDiff(Math.atan2(o.lookAt.y-o.y,o.lookAt.x-o.x),o.a);if(Math.abs(da)<1.9)T.hy=clamp(da,-1.15,1.15)-T.tw}
 // face
 const ex=EXPR[o.expr||'neutral']||EXPR.neutral;T.brow=ex[0];T.smile=T.smile||ex[1];T.jaw=Math.max(T.jaw,ex[2]);T.lids=ex[3];
 if(o.bub&&o.bub.t>.2&&!act)T.jaw=Math.max(T.jaw,(Math.sin(tt*15)*.5+.5)*.5);
 A.blink-=dt;if(A.blink<0){A.bt=.13;A.blink=2.5+Math.random()*3.5}if(A.bt>0){A.bt-=dt;T.lids=1}
 if(o.lie&&o.pose==='lie')T.lids=1;
 // wind on hair and clothes
 if(typeof wx!=='undefined'&&wx.wind){const wa=angDiff(wx.windA,o.a),ws=wx.wind*(.6+.4*Math.sin(tt*2.3+(o.hash||0)));T.hem+=-Math.cos(wa)*ws*.25;T.hair+=-Math.cos(wa)*ws*.35}
 // ease toward the target pose so every change of state blends smoothly
 const ka=1-Math.exp(-dt*(act?act.k==='punch'||act.k==='stagger'?26:11:15));for(const q of PK){if(q==='lids'&&A.bt>0){c[q]=1;continue}c[q]+=(T[q]-c[q])*(q==='lie'||q==='sit'?1-Math.exp(-dt*7):ka)}
 return c}

/* which expression a person shows */
function pedMood(p){if(p.state==='fallen')return'pain';if(p.state==='flee')return'surprised';if(p.angryT>0)return'angry';if(p.happyT>0)return'happy';if(p.bub)return p.mem&&p.mem.hit?'angry':'talk';
 if(p.rel!==undefined&&p.mem&&p.mem.met&&dist(p,player)<120)return p.rel>=55?'happy':p.rel<20?'angry':'neutral';const h=tod()/60;if(h<7||h>22)return'tired';return'neutral'}
function playerMood(){if(player.hurtT>0)return'pain';if(player.happyT>0)return'happy';if(st.en<22)return'tired';if(st.hp<35||st.hun<15)return'sad';return'neutral'}

/* ---------- people notice what happens near them ---------- */
function pedAware(p,dt){p.awT=(p.awT||0)-dt;if(p.angryT>0)p.angryT-=dt;if(p.happyT>0)p.happyT-=dt;
 if(p.awT>0)return;p.awT=.25+Math.random()*.25;p.lookAt=null;p.rainCover=typeof wx!=='undefined'&&wx.rain>.45&&!p.indoor&&p.hash%3===0&&p.state==='walk';
 const o=player.veh||player,d=dist(p,o);let best=null,bs=0;
 if(d<170){const sp=player.veh?Math.abs(player.veh.spd)*.02:((player.anim&&player.anim.spd)||0)*.008;let s=(170-d)/170*(1+sp)+(player.z>(typeof zAt==='function'?zAt(player.x,player.y):0)+.5?1.5:0)+(player.act?.6:0);if(s>bs){bs=s;best=o}}
 for(const v of veh){if(v===player.veh||Math.abs(v.spd)<160)continue;const dv=dist(p,v);if(dv<150){const s=(150-dv)/150*1.4;if(s>bs){bs=s;best=v}}}
 if(best&&bs>.25){p.lookAt=best;
  if(best===player&&p.named&&FRIENDS[p.named]&&!p.wavedT&&rel(p.named)>=45&&d<150&&p.state!=='flee'&&!p.act){p.wavedT=60;p.act={k:'wave',t:0,d:1.6};p.happyT=3;if(!p.bub)say(p,pick(['Heyy!','Chale!','How far?']),1.4)}}
 if(p.wavedT)p.wavedT=Math.max(0,p.wavedT-.3)}

/* ---------- map-view drawing from the skeleton (used when 3D can't load) ---------- */
// a swimmer from above: the same poses as the 3D body, laid flat
function drawSwimmer2D(o){const s=o.sw,L=swimLook(playerLook()),D=o._dims||(o._dims=dimsOf(L)),hs=D.hs,S=Stroke.mix(s,Stroke.blank()),sp=Math.sin(S.pitch),cp=Math.cos(S.pitch),sk=LK.skin[L.skin],pt=(x,y,z)=>[(y*sp+x*cp)*hs,z*hs],
 line=(col,w,...ps)=>{ctx.strokeStyle=col;ctx.lineWidth=w*hs;ctx.beginPath();ps.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.stroke()};
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a);ctx.lineCap=ctx.lineJoin='round';if(s.y<POOL.water-4)ctx.globalAlpha=clamp(1+(s.y-POOL.water)/60,.4,.8);
 for(const[k,d]of[['r',1],['l',-1]]){const a=S[k+'th'],b=a-S[k+'kn'],z=d*(1.65+Math.sin(S[k+'ab'])*7),h=pt(0,-2.3,d*1.65),n=pt(Math.sin(a)*7.6,-2.3-Math.cos(a)*7.6,z),f=pt(Math.sin(a)*7.6+Math.sin(b)*9,-2.3-Math.cos(a)*7.6-Math.cos(b)*9,z+d*Math.sin(S[k+'ab'])*4);line(sk,2.4,h,n,f);line(L.botCol,3.2,h,[h[0]+(n[0]-h[0])*.6,h[1]+(n[1]-h[1])*.6]);
  const q=pt(0,Stroke.SH,d*4.2),t=pt(S[k+'x'],S[k+'y'],S[k+'z']);line(sk,2.3,q,[(q[0]+t[0])/2,(q[1]+t[1])/2+d*1.2],t)}
 line(L.top==='bare'?sk:L.topCol,6.6,pt(0,-1,0),pt(0,5.5,0));line(L.botCol,6,pt(0,-2.5,-.4),pt(0,-1.5,.4));const h=pt(1,11.2,0);ctx.fillStyle=L.hair==='cap'?L.capCol:LK.hairCol[L.hairCol];ellipse(h[0],h[1],2.7*hs,2.3*hs);ctx.restore()}
function drawBody2D(o,isP){const L=o.look||ensureLook(o),c=o.anim?o.anim.c:null;if(!c){drawPerson(o,isP);return}
 const D=o._dims||(o._dims=dimsOf(L)),hs=D.hs,sk=LK.skin[L.skin],hc=LK.hairCol[L.hairCol],floor=typeof zAt==='function'?zAt(o.x,o.y):0,zz=Math.max(0,(o.z||0)-floor);
 ctx.save();ctx.translate(o.x,o.y-zz*.6);ctx.fillStyle='rgba(0,0,0,.22)';ellipse(2+zz*.3,3+zz*.6,8*hs,9*hs);
 ctx.rotate(o.a);if(c.lie>.5){ctx.rotate(-Math.PI/2);ctx.translate(0,-4)}
 const len=(a,l)=>Math.sin(a)*l;
 // legs
 ctx.lineCap='round';const legC=L.bottom==='shorts'||L.bottom==='skirt'||L.top==='dress'?sk:L.botCol;
 for(const[sd,th,kn]of[[1,c.thR,c.knR],[-1,c.thL,c.knL]]){const z=sd*1.7*D.hip,kx=len(th,7.4*hs),fx=kx+len(th-kn,8*hs);ctx.strokeStyle=legC;ctx.lineWidth=3.4*hs;ctx.beginPath();ctx.moveTo(0,z);ctx.lineTo(kx,z);ctx.lineTo(fx,z);ctx.stroke();
  ctx.fillStyle=L.shoes==='sandals'?sk:L.shoeCol;ellipse(fx+1.4,z,2.4*hs,1.5*hs)}
 if(L.bottom==='skirt'||L.top==='dress'){ctx.fillStyle=L.top==='dress'?L.topCol:L.botCol;ellipse(1,0,4.4*D.hip,5.2*D.hip)}
 if(L.bag==='backpack'){ctx.fillStyle=L.bagCol;rr(-8.6*hs,-4.6,5*hs,9.2,2);ctx.fill()}
 // arms
 const armC=['shirt','hoodie'].includes(L.top)?L.topCol:sk;
 for(const[sd,sh,el,ao]of[[1,c.shR,c.elR,c.aoR],[-1,c.shL,c.elL,c.aoL]]){const z=sd*(4.6*D.sw+ao*4),ex=len(sh,6*hs),hx=ex+len(sh+el,5.4*hs);ctx.strokeStyle=armC;ctx.lineWidth=2.6*hs*D.arm;ctx.beginPath();ctx.moveTo(0,sd*4.2*D.sw);ctx.lineTo(ex,z);ctx.lineTo(hx,z+sd*.5);ctx.stroke();ctx.fillStyle=sk;ellipse(hx,z+sd*.5,1.6,1.6)}
 // torso and head
 ctx.fillStyle=L.top==='kente'?'#d4ac0d':L.topCol;ellipse(.5,0,3.6*D.g*D.belly,5.4*D.sw);if(L.top==='kente'){ctx.fillStyle='#1e8449';ctx.fillRect(-2,-5*D.sw,1.4,10*D.sw);ctx.fillStyle='#c0392b';ctx.fillRect(1,-5*D.sw,1.4,10*D.sw)}
 if(L.apron){ctx.fillStyle='#fdf2e9';ctx.fillRect(1.5,-3.5,2.5,7)}
 if(L.bag==='sling'){ctx.strokeStyle=L.bagCol;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-3,-4);ctx.lineTo(3,4);ctx.stroke()}
 ctx.rotate(c.hy+c.tw);ctx.fillStyle=sk;ellipse(1,0,3*hs,2.8*hs);ctx.fillStyle=sk;ellipse(3.6*hs,0,.9,.9);
 ctx.fillStyle=hc;const hr=L.hair;
 if(hr==='afro'){ellipse(-.3,0,4.3*hs,4.3*hs)}else if(hr==='puff'){ellipse(.2,0,3.1*hs,2.9*hs);ellipse(-2.8,0,2.4,2.4)}else if(hr==='bun'){ellipse(.4,0,3*hs,2.8*hs);ellipse(-2.6,0,1.7,1.7)}
 else if(hr==='braids'||hr==='locs'){ellipse(.4,0,3*hs,2.9*hs);for(let i=-2;i<=2;i++){ctx.strokeStyle=hc;ctx.lineWidth=hr==='locs'?1.6:1;ctx.beginPath();ctx.moveTo(-1.5,i*1.1);ctx.lineTo(-6.5-Math.abs(i)*.3+c.hair*2,i*1.6);ctx.stroke()}}
 else if(hr==='cornrows'){ellipse(.4,0,2.9*hs,2.75*hs);ctx.strokeStyle=shade(hc,.25);ctx.lineWidth=.5;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(2.5,i*.9);ctx.lineTo(-2.5,i*.9);ctx.stroke()}}
 else if(hr==='fade'){ellipse(.2,0,2.85*hs,2.7*hs)}
 if(isP&&o===player&&o.hand){ctx.fillStyle='#fff';ellipse(7,-3,2,2)}
 ctx.restore()}

/* ---------- front portrait (the character designer) ---------- */
function drawPortrait(g,L,W0,H0,expr,t){const D=dimsOf(L),sk=LK.skin[L.skin],hc=LK.hairCol[L.hairCol],s=Math.min(W0/26,H0/40),cx=W0/2,base=H0-14;
 g.clearRect(0,0,W0,H0);g.save();g.translate(cx,base);g.scale(s,-s);const br=Math.sin(t*1.8)*.08;
 const E=EXPR[expr]||EXPR.neutral,el=(x,y,a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(.01,a),Math.max(.01,b),0,0,7);g.fill()};
 const rect=(x,y,w,h,col,r)=>{g.fillStyle=col;g.beginPath();if(r){g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r)}else g.rect(x,y,w,h);g.fill()};
 const hs=D.hs,hipY=D.hipY,kneeY=hipY-D.thigh,shY=hipY+D.spine+D.chest+4.9*hs,neckY=hipY+D.spine+D.chest+D.neck,headY=neckY+D.head+2.2*hs,hw=1.75*D.hip,sw=4.3*D.sw;
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(0,-.3,6,1,0,0,7);g.fill();
 // legs and shoes
 const bare=L.bottom==='shorts'||L.bottom==='skirt'||L.top==='dress';
 for(const sd of[-1,1]){const x=sd*hw;rect(x-1.35*D.g,1,2.7*D.g,kneeY,bare?sk:L.botCol,.8);rect(x-1.5*D.g,kneeY-.5,3*D.g,hipY-kneeY+.6,L.bottom==='shorts'&&L.top!=='dress'?L.botCol:bare?sk:L.botCol,1);
  if(L.bottom==='shorts'&&L.top!=='dress')rect(x-1.6*D.g,kneeY+2.4*hs,3.2*D.g,hipY-kneeY-2,L.botCol,.6);
  if(L.shoes==='sandals'){rect(x-1.6,0,3.2,.5,'#6b4a2a');rect(x-1.4,.3,2.8,.9,sk,.4);rect(x-1.4,.6,2.8,.4,'#2d5d8a')}else{rect(x-1.7,0,3.4,1.5,L.shoeCol,.6);rect(x-1.7,0,3.4,.4,L.shoes==='loafers'?'#222':'#ddd')}}
 // skirt or dress
 if(L.bottom==='skirt'||L.top==='dress'){const c=L.top==='dress'?L.topCol:L.botCol,sw2=Math.sin(t*2)*.15;g.fillStyle=c;g.beginPath();g.moveTo(-3.4*D.hip,hipY+1.5);g.lineTo(3.4*D.hip,hipY+1.5);g.lineTo(4.9*D.hip+sw2,kneeY+1.4);g.lineTo(-4.9*D.hip+sw2,kneeY+1.4);g.closePath();g.fill()}
 else rect(-3.4*D.hip,hipY-1.6,6.8*D.hip,3.2,L.botCol,1);
 // torso
 const tc=L.top==='kente'?'#d4ac0d':L.topCol,tw=3.9*D.sw*D.g,wy=hipY+D.spine;
 g.fillStyle=tc;g.beginPath();g.moveTo(-3.3*D.hip,hipY+.6);g.lineTo(-3.3*D.g*D.belly,wy+1);g.lineTo(-tw,shY-1.5);g.quadraticCurveTo(-sw,shY+.6,-1.4,shY+1);g.lineTo(1.4,shY+1);g.quadraticCurveTo(sw,shY+.6,tw,shY-1.5);g.lineTo(3.3*D.g*D.belly,wy+1);g.lineTo(3.3*D.hip,hipY+.6);g.closePath();g.fill();
 if(L.top==='kente'){for(const[x,col]of[[-2.4,'#1e8449'],[0,'#c0392b'],[2.4,'#1e8449']])rect(x-.45,hipY+.8,.9,shY-hipY-.4,col);for(let y=hipY+2;y<shY-1;y+=2.4)rect(-tw+.3,y,2*tw-.6,.5,'#111')}
 if(L.top==='polo'||L.top==='shirt'){g.fillStyle=shade(tc,-.25);g.beginPath();g.moveTo(-1.6,shY+.9);g.lineTo(0,shY-1.2);g.lineTo(1.6,shY+.9);g.closePath();g.fill();for(let i=0;i<(L.top==='shirt'?5:2);i++)el(0,shY-1.8-i*1.5,.22,.22,'#eee')}
 if(L.top==='hoodie'){rect(-2.6,hipY+1.6,5.2,2.6,shade(tc,-.12),1);g.strokeStyle='#eee';g.lineWidth=.2;g.beginPath();g.moveTo(-.7,shY);g.lineTo(-.8,shY-3);g.moveTo(.7,shY);g.lineTo(.8,shY-3);g.stroke()}
 if(L.apron)rect(-2.8,hipY-3,5.6,shY-hipY-.5,'#fdf2e9',1);
 if(L.bag==='backpack'){g.fillStyle=L.bagCol;rect(-tw+.5,shY-8,1,8,L.bagCol);rect(tw-1.5,shY-8,1,8,L.bagCol)}
 if(L.bag==='sling'){g.strokeStyle=L.bagCol;g.lineWidth=.8;g.beginPath();g.moveTo(-tw+.8,shY-.5);g.lineTo(tw-.5,hipY+2);g.stroke();rect(tw-2.8,hipY+.3,3.4,2.6,L.bagCol,.6)}
 // arms
 const armC=['shirt','hoodie'].includes(L.top)?L.topCol:sk,ar=1.1*D.arm;
 for(const sd of[-1,1]){const x=sd*(sw+.3),ang=sd*(.08+br*.2);g.save();g.translate(x,shY);g.rotate(ang);rect(-ar,-D.up-D.fore,2*ar,D.up+D.fore,sk,ar);rect(-ar-.1,-D.up*(['shirt','hoodie'].includes(L.top)?1.9:.45),2*ar+.2,D.up*(['shirt','hoodie'].includes(L.top)?1.9:.45)+.6,L.top==='dress'?sk:L.topCol==='kente'?tc:(['tee','polo','kente'].includes(L.top)?tc:armC),ar);el(0,-D.up-D.fore-1,1.05,1.3,sk);g.restore()}
 if(L.bag==='tote'){g.strokeStyle=L.bagCol;g.lineWidth=.5;g.beginPath();g.moveTo(sw-.5,shY);g.lineTo(sw+1.2,hipY-1);g.stroke();rect(sw+.2,hipY-5,4,4.6,L.bagCol,.5)}
 // neck and head
 rect(-1,neckY-.6,2,2.4,sk,.6);const hx=0,hy=headY;
 if(L.hair==='braids'||L.hair==='locs'){g.fillStyle=hc;g.beginPath();g.moveTo(-2.4,hy+1);g.lineTo(-2.9,hy-6);g.lineTo(2.9,hy-6);g.lineTo(2.4,hy+1);g.fill()}
 el(hx,hy,2.05*hs,2.45*hs,sk);el(-2.05*hs,hy,.45,.7,sk);el(2.05*hs,hy,.45,.7,sk);
 // hair
 g.fillStyle=hc;const top=(a,b,dy)=>{g.beginPath();g.ellipse(0,hy+(dy||0),a,b,0,0,Math.PI);g.fill()};
 switch(L.hair){case'fade':top(2.2*hs,2.75*hs,.2);break;case'afro':top(3.4*hs,3.5*hs,.3);el(-2.6,hy-.2,1,1.4,hc);el(2.6,hy-.2,1,1.4,hc);break;case'cornrows':top(2.15*hs,2.7*hs,.25);g.strokeStyle=shade(hc,.3);g.lineWidth=.15;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(i*.55,hy+1.2);g.lineTo(i*.6,hy+2.6);g.stroke()}break;
  case'braids':case'locs':top(2.25*hs,2.8*hs,.2);break;case'bun':top(2.15*hs,2.7*hs,.25);el(0,hy+3,1.3,1.1,hc);break;case'puff':top(2.15*hs,2.7*hs,.2);el(0,hy+3.2,2,1.6,hc);break}
 // face
 const bl=Math.sin(t*1.3)>.985?1:E[3];
 for(const sd of[-1,1]){const ex=sd*.8,ey=hy+.4;el(ex,ey,.48,.32*(1-bl*.9),'#fff');el(ex,ey,.22,.22*(1-bl*.9),'#2b1a10');
  g.strokeStyle=hc==='#9a9a9a'?'#666':'#1a120c';g.lineWidth=.22;g.beginPath();g.moveTo(ex-sd*.1-.45*sd,ey+.75+E[0]*.12*(sd>0?1:1));g.lineTo(ex+sd*.5,ey+.75-E[0]*.25+.0);g.stroke()}
 g.strokeStyle=shade(sk,-.25);g.lineWidth=.18;g.beginPath();g.moveTo(0,hy+.2);g.lineTo(-.25,hy-.6);g.lineTo(.25,hy-.65);g.stroke();
 g.strokeStyle='#5a2b22';g.lineWidth=.25;g.beginPath();g.moveTo(-.7,hy-1.2+E[1]*.25);g.quadraticCurveTo(0,hy-1.3-E[1]*.35,.7,hy-1.2+E[1]*.25);g.stroke();if(E[2]>.3)el(0,hy-1.35,.35,.4*E[2],'#3a1410');
 if(L.beard!=='none'){g.fillStyle=L.beard==='stubble'?'rgba(20,12,8,.35)':hc;if(L.beard==='goatee'){el(0,hy-1.9,.55,.45,hc)}else{g.beginPath();g.ellipse(0,hy-.8,2.05*hs,1.75*hs,0,Math.PI,2*Math.PI);g.fill();el(0,hy-1.2,.8,.25,sk)}}
 if(L.glasses){g.strokeStyle='#111';g.lineWidth=.18;for(const sd of[-1,1]){g.strokeRect(sd*.8-.62,hy-.05,1.24,.85)}g.beginPath();g.moveTo(-.18,hy+.45);g.lineTo(.18,hy+.45);g.stroke()}
 g.restore()}

/* ---------- 3D model on a real skeleton (three.js skinned mesh) ---------- */
let skinMat=null,RG=null;
const BONES=['hips','spine','chest','neck','head','lids','browR','browL','mouthR','mouthL','jaw','hair','shR','elR','haR','shL','elL','haL','thR','knR','ftR','thL','knL','ftL','hem'];
function rigGeos(){if(RG)return RG;const limb=new T.CylinderGeometry(1,.82,1,9,1);limb.translate(0,-.5,0);const sph=new T.SphereGeometry(1,14,10),hsph=new T.SphereGeometry(1,14,8,0,Math.PI*2,0,Math.PI*.58),box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,10),cone=new T.CylinderGeometry(.62,1,1,12,1,true);
 const rbox=new T.BoxGeometry(1,1,1,2,2,2);{const p=rbox.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.max(Math.abs(x),Math.abs(y),Math.abs(z))*2;const k=(x*x+y*y+z*z)>.6?.88:1;p.setXYZ(i,x*k,y*k,z*k)}rbox.computeVertexNormals()}
 RG={limb,sph,hsph,box,cyl,cone,rbox};return RG}
// A swimmer shows most of their body, so in swimwear it is one smooth skin instead of separate parts: rings round
// the torso, arms and legs, with the skin shared between two bones at each joint so elbows, knees and hips bend softly.
// Rows are [height, front, back, half width], in units of a 34-tall person, measured in the rest pose (arms hanging).
const SWIM_BODY={
 torso:[[14.3,.5,.6,1.2],[14.7,1.6,2,2.7],[16,2.1,2.65,3.35],[17.3,2.12,2.5,3.45],[18.6,2.02,2.1,3.25],[19.8,1.95,1.85,3.02],[21,1.98,1.85,3],[22.4,2.15,2,3.3],[24,2.4,2.2,3.7],[25.4,2.55,2.32,3.95],[26.6,2.4,2.35,4.1],[27.6,1.95,2.15,3.9],[28.3,1.4,1.7,2.7],[28.9,1.05,1.2,1.5],[29.7,.95,1,1]],
 arm:[[28.45,.3,.35,.35],[28.2,.9,.95,.85],[27.55,1.36,1.42,1.28],[26.5,1.54,1.52,1.4],[25.2,1.4,1.35,1.22],[23.8,1.32,1.22,1.1],[22.5,1.08,1.08,.98],[21.4,.98,1,.98],[20.5,1.05,1.02,1.1],[19.4,1,.98,1.1],[18,.84,.82,.92],[16.7,.66,.64,.76],[15.9,.56,.56,.74],[15.2,.52,.55,.86],[14.4,.42,.55,1.02],[13.7,.36,.48,1],[13,.3,.38,.88],[12.4,.2,.28,.7],[12.1,.06,.08,.3]],
 leg:[[17.6,1.5,1.7,1.5],[16.8,2,2.2,1.8],[15.4,2.12,2.25,1.92],[13.8,2.05,2,1.82],[12.3,1.88,1.72,1.62],[11.7,1.72,1.55,1.52],[10.4,1.42,1.25,1.3],[9.4,1.36,1.08,1.2],[8.4,1.15,1.22,1.14],[7.1,1.04,1.6,1.24],[5.7,.95,1.5,1.16],[4.2,.82,1.08,.94],[2.7,.7,.78,.72],[1.5,.68,.74,.66],[.7,.66,.72,.6]],
 // along the foot: [forward of the ankle, height of the middle under it, half height, half width]
 foot:[[-1.3,-.8,.2,.25],[-1.1,-.72,.52,.55],[-.5,-.5,.78,.7],[.4,-.52,.76,.76],[1.3,-.76,.52,.88],[2.2,-.93,.36,.96],[2.9,-1,.28,.9],[3.4,-1.03,.22,.7],[3.65,-1.05,.08,.3]]};
function mkRig(L,opts){const G=rigGeos(),D=dimsOf(L),hs=D.hs,sk=LK.skin[L.skin],hc=LK.hairCol[L.hairCol],skD=shade(sk,-.18),lip=shade(sk,-.32);
 const bp={};const bones=BONES.map(n=>{const b=new T.Bone();b.name=n;return b});const B={};bones.forEach(b=>B[b.name]=b);
 const at=(n,x,y,z,parent)=>{B[n].position.set(x,y,z);B[parent].add(B[n])};
 B.hips.position.set(0,D.hipY,0);
 at('spine',0,D.spine,0,'hips');at('chest',0,D.chest,0,'spine');at('neck',0,D.neck,0,'chest');at('head',0,D.head,0,'neck');
 at('lids',2.03*hs,2.95*hs,0,'head');at('browR',2.08*hs,3.32*hs,.8*hs,'head');at('browL',2.08*hs,3.32*hs,-.8*hs,'head');at('mouthR',2.02*hs,1.18*hs,.52*hs,'head');at('mouthL',2.02*hs,1.18*hs,-.52*hs,'head');at('jaw',1.95*hs,1.12*hs,0,'head');at('hair',-1.4*hs,2.6*hs,0,'head');
 const shY=4.9*hs,sx=4.35*D.sw;at('shR',0,shY,sx,'chest');at('elR',0,-D.up,0,'shR');at('haR',0,-D.fore,0,'elR');at('shL',0,shY,-sx,'chest');at('elL',0,-D.up,0,'shL');at('haL',0,-D.fore,0,'elL');
 at('thR',0,-.3*hs,1.65*D.hip,'hips');at('knR',0,-D.thigh,0,'thR');at('ftR',0,-D.shin,0,'knR');at('thL',0,-.3*hs,-1.65*D.hip,'hips');at('knL',0,-D.thigh,0,'thL');at('ftL',0,-D.shin,0,'knL');at('hem',0,.6*hs,0,'hips');
 // world position of each bone in the rest pose
 const root=new T.Group();root.add(B.hips);root.updateMatrixWorld(true);const W={};for(const b of bones){W[b.name]=new T.Vector3().setFromMatrixPosition(b.matrixWorld)}
 const parts=[],soleParts=[];const add=(bn,geo,col,x,y,z,sx,sy,sz,rx,ry,rz)=>{let g=geo.clone();g.scale(sx,sy,sz);if(rx)g.rotateX(rx);if(ry)g.rotateY(ry);if(rz)g.rotateZ(rz);const w=W[bn];g.translate(w.x+x,w.y+y,w.z+z);if(g.index)g=g.toNonIndexed();
  const c=LIN(col),n=g.attributes.position.count,ca=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),bi=BONES.indexOf(bn);for(let i=0;i<n;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b;si[i*4]=bi;sw[i*4]=1}
  g.setAttribute('color',new T.BufferAttribute(ca,3));g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));parts.push(g);return g};
 const g=D.g,top=L.top,dress=top==='dress',sleeveLong=top==='shirt'||top==='hoodie',tc=top==='kente'?'#d4ac0d':L.topCol,swim=top==='bare'||top==='swimsuit',bot=dress?L.topCol:L.botCol,legBare=L.bottom==='shorts'||L.bottom==='skirt'||dress;
 if(swim){
  const mix2=(a,b,y,y0,y1)=>{const u=clamp((y-y0)/(y1-y0),0,1),k=u*u*(3-2*u);return k<=0?[[a,1]]:k>=1?[[b,1]]:[[a,1-k],[b,k]]};
  // rings of skin: at(row) gives the ring's middle and its two half sizes, wt its bones, col its colour
  const skinOf=(rows,seg,at,wt,col)=>{const P=[],ix=[],w=[],m=rows.length;rows.forEach(r=>{const c=at(r),b=wt(r);for(let k=0;k<seg;k++){const t=k/seg*Math.PI*2;P.push(...c(Math.cos(t),Math.sin(t)));w.push(b)}});
   for(let j=0;j<m-1;j++)for(let k=0;k<seg;k++){const p=j*seg+k,q=j*seg+(k+1)%seg;ix.push(p,q,p+seg,q,q+seg,p+seg)}
   let G2=new T.BufferGeometry();G2.setAttribute('position',new T.Float32BufferAttribute(P,3));G2.setIndex(ix);G2.computeVertexNormals();
   // the rings can run either way round: make the skin face out
   {const p=G2.attributes.position,n=G2.attributes.normal,i=Math.floor(m/2)*seg,c=[0,0,0];for(let k=0;k<seg;k++){c[0]+=p.getX(i+k)/seg;c[1]+=p.getY(i+k)/seg;c[2]+=p.getZ(i+k)/seg}if((p.getX(i)-c[0])*n.getX(i)+(p.getY(i)-c[1])*n.getY(i)+(p.getZ(i)-c[2])*n.getZ(i)<0){for(let k=0;k<ix.length;k+=3){const t=ix[k];ix[k]=ix[k+1];ix[k+1]=t}G2.setIndex(ix);G2.computeVertexNormals()}}
   const g3=G2.toNonIndexed(),n=ix.length,ca=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
   for(let k=0;k<n;k++){const c=LIN(col(rows[Math.floor(k/(seg*6))]));ca[k*3]=c.r;ca[k*3+1]=c.g;ca[k*3+2]=c.b;w[ix[k]].forEach(([b,v],e)=>{si[k*4+e]=BONES.indexOf(b);sw[k*4+e]=v})}
   g3.setAttribute('color',new T.BufferAttribute(ca,3));g3.setAttribute('skinIndex',new T.BufferAttribute(si,4));g3.setAttribute('skinWeight',new T.BufferAttribute(sw,4));parts.push(g3);return g3};
  const ring=(x,z,kx,kz)=>r=>(c,s2)=>[(x+(c>0?r[1]:r[2])*c*kx),r[0]*hs,z+r[3]*s2*kz],suit=top==='swimsuit',f=D.f;
  skinOf(SWIM_BODY.torso,18,r=>{const u=clamp((r[0]-19)/5,0,1),hip=D.hip*(1-u)+D.sw*u,wa=f?1-.1*Math.max(0,1-Math.abs(r[0]-20.6)/2):1,bust=f?1+.16*Math.max(0,1-Math.abs(r[0]-25.6)/1.8):1,be=1+(D.belly-1)*Math.max(0,1-Math.abs(r[0]-20.5)/4);
    return(c,s2)=>{const e=Math.pow(Math.abs(c),.82)*Math.sign(c),e2=Math.pow(Math.abs(s2),.82)*Math.sign(s2);return[.05*hs+(c>0?r[1]*bust*be:r[2])*e*g*hs,r[0]*hs,r[3]*e2*g*hip*wa*hs]}},
   r=>r[0]<20.4?mix2('hips','spine',r[0],17.8,20.2):r[0]<26?mix2('spine','chest',r[0],20.4,23.6):mix2('chest','neck',r[0],28,29.4),
   r=>r[0]<18.6?bot:suit&&r[0]<27.5?tc:sk);
  for(const[s,n]of[[1,'R'],[-1,'L']]){const a=D.arm*(f?.88:1)*hs,z=W['sh'+n].z,lz=W['th'+n].z,lw=hs*(f?1.04:1);
   skinOf(SWIM_BODY.arm,12,ring(0,z,a,a),r=>r[0]>17?mix2('el'+n,'sh'+n,r[0],20.2,22.4):mix2('ha'+n,'el'+n,r[0],15.1,16.4),()=>sk);
   add('ha'+n,G.limb,sk,.45*hs,-.35*hs,-s*.55*hs,.3*hs,1.5*hs,.32*hs,-s*.35,0,.35);
   // the round of the shoulder, which stays with the chest while the arm goes over
   add('chest',G.sph,sk,-.05*hs,4.35*hs,s*3.75*D.sw,1.75*g*hs,1.55*hs,1.65*hs*D.arm);
   skinOf(SWIM_BODY.leg,14,ring(0,lz,g*lw,g*lw),r=>r[0]>12?mix2('th'+n,'hips',r[0],14.6,18.6):r[0]>5?mix2('kn'+n,'th'+n,r[0],8.1,10.8):mix2('ft'+n,'kn'+n,r[0],.5,2),r=>r[0]>12?bot:sk);
   const ax=W['ft'+n];skinOf(SWIM_BODY.foot,10,r=>(c,s2)=>[ax.x+r[0]*hs,ax.y+(r[1]+r[2]*c)*hs,ax.z+r[3]*s2*hs*Math.sqrt(g)],()=>[['ft'+n,1]],()=>sk);
   soleParts.push(add('ft'+n,G.box,sk,.9*hs,-1.2*hs,0,2.6*hs,.18,1.1*hs))}
 }else{
 // pelvis and legs
 add('hips',G.rbox,L.bottom==='skirt'&&!dress?bot:dress?tc:bot,0,.2*hs,0,4.6*g,3.4*hs,7*D.hip*g);
 for(const[s,th,kn,ft]of[[1,'thR','knR','ftR'],[-1,'thL','knL','ftL']]){const tr=1.55*g*(D.f?1.04:1);
  add(th,G.limb,legBare&&L.bottom!=='shorts'?sk:bot,0,0,0,tr,D.thigh+.3,tr*1.02);if(L.bottom==='shorts'&&!dress){add(th,G.limb,sk,0,-D.thigh*.62,0,tr*.92,D.thigh*.4,tr*.92)}
  add(kn,G.limb,legBare?sk:bot,0,.2,0,tr*.78,D.shin+.2,tr*.8);
  if(L.shoes==='sandals'){soleParts.push(add(ft,G.box,'#6b4a2a',.9*hs,-1.05*hs,0,4.3*hs,.4,2.1*g));add(ft,G.rbox,sk,.9*hs,-.6*hs,0,3.8*hs,.9,1.7*g);add(ft,G.box,'#2d5d8a',.9*hs,-.45*hs,0,.6,1,2*g)}
  else{const sc=L.shoes==='loafers'?(L.shoeCol==='#f5f5f5'?'#3b2416':L.shoeCol):L.shoeCol;add(ft,G.rbox,sc,.85*hs,-.55*hs,0,4.4*hs,1.6*hs,2.3*g);soleParts.push(add(ft,G.box,L.shoes==='loafers'?'#151515':'#e8e8e8',.85*hs,-1.25*hs,0,4.5*hs,.35,2.35*g));if(L.shoes==='sneakers')add(ft,G.box,shade(sc,-.35),.6*hs,-.6*hs,s*1.17*g,2.4*hs,.5,.1)}}
 // skirt or dress hem, moved by the wind and your stride
 if(L.bottom==='skirt'||dress){add('hem',G.cone,dress?tc:bot,0,-3.7*hs,0,3.3*D.hip*g,7.4*hs,3.9*D.hip*g)}
 // torso
 add('spine',G.cyl,tc,.05*hs,1.4*hs,0,2.25*g*D.belly,3.4*hs,3.35*g*(D.f?1.02:1));
 if(D.belly>1)add('spine',G.sph,tc,.9*hs,1.2*hs,0,2.2*g,2.4*hs,3*g);
 if(top==='kente'){const cols=['#d4ac0d','#1e8449','#d4ac0d','#c0392b','#d4ac0d','#111111'];for(let i=0;i<6;i++)add('chest',G.cyl,cols[i],0,.5*hs+i*.97*hs,0,2.5*g*(1-i*.01),1.02*hs,3.95*D.sw*g*(1-Math.max(0,i-3)*.04))}
 else add('chest',G.cyl,tc,0,3*hs,0,2.45*g,5.9*hs,3.95*D.sw*g);
 if(D.f)for(const s of[1,-1])add('chest',G.sph,tc,1.75*g,3.6*hs,s*1.35*D.sw*g,1.2*g,1.25*hs,1.3*g);
 for(const s of[1,-1])add('chest',G.sph,tc,0,4.6*hs,s*(3.8*D.sw*g),1.9*g,1.65*hs,1.7*g*D.arm);
 if(top==='polo'||top==='shirt'){add('chest',G.box,shade(tc,-.2),1.2*g,5.6*hs,0,1.6,1,2.8);for(let i=0;i<(top==='shirt'?4:2);i++)add('chest',G.box,'#eeeeee',2.43*g,5.1*hs-i*1.2*hs,0,.2,.4,.4)}
 if(top==='hoodie'){add('chest',G.hsph,shade(tc,-.1),-1.8*g,5.6*hs,0,1.7,1.9,2.6,0,0,Math.PI/2.4);add('spine',G.box,shade(tc,-.12),2.2*g*D.belly,.9*hs,0,.4,2.4*hs,3.6*g);for(const s of[1,-1])add('chest',G.box,'#eeeeee',2.45*g,4.6*hs,s*.55,.15,2.6*hs,.18)}
 if(top==='tee'||top==='kente')add('chest',G.box,shade(tc,-.15),1.3*g,5.85*hs,0,1.4,.5,2.4);
 if(L.apron){add('chest',G.box,'#fdf2e9',2.35*g,2*hs,0,.3,5*hs,4.6*g);add('spine',G.box,'#fdf2e9',2.25*g*D.belly,0,0,.3,4.5*hs,4.4*g)}
 // bag
 const bc=L.bagCol;
 if(L.bag==='backpack'&&!(opts&&opts.noBag)){add('chest',G.rbox,bc,-3.5*g,2.6*hs,0,3*hs,7*hs,6*g);add('chest',G.rbox,shade(bc,-.2),-5.1*g,1.6*hs,0,1,3.4*hs,4.6*g);for(const s of[1,-1]){add('chest',G.box,shade(bc,-.3),0,4.9*hs,s*2.4*D.sw*g,4.9*g,.9,.8);add('chest',G.box,shade(bc,-.3),2.35*g,3*hs,s*2.3*D.sw*g,.35,5*hs,.8)}}
 if(L.bag==='sling'){add('chest',G.box,shade(bc,-.25),2.4*g,3*hs,0,.3,8*hs,.7,.85);add('chest',G.box,shade(bc,-.25),-2.45*g,3*hs,0,.3,8*hs,.7,-.85);add('spine',G.rbox,bc,-2*g,1*hs,2.8*g,2.4,2.8*hs,4)}
 if(L.bag==='tote'){add('shR',G.box,bc,0,-1.5*hs,1.4*D.arm,.25,3.6*hs,.25);add('shR',G.rbox,bc,0,-6*hs,2.1*D.arm,4*hs,4.6*hs,.9)}
 // arms
 for(const[s,sh,el,ha]of[[1,'shR','elR','haR'],[-1,'shL','elL','haL']]){const ar=1.12*D.arm*(D.f?.9:1);
  add(sh,G.limb,sleeveLong?tc:sk,0,.4,0,ar,D.up+.5,ar);if(!sleeveLong&&!dress)add(sh,G.limb,top==='kente'?'#d4ac0d':tc,0,.6,0,ar*1.2,D.up*.48,ar*1.2);if(dress)add(sh,G.limb,tc,0,.6,0,ar*1.15,D.up*.22,ar*1.15);
  add(el,G.limb,sleeveLong?tc:sk,0,.2,0,ar*.86,D.fore+.2,ar*.86);if(sleeveLong)add(el,G.limb,shade(tc,-.15),0,-D.fore+.9,0,ar*.9,1,ar*.9);
  add(ha,G.rbox,sk,.15,-1.1*hs,0,1.15*hs,2.2*hs,1.55*hs*D.arm*(D.f?.9:1));add(ha,G.rbox,sk,.75*hs,-.55*hs,0,.6,1.1,.55,0,0,-.5)}
 }
 // neck and head
 add('neck',G.cyl,sk,0,.55*hs,0,.95*hs*g,1.9*hs,.95*hs*g);
 add('head',G.sph,sk,.12*hs,2.25*hs,0,2.12*hs,2.45*hs,1.88*hs);add('head',G.rbox,sk,.9*hs,1*hs,0,2.4*hs,1.8*hs,2.8*hs);
 for(const s of[1,-1])add('head',G.sph,skD,-.1*hs,2.25*hs,s*1.9*hs,.35,.7*hs,.3);
 add('head',G.box,skD,2.15*hs,2*hs,0,.7*hs,1.2*hs,.75*hs,0,0,.25);
 for(const s of[1,-1]){add('head',G.sph,'#f4f4f4',1.86*hs,2.72*hs,s*.78*hs,.32*hs,.36*hs,.5*hs);add('head',G.sph,'#2b1a10',2.1*hs,2.72*hs,s*.78*hs,.14*hs,.24*hs,.26*hs)}
 add('lids',G.box,shade(sk,-.06),0,-.28*hs,.78*hs,.4*hs,.56*hs,.86*hs);add('lids',G.box,shade(sk,-.06),0,-.28*hs,-.78*hs,.4*hs,.56*hs,.86*hs);
 const bcol=L.hairCol===6?'#555555':'#1a120c';add('browR',G.box,bcol,0,0,0,.26*hs,.24*hs,.95*hs);add('browL',G.box,bcol,0,0,0,.26*hs,.24*hs,.95*hs);
 add('head',G.box,lip,2.18*hs,1.32*hs,0,.22*hs,.22*hs,.75*hs);add('mouthR',G.box,lip,.12,0,0,.22*hs,.2*hs,.42*hs);add('mouthL',G.box,lip,.12,0,0,.22*hs,.2*hs,.42*hs);
 add('jaw',G.box,'#3a1410',.12,-.25*hs,0,.18*hs,.5*hs,.9*hs);add('jaw',G.box,lip,.2,-.55*hs,0,.24*hs,.22*hs,.8*hs);
 // hair
 const cap=(y,sx,sy,sz,x)=>add('head',G.hsph,hc,(x||0)-.05*hs,y,0,sx,sy,sz,0,0,.18);
 switch(L.hair){
  // a swimming cap over long hair
  case'cap':add('head',G.hsph,L.capCol||'#f1f5f9',-.08*hs,2.42*hs,0,2.32*hs,2.62*hs,2.08*hs,0,0,.2);break;
  case'fade':cap(2.45*hs,2.22*hs,2.4*hs,1.98*hs);break;
  case'afro':add('head',G.sph,hc,-.45*hs,3.15*hs,0,3.05*hs,2.85*hs,3*hs);break;
  case'cornrows':cap(2.4*hs,2.2*hs,2.45*hs,1.97*hs);for(let i=-2;i<=2;i++)add('head',G.cyl,shade(hc,.18),-.2*hs,4.25*hs-Math.abs(i)*.15,i*.55*hs,.22,4.1*hs,.22,0,0,Math.PI/2-.1);break;
  case'braids':case'locs':{cap(2.4*hs,2.25*hs,2.55*hs,2.02*hs);const n=L.hair==='locs'?11:15,th=L.hair==='locs'?.42:.28,len=L.hair==='locs'?7*hs:9*hs;
   for(let i=0;i<n;i++){const a=-1.25+i/(n-1)*2.5;add('hair',G.cyl,hc,-Math.cos(a)*.9*hs,-len/2+.4,Math.sin(a)*1.9*hs,th,len,th,0,0,.12)}break}
  case'bun':cap(2.4*hs,2.2*hs,2.45*hs,1.98*hs);add('head',G.sph,hc,-1*hs,4.3*hs,0,1.25*hs,1.05*hs,1.25*hs);break;
  case'puff':cap(2.4*hs,2.2*hs,2.45*hs,1.98*hs);add('head',G.sph,hc,-.7*hs,4.7*hs,0,1.9*hs,1.6*hs,1.9*hs);break}
 if(L.beard==='full'){add('head',G.sph,hc,.55*hs,1.15*hs,0,1.95*hs,1.45*hs,1.95*hs);add('jaw',G.box,lip,.25,-.3*hs,0,.24*hs,.26*hs,.85*hs)}
 if(L.beard==='stubble')add('head',G.rbox,shade(sk,-.35),.95*hs,.95*hs,0,2.42*hs,1.4*hs,2.82*hs);
 if(L.beard==='goatee')add('head',G.rbox,hc,2.15*hs,.45*hs,0,.6*hs,.9*hs,.9*hs);
 if(L.goggles){for(const s of[1,-1]){add('head',G.rbox,'#0f172a',2.12*hs,2.74*hs,s*.8*hs,.7*hs,.95*hs,1.25*hs);add('head',G.box,'#5fb7d4',2.45*hs,2.76*hs,s*.8*hs,.08,.55*hs,.85*hs);add('head',G.box,'#0f172a',.6*hs,2.8*hs,s*1.93*hs,3*hs,.3*hs,.16)}add('head',G.box,'#0f172a',2.35*hs,2.8*hs,0,.2,.2,.6*hs)}
 if(L.glasses){for(const s of[1,-1]){add('head',G.box,'#111111',2.42*hs,2.7*hs,s*.8*hs,.12,.9*hs,1.15*hs);add('head',G.box,'#9fc3d8',2.46*hs,2.7*hs,s*.8*hs,.05,.7*hs,.95*hs)}add('head',G.box,'#111111',2.42*hs,2.85*hs,0,.12,.14,.5*hs);for(const s of[1,-1])add('head',G.box,'#111111',1.1*hs,2.85*hs,s*1.95*hs,2.6*hs,.12,.1)}
 // one geometry, one skinned mesh, one draw call per person
 let n=0;for(const p of parts)n+=p.attributes.position.count;const Pp=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),SI=new Uint16Array(n*4),SW=new Float32Array(n*4),solePoints=[];let o=0;
 for(const p of parts){const c=p.attributes.position.count;Pp.set(p.attributes.position.array,o*3);N.set(p.attributes.normal.array,o*3);C.set(p.attributes.color.array,o*3);SI.set(p.attributes.skinIndex.array,o*4);SW.set(p.attributes.skinWeight.array,o*4);
  if(soleParts.includes(p)){const pos=p.attributes.position;let minY=Infinity;for(let i=0;i<c;i++)minY=Math.min(minY,pos.getY(i));const seen=new Set();for(let i=0;i<c;i++)if(pos.getY(i)<=minY+.0001){const key=Math.round(pos.getX(i)*10000)+':'+Math.round(pos.getZ(i)*10000);if(!seen.has(key)){seen.add(key);solePoints.push(o+i)}}}
  o+=c}
 const soleOffset=Math.max(0,-Math.min(...solePoints.map(i=>Pp[i*3+1])));
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(Pp,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('color',new T.BufferAttribute(C,3));geo.setAttribute('skinIndex',new T.BufferAttribute(SI,4));geo.setAttribute('skinWeight',new T.BufferAttribute(SW,4));
 geo.computeBoundingSphere();geo.boundingSphere.radius=Math.max(geo.boundingSphere.radius,24);
 if(!skinMat){skinMat=new T.MeshLambertMaterial({vertexColors:true,skinning:true});if(typeof wetMat==='function')wetMat(skinMat,.42)}
 const mesh=new T.SkinnedMesh(geo,skinMat);mesh.add(B.hips);mesh.bind(new T.Skeleton(bones));mesh.castShadow=true;mesh.receiveShadow=false;mesh.frustumCulled=false;
 const rig=new T.Group();rig.add(mesh);rig.userData={B,D,mesh,solePoints,soleOffset,solePoint:new T.Vector3(),base:{lids:B.lids.position.clone(),mouthR:B.mouthR.position.y,mouthL:B.mouthL.position.y,browR:B.browR.position.y,browL:B.browL.position.y,hipY:D.hipY}};return rig}
function rigSoleHeight(rig){const{mesh,solePoints,solePoint}=rig.userData;rig.updateMatrixWorld(true);let minY=Infinity;for(const i of solePoints){solePoint.fromBufferAttribute(mesh.geometry.attributes.position,i);mesh.boneTransform(i,solePoint);mesh.localToWorld(solePoint);minY=Math.min(minY,solePoint.y)}return minY}
/* put a pose (from animBody) onto a rig */
function poseRig(rig,c){if(typeof RelaxedWalk!=='undefined')RelaxedWalk.clear(rig);const{B,base}=rig.userData;
 B.hips.position.y=base.hipY+c.y;B.hips.rotation.set(0,c.tw*.5,-c.lean*.3);B.spine.rotation.set(0,-c.tw*.4,-c.lean*.35);B.chest.rotation.set(0,-c.tw*.6,-c.lean*.35);
 B.neck.rotation.set(0,c.hy*.35,c.lean*.3+(-c.hp*.4));B.head.rotation.set(0,c.hy*.65,c.lean*.35-c.hp*.6);
 B.shR.rotation.set(-c.aoR,0,c.shR);B.shL.rotation.set(c.aoL,0,c.shL);B.elR.rotation.set(0,0,c.elR);B.elL.rotation.set(0,0,c.elL);B.haR.rotation.set(0,0,c.elR*.15);B.haL.rotation.set(0,0,c.elL*.15);
 B.thR.rotation.set(0,0,c.thR);B.thL.rotation.set(0,0,c.thL);B.knR.rotation.set(0,0,-c.knR);B.knL.rotation.set(0,0,-c.knL);B.ftR.rotation.set(0,0,c.ftR);B.ftL.rotation.set(0,0,c.ftL);
 B.hem.rotation.set(0,0,c.hem);B.hair.rotation.set(0,0,c.hair);
 B.lids.scale.set(1,clamp(c.lids,.04,1),1);B.jaw.scale.set(1,.15+c.jaw*1.4,1);
 B.mouthR.position.y=base.mouthR+c.smile*.32;B.mouthL.position.y=base.mouthL+c.smile*.32;B.mouthR.rotation.x=-c.smile*.35;B.mouthL.rotation.x=c.smile*.35;
 B.browR.position.y=base.browR+c.brow*.22;B.browL.position.y=base.browL+c.brow*.22;B.browR.rotation.x=c.brow<0?-c.brow*.4:-c.brow*.12;B.browL.rotation.x=c.brow<0?c.brow*.4:c.brow*.12;
 if(c.lie>.02){rig.userData.mesh.rotation.z=c.lie*Math.PI/2;rig.userData.mesh.position.set(-c.lie*1.5,c.lie*(c.y+1.6),0);B.hips.position.y=base.hipY+c.y*(1-c.lie)}else{rig.userData.mesh.rotation.z=0;rig.userData.mesh.position.set(0,0,0)}}

/* ---------- design your own student ---------- */
const LOOKROWS=[['sex','Body',['m','f'],{m:'Masculine',f:'Feminine'}],['skin','Skin tone',LK.skin.map((_,i)=>i)],['build','Build',LK.build,LKN.build],['h','Height',[.94,.97,1,1.03,1.06],{.94:'Short','.97':'A bit short',1:'Average',1.03:'A bit tall',1.06:'Tall'}],
 ['hair','Hair',LK.hair,LKN.hair],['hairCol','Hair colour',LK.hairCol.map((_,i)=>i)],['beard','Face',LK.beard,LKN.beard],['glasses','Glasses',[false,true],{false:'No glasses',true:'Glasses'}],
 ['top','Top',LK.top,LKN.top],['topCol','Top colour',LK.cols],['bottom','Bottom',LK.bottom,LKN.bottom],['botCol','Bottom colour',LK.pants],['shoes','Shoes',LK.shoes,LKN.shoes],['shoeCol','Shoe colour',LK.shoeCol],['bag','Bag',LK.bag,LKN.bag],['bagCol','Bag colour',LK.bagCol]];
let lookT=0,lookExpr='happy',lookRet=null,lookRaf=0;
function openLook(ret){playerLook();lookRet=ret||null;mode='look';$('lookOv').classList.add('show');drawLookRows();lookTick()}
function lookTick(){if(mode!=='look')return;lookT+=.033;const c=$('lookC');if(c&&c.getContext){const ex=['happy','neutral','surprised','happy','talk'][Math.floor(lookT/2.2)%5];drawPortrait(c.getContext('2d'),save.look,c.width,c.height,ex,lookT)}setTimeout(lookTick,33)}
function drawLookRows(){const L=save.look,box=$('lookRows');let h='';
 if(typeof L.h==='number'){const hs=[.94,.97,1,1.03,1.06];L.h=hs.reduce((a,b)=>Math.abs(b-L.h)<Math.abs(a-L.h)?b:a)}
 LOOKROWS.forEach(([k,n,opts,names],i)=>{let v=L[k];const sw=k==='skin'?LK.skin[v]:k==='hairCol'?LK.hairCol[v]:/Col$/.test(k)?v:null;
  if(k==='beard'&&L.sex==='f'&&v==='none')v='none';const name=names?(names[String(v)]||String(v)):'';
  h+=`<div class="lrow"><span>${esc(n)}</span><button data-k="${k}" data-d="-1" aria-label="Previous ${esc(n)}">‹</button><b>${sw?`<i style="background:${sw}"></i>`:esc(name)}</b><button data-k="${k}" data-d="1" aria-label="Next ${esc(n)}">›</button></div>`});
 box.innerHTML=h;if(box.querySelectorAll)box.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>lookStep(b.dataset.k,+b.dataset.d)))}
function lookStep(k,d){const L=save.look,row=LOOKROWS.find(r=>r[0]===k);if(!row)return;const o=row[2];let i=o.findIndex(x=>String(x)===String(L[k]));i=(i+d+o.length)%o.length;L[k]=o[i];
 if(k==='top'&&L[k]==='dress')L.bottom='skirt';if(k==='bottom'&&L.top==='dress'&&L[k]!=='skirt')L.top='tee';if(k==='sex'&&L.sex==='f')L.beard='none';
 drawLookRows();audio();tone(660,.05,'sine',.04)}
function lookRandom(){const L=randLook(Math.random,save.look.sex);L.sex=save.look.sex;save.look=L;drawLookRows()}
function lookDone(){$('lookOv').classList.remove('show');playerLook();save.lookSet=1;persist();if(typeof rebuildPlayerRig==='function')rebuildPlayerRig();player._dims=null;mode='title';if(lookRet)lookRet();else{mode='pause';openPause()}}
$('lookDone').addEventListener('click',()=>lookDone());$('lookRand').addEventListener('click',()=>{lookRandom();audio()});
