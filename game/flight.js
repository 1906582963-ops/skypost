// Distances in metres, time in seconds. Every replay and live flight shares this step.
export const routes = [
  {name:'Mist Harbor', bearing:45, par:34, lesson:'Fly through three stamps, then the red mailbox.'},
  {name:'Thermal Canyon', bearing:112, par:33, lesson:'Ride the gold thermals. Thread the mesa gaps.'},
  {name:'Storm Front', bearing:204, par:33, lesson:'Bank out of warning circles before lightning strikes.'},
  {name:'Frost Steppe', bearing:306, par:38, lesson:'Blue gusts ice your wings. Amber air melts the frost.'},
  {name:'Starlight Mail', bearing:350, par:32, lesson:'Beat the clock. Dive in clear air to gain speed.'}
];
export const dt = 1/120, finish = 1740, deadline = 36;
export const clamp = (n,min,max)=>Math.max(min,Math.min(n,max));
export function random(seed) {
  let a = seed >>> 0;
  return () => ((a = Math.imul(1664525,a) + 1013904223 >>> 0) / 4294967296);
}
export function launch(route=0, seed=1) {
  const rand = random(seed+route*79);
  const gates = [
    [360,-30,69],[830,41,44],[1320,-44,82],[finish,19,39]
  ].map(([z,x,y],i)=>({
    z, x: x+Math.round(rand()*12-6), y: y+Math.round(rand()*10-5),
    radius: i===3 ? 26 : route===0 ? 25 : 21, mail:i===3
  }));
  const cells = [];
  function add(kind,z,x,y,r,length=0){
    cells.push({kind,z,x:x+rand()*6-3,y,r,length,phase:rand()*6});
  }
  // Rocks have a height. Weather cells extend through the air column.
  for(const [z,x,h] of [[255,67,68],[607,-46,76],[1030,64,83],[1500,-69,71]]){
    add('spire',z,x,h+rand()*12,20);
  }
  if(route===1 || route===4){
    for(const z of [500,726,1160,1595]){
      const x = z===726 ? 28 : z===1595 ? 3 : -12;
      add('spire',z,x-(route===4 && z===1595 ? 109 : 58),103,28);
      add('spire',z,x+58,100,28);
    }
    add('lift',123,-19,0,32,174);
    add('lift',920,19,0,32,174);
    add('lift',1450,route===4?-49:-19,0,32,174);
  }
  if(route===2 || route===4){
    // Cross the last storm before entering the left lift / right headwind fork.
    const lastStorm=route===4 ? [1400,44] : [1550,-53];
    for(const [z,x] of [[196,42],[555,-43],[787,-30],[1070,53],[1270,28],lastStorm]){
      add('storm',z,x,0,24,54);
    }
  }
  if(route>=3){
    for(const [z,x] of [[130,-9],[621,19],[994,-11],[1422,0]]){
      const fork=route===4 && z===1422;
      add('ice',z,fork?29:x,0,50,fork?183:144);
      // Thaw before the fork or stay low in the headwind to line up the mailbox.
      add('warm',fork?1342:z+150,fork?-65:x+(x>0 ? 22 : -23),0,23,77);
    }
  }
  return {route,seed,gates,cells,x:0,y:51,z:0,vx:0,vy:0,speed:51,bank:0,heading:routes[route].bearing,
    t:0, ice:0, slip:0, dive:false, pull:0, lift:false, cold:false, warm:false, hull:3, hit:0,
    count:0, retry:0, message:'', flash:0, event:'', status:'flying'};
}
export function weather(c,time){
  const f = (time+c.phase)%4;
  return {x:c.x+Math.sin(time*1.43+c.phase)*14,warning:f>1.45 && f<2.75,strike:f>=2.75 && f<3.61};
}
export function grade(s) {
  const delta = s.t-routes[s.route].par;
  if(s.count!==3 || s.status!=='delivered') return '–';
  return s.hull===3 && !s.retry && delta<=0 ? 'S' : s.hull>=2 && delta<9 ? 'A' : 'B';
}
export function overall(records){
  const sum = records.reduce((n,r)=>n+({S:2,A:1,B:0}[r.rank]),0);
  return sum===10 ? 'S' : sum>=5 ? 'A' : 'B';
}
function signal(s,event,message){
  s.event=event; s.message=message; s.flash=1.45;
}
function impact(s,reason){
  if(s.hit>0 || s.hull<=0) return;
  s.hull--; s.hit=1.65; s.speed*=.68;
  if(!s.hull) s.status='crashed';
  signal(s,'hit',reason);
}
export function fly(s,controls) {
  if(s.status!=='flying') return;
  s.event=''; s.t+=dt; s.hit=Math.max(0,s.hit-dt); s.flash=Math.max(0,s.flash-dt);
  if(s.route===4 && s.t>=deadline){
    s.status='late'; signal(s,'hit','Time expired'); return;
  }
  s.lift=s.cold=s.warm=false;
  let rain=false;
  for(const c of s.cells){
    const d=s.z-c.z;
    if(c.kind==='spire'){
      const r=c.r*(1-.28*s.y/c.y);
      if(s.y<c.y+2 && Math.hypot(s.x-c.x,d)<r+2) impact(s,'Rock strike');
    }else if(d>=0 && d<c.length){
      if(c.kind==='storm'){
        const w=weather(c,s.t);
        if(Math.abs(s.x-w.x)<c.r){
          rain=true; if(w.strike) impact(s,'Lightning');
        }
      }else if(Math.abs(s.x-c.x)<c.r){
        if(c.kind==='lift') s.lift=true;
        if(c.kind==='ice') s.cold=true;
        if(c.kind==='warm') s.warm=true;
      }
    }
  }
  if(!s.hull) return;
  s.ice=clamp(s.ice+dt*(s.warm || s.lift ? -1.8 : s.cold ? .48 : -.08),0,1);
  if(s.dive && !controls.dive) s.pull=.95;
  s.dive=controls.dive;
  s.pull=s.dive ? 0 : Math.max(0,s.pull-dt);
  const steer=1-.42*s.ice, response=dt*(4.8-2.5*s.ice);
  const pitch=controls.pitch*29*steer + (s.lift?15:0) + (s.dive?-20:s.pull*22) - (rain?12:0);
  s.vy+=(pitch-s.vy)*response;
  s.vx+=(controls.turn*36*steer-s.vx)*response;
  s.bank+=(s.vx*.012-s.bank)*dt*6;
  s.speed+=((s.dive?85:55)-s.vy*.24-(s.cold?16:0)-(rain?13:0)-s.speed)*dt*1.6;
  s.x=clamp(s.x+s.vx*dt,-98,98);
  s.y=clamp(s.y+s.vy*dt,4,116);
  if(s.y<=4){impact(s,'Terrain contact');s.vy=23;s.pull=.9;}
  if(!s.hull) return;
  s.z+=dt*s.speed;
  s.heading=(routes[s.route].bearing+Math.atan2(s.vx,s.speed)*180/Math.PI+360)%360;
  const g=s.gates[s.count];
  if(s.z<g.z) return;
  if(Math.hypot(s.x-g.x,s.y-g.y)>g.radius){
    s.retry++; s.z=g.z-281; s.vx=s.vy=0;
    signal(s,'miss',g.mail?'Missed mailbox · go around':'Missed stamp · go around');
  }else if(g.mail){
    s.status='delivered'; signal(s,'mail','Delivered');
  }else{
    s.count++; signal(s,'stamp','Postmarked  '+s.count+' / 3');
  }
}

