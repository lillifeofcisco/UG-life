// Missions: the five campus missions and their steps. Add a new mission to MIS.

/* ---------- missions ---------- */
const nearDoor=(k,side)=>({x:P[k].x+P[k].dx*10-P[k].dy*side,y:P[k].y+P[k].dy*10+P[k].dx*side});
const MIS=[
 {id:'lecture',name:"8 o'clock lecture",col:'#3b82f6',at:{x:566,y:HY+93},time:112,reward:20,
  intro:"You overslept in Commonwealth Hall and your Economics lecture is at JQB, over by the main gate. The lecturer locks the door at eight. Run down Legon Hill or grab the car parked outside.",
  steps:[{to:P.jqb,text:'Get to JQB',msg:'Made it! You slide into the back row.'}]},
 {id:'food',name:'Night market run',col:'#f59e0b',at:nearDoor('akuafo',-60),time:250,reward:30,
  intro:"Your roommate in Akuafo Hall is starving. Buy waakye at the Night Market, down Jubilee Drive near Jubilee Hall, and bring it back to Akuafo while it's still hot.",
  steps:[{to:P.market,text:'Buy waakye at the Night Market',cost:10,msg:'Bought waakye with extra shito for ₵10'},{to:P.akuafo,text:'Deliver the food to Akuafo Hall',msg:'Your roommate says you are a legend'}]},
 {id:'friend',name:'Pick up Esi',col:'#ec4899',at:nearDoor('balme',70),time:275,reward:35,
  intro:"Esi has been in Balme Library since morning and now she's late for practice at the Legon Sports Stadium, down by the N4. Get any vehicle, pick her up at Balme and drop her on the stadium track.",
  steps:[{veh:'any',text:'Get into any vehicle'},{to:P.balme,text:'Pick up Esi at Balme Library',pax:1,msg:'Esi hops on: "Chale, you saved me!"'},{to:P.stadium,text:'Drop Esi at the Legon Sports Stadium',drop:1,msg:'Esi jogs off to practice'}]},
 {id:'trotro',name:'Trotro mate',col:'#10b981',at:mp(1132,612),time:425,reward:40,
  intro:"The trotro driver at the Main Gate needs someone to run the campus route while he eats. Stop at the Main Gate, Bush Canteen, Night Market and Balme stops. Passengers pay ₵5 at each one.",
  steps:[{veh:'trotro',text:'Get in the trotro at the Main Gate'},{to:S.gate,text:'Load up at the Main Gate stop',fare:5},{to:S.bush,text:'Stop at the Bush Canteen stop',fare:5},{to:S.market,text:'Stop at the Night Market stop',fare:5},{to:S.balme,text:'Finish at the Balme stop',fare:5,msg:'End of the line! Everybody down.'}]},
 {id:'exam',name:'Stats exam dash',col:'#8b5cf6',at:nearDoor('sarbah',70),time:100,reward:35,
  intro:"Your statistics exam starts in 40 seconds and you're still at Mensah Sarbah Hall. Hop on the okada outside and get to the Department of Statistics, up by the School of Law.",
  steps:[{veh:'okada',text:'Hop on the okada'},{to:P.stats,text:'Reach the Department of Statistics',msg:'You sit down just as the papers go out'}]},
];
MIS.forEach(m=>{const o={x:m.at.x,y:m.at.y};collide(o,14);m.at=o});
// you start at the foot of the hall steps, looking out over the forecourt and the campus
{player.x=492;player.y=HY;collide(player,8);player.a=0}

