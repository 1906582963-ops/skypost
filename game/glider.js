import {c,local,end,line,box,shape,oval,fade,ink,paper,gold,light,mint,glow,unlit} from './ink.js';

function wing(s,side){
  c.save();c.scale(side,1);
  const top=side<0?'#fffef1':'#ffedc5';
  const frost=s.ice>.15&&!s.warm;
  // Tension paper, underfold, reinforcement spars and two airmail bands.
  shape('#a85b42',[0,-61,136,35,42,32,8,54],ink,4);
  shape(top,[0,-61,136,35,32,20,7,43],ink,2.4);
  shape('#e7b679',[0,-61,68,25,26,19,7,43],ink,1.6);
  shape('#fffbe2',[1,-58,32,20,8,44]);
  shape('#c7342b',[67,-12,84,0,112,31,91,28]);
  shape('#ed4b2e',[94,6,103,12,125,33,118,32]);
  shape('#e4412a',[35,23,62,26,40,32,14,45]);
  line('#815542',1.2,11,-48,49,12,76,23);
  line('#fffae4',1.6,13,-47,104,18);
  line('#703e33',1,18,37,32,21,91,29);
  for(let i=0;i<4;i++)oval(37+i*8,25+i,1.1,1.1,ink);
  if(frost){
    c.globalAlpha=.48+s.ice*.5;
    shape('#aff5ff',[7,-56,136,35,110,30,114,39,95,21,77,21,53,-8,46,-5]);
    line('#eeffff',2,7,-56,136,35);c.globalAlpha=1;
  }
  if(s.lift || s.warm)line('#ffdf73',3,10,-52,136,35);
  const color=side<0?'#ff372a':mint;
  glow(color,14);oval(132,32,5,4,color,ink,1.5);unlit();
  light(132,32,20,color+'bc');oval(132,32,2,1.5,paper);
  end();
}
export function glider(s,v){
  const p=v.project(s.x,s.y,s.z);
  const bob=Math.sin(s.t*3.2)*2;
  oval(p.x,p.y+87+s.y*1.68,113-s.y*.41,10,'#11294345');
  local(p.x,p.y+bob,1,s.bank+Math.sin(s.t*1.95)*.018);
  c.scale(1,1+s.vy*.006);
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const length=s.dive?320:182;
    const vapour=fade(32,length*.75,'#fffcdfd9','#edfafa60','#fff8d500');
    c.beginPath();c.moveTo(130,31);c.bezierCurveTo(159,82,215,123,264,32+length);
    c.lineTo(285,32+length);c.bezierCurveTo(216,119,165,83,135,31);
    c.fillStyle=vapour;c.fill();
    end();
  }
  wing(s,-1);wing(s,1);
  shape('#cc7f3a',[0,-65,14,45,0,59,-14,45],ink,3.4);
  shape(gold,[0,-62,0,49,-10,45]);
  line(ink,1.6,0,-54,0,33);
  shape('#cd3226',[0,-24,7,21,0,40,-6,22],ink,2);
  shape(paper,[0,-24,0,23,-4,20]);
  box(-13,30,26,22,ink,'#e7a347',5,2);
  glow(s.dive?'#ff552a':'#ffac32',19);
  oval(0,41,8,8,'#ff9633','#fff298',2);unlit();
  oval(0,41,4,4,'#fffed4');light(0,43,s.dive?52:30,'#ffb73694');
  if(s.dive)shape('#fff0a8aa',[-5,50,0,83+Math.cos(s.t*50)*9,5,50]);
  end();
}
