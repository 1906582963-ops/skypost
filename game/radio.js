let ctx, master, tone, wind, muted=false;
export function audioOn(){
  if(!window.AudioContext)return;
  if(!ctx){
    ctx=new AudioContext();master=ctx.createGain();master.gain.value=.19;master.connect(ctx.destination);
    tone=ctx.createOscillator();tone.type='sine';wind=ctx.createGain();wind.gain.value=0;
    tone.connect(wind);wind.connect(master);tone.start();
  }
  if(ctx.state==='suspended')ctx.resume();
}
export function mute(){
  muted=!muted;if(master)master.gain.value=muted?0:.19;return muted;
}
export function engine(s,active){
  if(!ctx)return;
  tone.frequency.setTargetAtTime(32+s.speed*.91,ctx.currentTime,.065);
  wind.gain.setTargetAtTime(active?(s.dive?.29:.12):0,ctx.currentTime,.07);
}
export function chime(event){
  if(!ctx || !event)return;
  const notes={stamp:[660,880,1320],mail:[523,660,784,1047],hit:[125,76,38],miss:[392,294],start:[523,784]}[event];
  notes.forEach((hz,i)=>{
    const t=ctx.currentTime+i*.09,o=ctx.createOscillator(),env=ctx.createGain();
    o.type=event==='hit'?'sawtooth':'triangle';o.frequency.value=hz;
    env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(.54,t+.02);
    env.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(env);env.connect(master);o.start(t);o.stop(t+.42);
  });
}
