import {clamp,weather,random} from './flight.js';
import {c,local,end,shape,box,line,oval,arc,light,tau,paper,ink,gold,mint,glow,unlit} from './ink.js';

function spire(s,v,a){
  const q=v.project(a.x,0,a.z),p=v.p;
  if(q.x<-450||q.x>1730)return;
  local(q.x,q.y,q.k);
  const h=a.y,w=a.r;
  oval(0,1,w*1.25,3.4,p[2]);oval(0,1,w*1.14,2.4,p[3]);
  shape(p[7],[-w,2,-w*.87,-h*.62,-w*.63,-h,w*.55,-h+2,w*.84,-h*.57,w,2]);
  for(let i=0;i<8;i++){
    const x=(i-4)*w*.25, y=-h+(Math.cos(i*13)+1)*5;
    shape([p[6],p[5],p[7],p[7]][i%4],[x,0,x*.66,y,(x+w*.33)*.66,y-2,x+w*.28,1]);
  }
  for(let i=0;i<4;i++){
    const y=-h*(.22+i*.16),r=w*(.91-i*.046);
    shape('#0d153748',[-r,y,r,y-4,r,y,-r,y+3]);
    line('#fff2c351',.85,-r,y,r,y-4);
  }
  shape(p[8],[-w*.72,-h+8,-w*.6,-h,w*.38,-h-1,w*.66,-h+5,0,-h+3]);
  // Red obstruction light and painted hazard stripes, readable above the skyline.
  line(ink,1.6,0,-h,0,-h-8);
  line('#fff0ca',.8,0,-h-4,0,-h-6);
  light(0,-h-9,8,'#ff4729');
  oval(0,-h-9,1.55,1.55,'#fff6aa','#fc361f',.75);
  local(0,-h+14,.8,Math.PI*.25);
  box(-6,-6,12,12,'#ff543c',paper,1,1);
  c.rotate(-Math.PI*.25);line(paper,2,-3,-3,3,3);line(paper,2,-3,3,3,-3);
  end();end();
}
function mist(radius,height,color){
  c.save();
  c.scale(radius,height*.55);
  const tint=c.createRadialGradient(0,-1,0,0,-1,1);
  tint.addColorStop(0,color+'42');
  tint.addColorStop(.58,color+'27');
  tint.addColorStop(1,color+'00');
  c.fillStyle=tint;c.fillRect(-1,-2,2,2);c.restore();
}
function thermal(s,v,a){
  const q=v.project(a.x,0,a.z+a.length*.52);
  local(q.x,q.y,q.k); const w=a.r;
  const visibility=clamp((a.z+a.length-s.z)/85,0,1);
  c.globalAlpha=visibility;
  const col=a.kind==='warm'?'#ff9956':'#ffde61';
  mist(w,137,col);
  for(let i=0;i<11;i++){
    const y=-((i*13+s.t*23)%143), r=w*(.78+Math.sin(y*.14)*.15);
    c.globalAlpha=clamp((y+141)/33,0,1)*(a.kind==='warm'?.62:.72)*visibility;
    c.beginPath();c.ellipse(0,y,r,3.5,-.18,0,Math.PI*1.48);
    c.strokeStyle=i%2?col:'#fff8a1';c.lineWidth=1.05;c.stroke();
    if(i%3===0)line('#fff6aa',2.1,-8,y+3,0,y-2,8,y+3);
  }
  end();
}
function headwind(s,v,a){
  const q=v.project(a.x,0,a.z+a.length*.52);
  local(q.x,q.y,q.k);
  c.globalAlpha=clamp((a.z+a.length-s.z)/85,0,1);
  mist(a.r,125,'#73dcff');
  for(let i=0;i<19;i++){
    const y=-10-i*6,x=((i*421-s.t*33+6000)%(a.r*1.4))-a.r*.7;
    line('#c4faffab',.45,x+15,y,x,y,x+4,y-2);
    if(i%5===0)line('#8dedff',.72,x+6,y+2,x-12,y+2);
  }
  end();
}
function thunderhead(s,v,a){
  const w=weather(a,s.t), q=v.project(w.x,0,a.z+a.length/2), r=a.r;
  const danger=w.warning || w.strike, pulse=1+Math.sin(s.t*16)*.25;
  local(q.x,q.y,q.k);
  mist(r,180,'#835fcb');
  for(let i=0;i<29;i++){
    const x=(i*.617%1-.5)*r*2,y=-(i*13-s.t*91+12000)%145;
    line('#bfc1ff86',.42,x,y,x-2,y+16);
  }
  const rim=danger?'#ffe85b':'#b491ff';
  oval(0,0,r,4,rim+'45',rim,1.1);
  if(danger){
    for(const x of [-r,r])line('#fff1579c',.7*pulse,x,0,x,-132);
    for(let i=0;i<18;i++)line(rim,1.3,-r+i*r/9,-2,-r+3+i*r/9,-6);
  }
  if(w.strike){
    const pts=[10,-192,-8,-158,4,-147,-15,-118,0,-123,-11,-96,5,-102,-7,-68,10,-74,-6,-43,2,-45,0,0];
    light(0,-69,52,'#ffbe4355');
    glow('#ffa51c',18);
    for(const [color,width] of [['#ffb323',3.2],['#fffcab',2.2],['#ffffff',1]]){
      for(let j=0;j<pts.length-2;j+=2){
        const taper=.35-pts[j+1]/225;
        line(color,width*taper,...pts.slice(j,j+4));
      }
    }
    line('#fff8aa',.51,-6,-43,4,-40,2,-35,12,-31,10,-26,17,-22);
    line('#fff8aa',.55,5,-102,9,-97,8,-93,18,-85,14,-83,21,-73);unlit();
    light(0,0,21,'#fffce8');
  }else{
    local(0,-93,danger?pulse:1);
    shape('#221838e0',[-11,8,0,-10,11,8],rim,1.15);
    shape(rim,[-1,-5,3,-5,0,0,3,0,-2,6,-1,2,-4,2]);end();
  }
  end();
}
function runway(v,g){
  const world=(x,y,z)=>{const q=v.project(g.x+x,g.y-26+y,g.z+z);return [q.x,q.y];};
  const strip=(color,x,w,z,len)=>shape(color,[...world(x,0,z),...world(x+w,0,z),...world(x+w,0,z+len),...world(x,0,z+len)]);
  strip('#172f42',-28,56,-94,196);
  strip('#426177',-23,46,-94,196);
  for(let i=0;i<15;i++){
    const z=-94+i*13;
    for(const side of [-1,1]){
      strip(i%2?'#e24935':'#fcf2d6',side*25-2,4,z,13);
      const [x,y]=world(side*27,1,z);
      light(x,y,7,'#54fff8');oval(x,y,2,2,paper);
    }
    strip(paper,-1,2,z,7);
  }
  for(let i=0;i<8;i++)strip(paper,-19+i*5,3,-88,21);
}
function mailbox(){
  box(-2,3,4,22,'#734430',ink,1,.7);
  box(-15,-9,30,18,'#c83e30',ink,[7,7,1,1],.9);
  box(-14,-8,28,10,'#ff6951',null,[7,7,0,0]);
  box(-10,-5,20,4,ink,paper,.4,.6);
  box(-7,0,14,8,paper,ink,1,.5);
  line('#993128',.65,-7,0,0,5,7,0);
  line(ink,1.25,11,5,11,-16);
  box(10,-16,10,6,'#ff3f28',ink,1,.65);
  oval(11,5,1.6,1.6,gold,ink,.6);
}
function postmark(){
  local(0,0,1,-.17);
  box(-9,-10,18,20,paper,ink,1,.75);
  for(let i=-3;i<=3;i++)for(const side of [-1,1]){
    oval(side*9,i*2.65,1,1,paper);
    oval(i*2.53,side*10,1,1,paper);
  }
  box(-7.5,-8.5,15,17,'#c5352a');
  box(-6.5,-7.4,13,14.8,'#ee5634',gold,.6,.35);
  shape(paper,[-5.6,-1,6,-5.6,1.1,4.6,-.6,.6,3.8,-3.7,-2.1,-.2]);
  line(gold,.6,-5,3,-3.2,1.4);line(gold,.6,-4,5,-1.7,2.7);
  end();
}
function hoop(s,v,g,index){
  const q=v.project(g.x,g.y,g.z), r=g.radius, active=s.count===index;
  const hue=g.mail?mint:v.p[11];
  local(q.x,q.y,q.k);
  oval(0,0,r,r,hue+'27','#0a2437',3.9);
  glow(hue,active?15:7);oval(0,0,r,r,null,hue,2.55);unlit();
  oval(0,0,r-1.2,r-1.2,null,paper,.4);
  for(let j=0;j<12;j++){
    const a=j*tau/12;
    arc(0,0,r,a+.02,a+.12,'#553923',3.4);
    arc(0,0,r,a+.035,a+.105,paper,2);
    arc(0,0,r,a+.16,a+.45,'#fffee3',.65);
  }
  if(active){
    for(let j=0;j<4;j++){
      local(0,0,1,j*tau/4+s.t*.33);
      const y=-r-6-Math.sin(s.t*4);
      shape(hue,[-3,y,0,y+3,3,y],ink,.45);end();
    }
  }
  const d=g.z-s.z;
  c.globalAlpha=clamp((d-9)/50,0,1);
  if(g.mail) mailbox(); else postmark();
  end();
}
export function airway(s,v){
  const g=s.gates[s.count];
  if(s.gates[3].z-s.z<960)runway(v,s.gates[3]);
  const objects=s.cells.filter(a=>a.z+a.length>s.z-40 && a.z<s.z+770);
  const draw={spire,storm:thunderhead,ice:headwind,warm:thermal,lift:thermal};
  // Draw distant geometry first. Course markers stay lit inside weather.
  for(const a of objects.sort((a,b)=>b.z-a.z))draw[a.kind](s,v,a);
  for(let i=3;i>=s.count;i--){
    const goal=s.gates[i];
    if(goal.z-s.z<900)hoop(s,v,goal,i);
  }
  const d=g.z-s.z;
  for(let j=1;j<10;j++){
    const f=j/10;
    const q=v.project(s.x+(g.x-s.x)*f,s.y+(g.y-s.y)*f,s.z+d*f);
    if(d*(1-f)>60 && q.y<414){
      const r=2+((j-Math.floor(s.t*8))%5===0?2:0);
      oval(q.x,q.y,r,r,paper,'#1d42559c',1);
    }
  }
  const q=v.project(g.x,g.y,g.z);
  if(q.x<85 || q.x>1195 || q.y<96 || q.y>612){
    local(clamp(q.x,68,1212),clamp(q.y,128,575),1,Math.atan2(q.y-420,q.x-640));
    shape(gold,[-12,-11,15,0,-12,11,-6,0],ink,2);end();
  }
}
export function slipstream(s){
  const rand=random(81),wet=s.route===2,snow=s.route===3;
  if(wet || snow){
    for(let i=0;i<175;i++){
      const x=(rand()*1280+2000-s.t*97)%1280,y=(rand()*720+s.t*(wet?460:40))%720;
      if(wet)line('#c3d2ff4c',1.25,x,y,x-5,y+15);
      else oval(x,y,1.6,1.6,'#ffffffe0');
    }
  }
  if(s.dive) for(let i=0;i<48;i++){
    const a=rand()*tau, r=378+((rand()*490+s.t*511)%490);
    line('#fffbe972',1.8,640+Math.cos(a)*r,382+Math.sin(a)*r*.54,
      640+Math.cos(a)*(r+120),382+Math.sin(a)*(r+120)*.54);
  }
  if(s.event==='stamp'||s.message.startsWith('Postmarked')){
    for(let i=0;i<40 && s.flash>0;i++){
      const a=rand()*tau, r=(1.45-s.flash)*(150+rand()*270);
      local(640+Math.cos(a)*r,465+Math.sin(a)*r*.6,1,a+s.t*4);
      box(-4,-2,8,4,i%2?gold:mint);end();
    }
  }
}
