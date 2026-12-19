import {routes,deadline,finish,clamp,grade,overall} from './flight.js';
import {c,local,end,box,shape,line,oval,arc,text,fade,light,tau,paper,ink,gold,mint,glow,unlit} from './ink.js';
const face='#101f31', mono='Consolas', serif='Georgia', blue='#92c2d2';
const roman=['I','II','III','IV','V'];
const pad=n=>String(n).padStart(2,'0');
const degrees=n=>String((Math.round(n)+360)%360).padStart(3,'0');
const duration=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
function panel(x,y,w,h,r=13){
  box(x,y+4,w,h,'#09122180',null,r);
  box(x,y,w,h,fade(y,h,'#284052','#101e30','#0d1a29'),'#081728',r,2.8);
  box(x+3,y+3,w-6,h-6,null,'#dfb66e',r-2,1.4);
  for(let i of [x+10,x+w-10]) for(let j of [y+10,y+h-10]){
    oval(i,j,2.8,2.8,'#ac9165','#070f1b');line(ink,1,i-1,j+1,i+1,j-1);
  }
}
function compass(s){
  panel(452,-16,376,92,19);
  local(640,8);
  for(let i=-10;i<=10;i++){
    const h=5*Math.floor(s.heading/5)+i*5;
    const x=(h-s.heading)*3.4;
    if(Math.abs(x)>162)continue;
    line(i%2?blue:paper,1.5,x,16,x,h%15?21:28);
    if(!(h%15))text(({0:'N',90:'E',180:'S',270:'W'})[(h+360)%360]||degrees(h),x,6,14,paper,'center',mono);
  }
  shape(gold,[-6,26,6,26,0,33]);
  text('HDG',-30,49,15,blue,'right');
  glow('#ffbe4066',9);text(degrees(s.heading)+'°',17,48,25,gold,'center',mono);unlit();end();
}
function dial(x,y,r,fraction,attitude){
  local(x,y,r/43);
  oval(0,0,44,44,'#070f1a','#080f1b',3);
  oval(0,0,42,42,null,'#e7b76b',2);
  oval(0,0,39,39,face,'#617286',1);
  if(attitude){
    c.save(); c.beginPath();c.arc(0,0,35,0,tau);c.clip();
    c.rotate(-attitude.bank);c.translate(0,clamp(attitude.vy*.53,-18,18));
    box(-58,-58,116,58,fade(-58,58,'#2272a2','#86dfed'));
    box(-58,0,116,58,fade(0,58,'#bc7645','#824332'));
    for(let j=-2;j<=2;j++){
      const w=j===0?45:j%2?9:17;line(paper,1.5,-w,j*10,w,j*10);
    }
    end();
    line(ink,5,-25,0,-9,0,0,6,9,0,25,0);
    line(gold,2.5,-25,0,-9,0,0,6,9,0,25,0);
    shape(gold,[-4,-32,4,-32,0,-25]);end();return;
  }
  const a=2.3,b=4.82;
  arc(0,0,35,a,a+b*.78,mint,2.8);arc(0,0,35,a+b*.8,a+b,'#ff7454',3);
  for(let i=0;i<=30;i++){
    local(0,0,1,a+b*i/30);line(paper,i%5?1:2,i%5?30:24,0,33,0);end();
  }
  for(let i=0;i<=4;i++){
    const j=a+b*i/4;text(i*25,17*Math.cos(j),17*Math.sin(j),9,blue,'center',mono);
  }
  local(0,0,1,a+b*clamp(fraction,0,1));
  shape('#ff6337',[-8,-3,33,0,-8,3],gold,1);end();
  oval(0,0,5,5,gold,ink,1.5);text('×1',0,26,10,paper);
  end();
}
function readout(x,y,label,num,unit){
  text(label,x,y-19,16,blue);
  glow('#ffc34066',11);text(num,x,y+7,35,gold,'center',mono);unlit();
  text(unit,x,y+32,13,paper);
}
function throttle(s){
  const pct=s.dive?1:clamp((s.speed-26)/59,.05,1);
  text('THR',1220,617,14,blue);
  for(let i=0;i<9;i++)box(1206,681-i*6.3,28,4.3,pct*9>i?i>6?gold:mint:'#384551');
}
function routePlate(s){
  panel(18,18,286,80);
  const name=routes[s.route].name.toUpperCase();
  text('S K Y P O S T',39,41,15,gold,'left',serif);
  for(let i=0;i<5;i++)oval(175+i*23,41,5,5,i<=s.route?gold:ink,gold,1.3);
  text(roman[s.route]+'  ·  '+name,38,71,name.length>=14?19:22,paper,'left',serif);
  panel(1012,18,250,80);
  text('STAMPS',1034,43,15,paper,'left');
  text('HULL',1034,72,15,paper,'left');
  for(let i=0;i<3;i++){
    const x=1118+i*27;
    box(x,33,18,20,i<s.count?gold:face,i<s.count?paper:blue,2,1.5);
    if(i<s.count)shape('#b43e2b',[x+3,43,x+15,37,x+10,49,x+8,44]);
    box(x,66,19,11,i<s.hull?s.hull===1?'#ff6e4c':mint:'#503647',ink,2,1);
  }
  text(s.count+'/3',1220,43,19,gold,'center',mono);
  text(s.hull+'/3',1220,72,19,mint,'center',mono);
  if(s.route===4){
    panel(1056,107,206,48);
    const left=Math.ceil(deadline-s.t);
    text('TIME',1080,131,17,paper,'left');
    text(duration(Math.max(0,left)),1190,131,29,left<9?'#ff7656':gold,'center',mono);
  }
}
function navigation(s){
  const g=s.gates[s.count], distance=Math.max(0,Math.ceil(g.z-s.z));
  panel(427,626,426,76);
  const effect=s.cold?'HEADWIND':s.warm?'THAW':s.lift?'LIFT':s.dive?'DIVE':s.ice>.2?'ICE '+Math.round(s.ice*100)+'%':'CRUISE';
  text(g.mail?'MAILBOX':'STAMP 0'+(s.count+1),451,650,15,paper,'left');
  text(distance+' M',639,650,20,gold,'center',mono);
  text(effect,829,650,15,s.cold?'#86daff':mint,'right');
  line('#657586',3,454,679,826,679);line(gold,3,454,679,454+s.z/finish*372,679);
  for(let i=0;i<4;i++){
    const x=454+s.gates[i].z/finish*372;
    oval(x,679,5,5,i<s.count?mint:face,paper,1.4);
  }
  const x=454+s.z/finish*372;
  shape(gold,[x-7,671,x+9,679,x-7,687,x-3,679],ink,1);
}
export function instruments(s){
  if(s.hit>0){
    c.strokeStyle='#ff4521aa';c.lineWidth=22*s.hit;c.strokeRect(0,0,1280,720);
  }
  routePlate(s);compass(s);
  panel(18,590,331,112);dial(81,646,44,s.speed/100);
  readout(180,644,'SPEED',Math.round(s.speed),'M / S');dial(284,646,44,0,s);
  panel(940,590,322,112);dial(1003,646,44,s.y/100);
  readout(1102,644,'ALT',Math.round(s.y),'METRES');
  text(s.vy>1?'▲':s.vy<-1?'▼':'–',1154,651,16,mint);throttle(s);navigation(s);
  if(s.flash>0 && s.status==='flying'){
    box(465,95,350,44,face,gold,13);
    text(s.message.toUpperCase(),640,117,18,s.hit?'#ff885e':gold);
  }
}
export function help(s,ready){
  if(ready){
    panel(350,529,580,85);
    text('LAUNCH   /   ENTER  OR  TAP',640,555,21,gold);
    text(routes[s.route].lesson,640,588,18,paper);
    text('R O U T E   '+(s.route+1)+'  /  5',640,118,16,paper);
  }else if(!s.route){
    box(391,586,498,26,'#0a101cbb','#ceaa68',8);
    text('ARROWS  /  DRAG   •   HOLD SPACE TO DIVE   •   P PAUSE',640,599,15,paper);
  }
}
export function card(s,mode,records,best){
  const clear=s.status==='delivered', book=mode==='book', pause=mode==='paused';
  box(0,0,1280,720,'#07152888');
  panel(328,132,624,462,21);
  text('S K Y P O S T    /    夜 航 邮 差',640,178,21,gold);
  const title=book?'Night mail delivered':pause?'Flight paused':clear?'Mail delivered':s.message;
  text(title,640,238,40,paper,'center',serif);
  line('#c59b61',1,391,281,889,281);
  if(book){
    records.forEach((r,i)=>{
      text(roman[i]+'    '+routes[i].name,405,309+i*37,19,paper,'left');
      text(r.time.toFixed(1)+' s',719,309+i*37,19,blue,'right',mono);
      text(r.rank,775,309+i*37,23,gold);
    });
    text(overall(records),860,379,75,gold,'center',serif);
  }else if(pause){
    text('ARROWS / WASD   or   DRAG    •    steer and climb',640,330,19);
    text('HOLD SPACE   or   LONG PRESS    •    dive to accelerate',640,369,18);
    text('RELEASE   •   pull up        R   •   retry        M   •   sound',640,408,18);
    text('Steer through every stamp. Miss one and circle back.',640,452,17,blue);
  }else{
    text(routes[s.route].name,547,331,27,paper,'center',serif);
    text(s.count+'/3 STAMPS    '+s.hull+'/3 HULL    '+s.t.toFixed(1)+' s',549,393,19,mint,'center',mono);
    text(clear?grade(s):'×',820,360,79,gold,'center',serif);
    text('BEST   '+(best[s.route]||'–')+'      /      PAR   '+routes[s.route].par+' s',550,449,17,blue);
    text('R   RETRY',819,449,15,blue);
  }
  box(379,497,522,60,'#ffda87',paper,8);
  const action=book?'FLY AGAIN':pause?'RESUME':!clear?'RETRY ROUTE':s.route===4?'VIEW LOGBOOK':'NEXT ROUTE';
  text(action+'   /   ENTER OR TAP',640,527,19,ink);
}
