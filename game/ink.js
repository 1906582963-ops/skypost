export const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
export const tau=2*Math.PI, ink='#10243a', paper='#fff5cf', gold='#ffd67a', mint='#73ffe4';
export function local(x,y,s=1,angle=0){
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s);
}
export function end(){c.restore();}
export function box(x,y,w,h,fill,border,r=0,lw=1){
  c.beginPath(); c.roundRect(x,y,w,h,r);
  paint(fill,border,lw);
}
function paint(fill,stroke,width){
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
}
export function shape(fill,points,stroke,width=1){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  if(fill)c.closePath();
  paint(fill,stroke,width);
}
export function line(color,width,...pts){shape(null,pts,color,width);}
export function oval(x,y,rx,ry,fill,stroke,width=1){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);paint(fill,stroke,width);
}
export function arc(x,y,r,start,stop,color,width){
  c.beginPath();c.arc(x,y,r,start,stop);paint(null,color,width);
}
export function fade(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g;
}
export function light(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
export function text(str,x,y,size,color=paper,align='center',font='Segoe UI',weight=700){
  c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+size+'px "'+font+'", sans-serif';
  c.fillStyle=color;c.fillText(str,x,y);
}
export function glow(col,blur=12){c.shadowBlur=blur;c.shadowColor=col;}
export function unlit(){c.shadowBlur=0;}
