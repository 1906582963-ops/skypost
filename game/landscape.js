import {random,clamp,finish} from './flight.js';
import {c,local,end,box,shape,line,oval,fade,light,paper,ink,gold} from './ink.js';

// Zenith, haze, waterline, deep water, far ridge, near ridge, rock light,
// rock shade, grass, clouds, rim light, course.
export const palette=[
  ['#339cbc','#fff4d5','#85dfda','#106383','#abc6bb','#679ca0','#d58b59','#344d59','#78ae64','#fffae9','#ffe6a9','#ffad28'],
  ['#b93823','#ffd37b','#de6935','#572029','#de7844','#ae4430','#fa9a47','#612332','#ffbf58','#ffe39a','#ffdeb0','#55ffde'],
  ['#151532','#9762bc','#533387','#111338','#69498d','#3c326a','#765597','#171832','#3b3473','#383469','#fdd4ff','#56edff'],
  ['#264b77','#f4fdff','#d4e7ff','#5078a5','#98b0ce','#6182a5','#aecfee','#284564','#f5fcff','#fafaff','#e5fdff','#ff7325'],
  ['#020923','#294584','#182e60','#060e29','#343e72','#202a58','#424a7e','#10183a','#42517f','#25386a','#ffcc87','#ffd34b']
];
export function camera(s){
  // Ease up behind the wing on final to keep the threshold lights in sight.
  const approach=clamp((s.z-finish+410)/204,0,1);
  const rise=9*approach*approach*(3-2*approach);
  const horizon=270+s.vy*.65-rise*2.6, cx=640-s.vx*4.6;
  function project(x,y,z){
    const scale=762/Math.max(12,z-s.z+124);
    return {x:cx+(x-s.x+s.vx*.92)*scale,y:horizon+(s.y+33+rise-y)*scale,k:scale};
  }
  return {horizon,cx,project,p:palette[s.route]};
}
function cloud(x,y,w,h,tone,rim,rand) {
  local(x,y);c.scale(w/240,h/80);
  const a=new Path2D();
  a.moveTo(-137,0);
  for(let i=0;i<9;i++){
    const x=-120+i*30, r=10+Math.sin(Math.PI*i/8)*(24+rand()*27);
    a.arc(x,-r*.39,r,Math.PI,2*Math.PI);
  }
  a.lineTo(154,1);a.lineTo(-131,1);a.closePath();
  c.fillStyle=rim;c.fill(a);c.translate(0,5);c.fillStyle=tone;c.fill(a);
  shape(tone,[-174,2,124,-5,182,-2,75,5,-99,5]);end();
}
function peaks(s,view,layer,rand){
  const {p,horizon:h}=view, floor=h+12+layer*9;
  const canyon=s.route===1, snow=s.route===3;
  const step=canyon?130:95;
  let x=-140-s.x*(layer+1)*.38;
  for(let i=0;i<20;i++,x+=step){
    const height=(.42+Math.abs(x-600)/800)*(40+rand()*135)*(layer?.78:1);
    const y=floor-height, w=step*.83, color=p[4+layer];
    if(canyon){
      shape(color,[x-w,floor,x-w*.42,y+height*.52,x-w*.31,y,x+w*.34,y-6,x+w*.38,y+height*.36,x+w,floor]);
      shape('#7b283b48',[x-8,y,x+w*.34,y-6,x+w*.38,y+height*.36,x+w,floor,x+8,floor]);
    }else{
      shape(color,[x-w*1.7,floor,x-w*.56,y+height*.42,x-19,y+13,x,y,x+19,y+21,x+w*.5,y+height*.38,x+w*1.6,floor]);
      shape('#34295826',[x,y,x+19,y+21,x+w*.5,y+height*.38,x+w*1.6,floor,x-23,floor,x+5,y+height*.37,x-6,y+20]);
      if(snow || height>106)shape(snow?'#faffff':'#fff5dd88',[x-39,y+height*.34,x-19,y+13,x,y,x+19,y+21,x+39,y+height*.34,x+6,y+height*.20,x-4,y+height*.32,x-10,y+height*.19]);
    }
  }
}
export function skyAndSea(s,view){
  const {horizon:h,p}=view, rand=random(s.seed+343), star=s.route===4, storm=s.route===2;
  c.fillStyle=fade(0,h+22,p[0],p[1]);c.fillRect(0,0,1280,h+25);
  const sun=(star?782:820)-s.x*.45, sy=star?143:151;
  if(star){
    for(let i=0;i<380;i++){
      const x=rand()*1280,y=rand()*h,b=rand();
      oval(x,y,b*1.7,b*1.7,paper);
      if(b>.92){light(x,y,10,'#fff7cfaa');line(paper,1,x,y-4,x,y+4);line(paper,1,x-4,y,x+4,y);}
    }
    for(let i=0;i<3;i++){
      const x=rand()*1280,y=rand()*140;line('#ffe69a80',1.6,x,y,x+101,y-43);light(x,y,8,'#ffdb79');
    }
  }
  if(!storm){
    light(sun,sy,star?138:244,star?'#ff9d6155':'#fffac0');
    oval(sun,sy,star?52:51,star?52:51,star?'#ffe6a1':'#ffffde');
    if(star)for(let i=0;i<10;i++)oval(sun+rand()*60-30,sy+rand()*50-25,1+rand()*8,rand()*7,'#e8a3544d');
    for(let r=63;r<104;r+=32)oval(sun,sy,r,r,null,'#ffebc360',1.5);
  }
  for(let i=0;i<(star?5:17);i++){
    const x=(rand()*1760+s.t*3)%1760-240-s.x*.15,y=94+rand()*163;
    const middle=x>423&&x<926;
    c.globalAlpha=star?.33:storm?1:middle?.55:.86;
    cloud(x,star?234:y,middle?166:180+rand()*360,star?29:middle?26:50+rand()*90,p[9],storm?'#24234f':p[10],rand);
  }
  c.globalAlpha=1;
  if(storm)for(let i=0;i<7;i++)cloud(i*245-85,107+rand()*66,330,125,'#1a1948',p[9],rand);
  peaks(s,view,0,rand);peaks(s,view,1,rand);
  c.fillStyle=fade(h+14,706-h,p[2],p[3]);c.fillRect(0,h+14,1280,706-h);
  for(let i=0;i<630;i++){
    const a=(rand()+s.z/1090)%1;
    const y=h+15+437*a*a, x=(rand()*1600-160)-s.x*a;
    const bright=Math.abs(x-sun)<30+a*153;
    const color=bright ? (star?'#fbb36999':'#fffadcb0') : i%2?'#ecfff32f':'#0b245527';
    const r=rand()*(5+46*a);
    shape(color,[x-r,y,x,y-1.8*a,x+r,y,x+4,y+3.2*a]);
  }
  if(s.route===0){
    for(let i=0;i<7;i++){
      const x=342+i*38-s.x*.28,y=127+Math.sin(i*32)*24,w=4+rand()*7;
      line('#335064',1.8,x-w,y-3,x-4,y-3,x,y+1,x+5,y-4,x+w,y-5);
    }
  }
}
function pine(x,y,size,p,snow){
  local(x,y,size);box(-1,-9,2,10,p[7]);
  for(let j=0;j<3;j++){
    const w=8-j*1.4, b=-4-j*7;
    shape(p[7],[-w,b,0,b-15,w,b]);
    shape(snow?'#ffffff':'#589259',[-w,b,0,b-15,-1,b-3]);
  }
  end();
}
function lighthouse(){
  for(let i=0;i<5;i++){
    const y=-i*14, w=14-i*1.05;
    shape(i%2?'#d8422c':'#fff4d2',[-w,y,-w+1,y-15,w-1,y-15,w,y]);
    shape('#45375145',[3,y,3,y-15,w-1,y-15,w,y]);
    box(-4,y-11,3,6,ink);
  }
  box(-14,-74,28,5,ink);box(-9,-87,18,14,gold,ink,1,2);
  for(let x=-6;x<10;x+=6)line(ink,1,x,-86,x,-75);
  shape('#c43929',[-14,-87,0,-98,14,-87],ink,1);
  line(ink,2,0,-97,0,-103);
  light(0,-81,25,'#fffaaaed');
  oval(0,-81,4,4,'#fffde3');
}
function house(x,y,size,lit){
  local(x,y,size);
  box(-12,-12,23,13,lit?'#765165':'#fff2c8');
  shape(lit?'#343055':'#bb7152',[-12,0,-12,-12,-6,-20,0,-13,0,0]);
  shape('#bd4433',[-7,-20,7,-20,14,-11,-1,-11]);
  box(-9,-8,4,8,ink);
  for(let i=0;i<2;i++)box(2+i*5,-8,3,4,lit?gold:ink);
  if(lit)light(5,-6,10,'#ffc45f66');end();
}
function island(s,v,x,z,id){
  const q=v.project(x,0,z); if(q.x<-500||q.x>1780||q.y>1020)return;
  const rand=random(id*827+s.seed), p=v.p;
  const canyon=s.route===1, snow=s.route===3, night=s.route===4;
  local(q.x,q.y,q.k*(id===2?1.28:1));
  const w=73+rand()*51, h=canyon?104+rand()*82:25+rand()*32;
  oval(0,0,w*1.3,6,'#c0f8e490');oval(0,0,w*1.17,4,p[3]);
  shape(p[7],[-w,0,-w*.8,-h,-14,-h-9,w*.75,-h,w,0]);
  for(let j=0;j<16;j++){
    const a=(j/8-1)*w, b=a+w/8, y=-h+rand()*10, off=rand()*12;
    shape([p[7],p[6],p[7],p[5]][Math.floor(rand()*4)],[a,0,a*.82+off,y,b*.82+off+4,y-5,b,1]);
    shape('#15203d45',[a,0,a*.82+off,y,a*.82+off+5,y-3,a+4,0]);
    if(canyon)for(let j=0;j<3;j++)line('#ffad634c',1.4,a*.93,y*.7+j*6,b*.94,y*.7+j*6);
  }
  shape(p[8],[-w*.87,-h+6,-w*.65,-h-6,w*.55,-h-10,w*.83,-h+3,w*.45,-h+5,0,-h,-w*.45,-h+8]);
  if(!canyon){
    for(let i=0;i<14;i++){
      const x=(rand()-.5)*w*1.53;
      if(!snow && (night||s.route===0) && i%2===0)house(x,-h+rand()*4,.55+rand()*.73,night);
      else pine(x,-h+rand()*5,.45+rand()*.88,p,snow);
    }
    if((id===2 || id===6 || id===8) && (night || s.route===0)){c.translate(0,-h);lighthouse();}
  }
  end();
}
function sailboat(q,red){
  local(q.x,q.y,q.k);oval(0,2,22,1.8,'#fffcd4bd');
  shape(ink,[-15,-4,15,-4,9,1,-10,1]);line(ink,1,0,-4,0,-35);
  shape(red?'#ed6042':'#fff8df',[-13,-6,-1,-31,-1,-7]);
  shape('#ffecc2',[2,-6,2,-27,12,-6]);end();
}
export function shores(s,v){
  for(let i=13;i>=0;i--){
    const z=i*188-50;
    if(z<s.z-80 || z>s.z+1450)continue;
    const x=(i%2?1:-1)*(178+Math.sin(i*23)*23);
    island(s,v,x,z,i);
    if(!s.route && z>s.z+12)sailboat(v.project(x*.5,0,z+45),i%3===2);
  }
}
