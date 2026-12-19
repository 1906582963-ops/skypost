import {launch,fly,dt,clamp,grade,replay} from './flight.js';
import {canvas,c} from './ink.js';
import {camera,skyAndSea,shores} from './landscape.js';
import {airway,slipstream} from './airway.js';
import {glider} from './glider.js';
import {instruments,card,help} from './instruments.js';
import {audioOn,engine,chime,mute} from './radio.js';

const query=new URLSearchParams(location.search);
const seed=Number(query.get('seed')??1)>>>0;
const shot=[1,2,3,4,5].includes(+query.get('shot'))?+query.get('shot'):0;
const distance=[0,1156,1020,1090,1140,1546];
let s=shot?replay(shot-1,seed,distance[shot]):launch(0,seed);
let mode=shot?'photo':'ready', records=[], best=[];
try{
  const stored=JSON.parse(localStorage.getItem('skypost-best'));
  if(Array.isArray(stored))best=stored;
}catch{}
const keys=new Set();
let stick=null, accumulator=0, last=performance.now();
function clearControls(){keys.clear();stick=null;accumulator=0;}
function begin(route){
  clearControls();s=launch(route,seed);mode='play';chime('start');
}
function advance(){
  if(mode==='ready')begin(s.route);
  else if(mode==='paused')mode='play';
  else if(mode==='book'){records=[];begin(0);}
  else if(mode==='result'){
    if(s.status!=='delivered')begin(s.route);
    else if(s.route===4)mode='book';
    else begin(s.route+1);
  }
}
function pause(){
  if(mode==='play'){mode='paused';clearControls();}
  else if(mode==='paused')mode='play';
}
function complete(){
  mode='result';clearControls();
  if(s.status!=='delivered')return;
  const rank=grade(s);
  records[s.route]={time:s.t,rank};
  if(!best[s.route] || 'SAB'.indexOf(rank)<'SAB'.indexOf(best[s.route])){
    best[s.route]=rank;
    try{localStorage.setItem('skypost-best',JSON.stringify(best));}catch{}
  }
}
function controls(){
  const down=(a,b)=>Number(keys.has(a)||keys.has(b));
  return {
    turn:clamp(down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')+(stick?.x||0),-1,1),
    pitch:clamp(down('ArrowUp','KeyW')-down('ArrowDown','KeyS')+(stick?.y||0),-1,1),
    dive:keys.has('Space') || !!(stick && s.t-stick.start>.36 && !stick.drag)
  };
}
function render(){
  const v=camera(s);
  c.lineJoin=c.lineCap='round';
  c.save();
  skyAndSea(s,v);shores(s,v);airway(s,v);glider(s,v);slipstream(s);
  c.restore();
  instruments(s);
  if(['result','paused','book'].includes(mode))card(s,mode,records,best);
  else help(s,mode==='ready');
  engine(s,mode==='play');
  canvas.dataset.mode=mode;canvas.dataset.route=String(s.route+1);
}
function frame(now){
  accumulator+=Math.min(.12,(now-last)/1000);last=now;
  if(mode==='play'){
    while(accumulator>=dt){
      fly(s,controls());accumulator-=dt;
      if(s.event)chime(s.event);
      if(s.status!=='flying'){complete();break;}
    }
  }else accumulator=0;
  render();requestAnimationFrame(frame);
}
if(!shot){
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    audioOn();
    if(e.code==='Enter')advance();
    else if(e.code==='KeyP'||e.code==='Escape')pause();
    else if(e.code==='KeyR' && mode!=='book')begin(s.route);
    else if(e.code==='KeyM'){
      s.message=mute()?'Audio off':'Audio on';s.flash=1;
    }else{
      if(mode==='ready')begin(s.route);
      keys.add(e.code);
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary)return;
    audioOn();
    const rect=canvas.getBoundingClientRect();
    if(mode==='play' && (e.clientY-rect.top)<rect.height*.13){pause();return;}
    if(mode!=='play'){advance();return;}
    canvas.setPointerCapture(e.pointerId);
    stick={x:0,y:0,ox:e.clientX,oy:e.clientY,start:s.t,drag:false,size:rect.height*.14};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!stick||!e.isPrimary)return;
    const x=e.clientX-stick.ox,y=stick.oy-e.clientY;
    if(Math.hypot(x,y)>6 && s.t-stick.start<=.36)stick.drag=true;
    stick.x=x/stick.size;stick.y=y/stick.size;
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>stick=null);
  addEventListener('blur',()=>{if(mode==='play')pause();});
  requestAnimationFrame(frame);
}
render();