// Guidance supplies the same three control channels as the player. No position writes.
export function autopilot(s){
  const g=s.gates[s.count], d=g.z-s.z;
  const dive=(s.route===4 || s.route===0) && d>225 && s.y>41 && g.y<s.y-8;
  const aim=clamp(1-(d-65)/380,0,1);
  const last=s.gates[s.count-1] || {x:0,y:51};
  const x=last.x+(g.x-last.x)*aim, y=last.y+(g.y-last.y)*aim;
  const controls={turn:clamp((x-s.x-s.vx*.11)/19,-1,1),
    pitch:g.mail?clamp((g.y-s.y-s.vy*.19)/8,-1,1):clamp((y-s.y-s.vy*.12)/14,-1,1),dive};
  // On leg three stay low along the coast, ride the canyon lift or dive left of the rain.
  if(s.count===2){
    if(s.route===0 && d>161) controls.pitch=clamp((y-12-s.y-s.vy*.12)/14,-1,1);
    if(s.route===1 && d<347 && d>299){
      controls.pitch=.54;
      controls.turn=-.49;
    }
    if(s.route===2 && d<255 && d>222){
      controls.dive=true;
      controls.pitch=-.12;
      controls.turn=-.81;
    }
  }
  if(s.route===4 && g.mail && d>180) controls.pitch=clamp((g.y+(d-230)*.055-s.y-s.vy*.19)/8,-1,1);
  return controls;
}
export function replay(route,seed,distance){
  const s=launch(route,seed);
  while(s.status==='flying' && s.z<distance && s.t<95) fly(s,autopilot(s));
  return s;
}
