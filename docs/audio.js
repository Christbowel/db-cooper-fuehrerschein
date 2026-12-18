export class Engine{
 enabled=true
 async init(){
  if(!this.enabled||!window.AudioContext)return
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
  let ctx=this.ctx=new AudioContext(),out=this.out=ctx.createGain(),motor=this.motor=ctx.createGain()
  out.gain.value=.58;motor.gain.value=0;out.connect(ctx.destination)
  let filter=this.filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=590;filter.Q.value=.7;filter.connect(motor);motor.connect(out)
  this.osc=[1,2,4,6,8,11,13].map((n,i)=>{
   let o=ctx.createOscillator(),gain=ctx.createGain()
   o.type=i<3?'triangle':'sine';gain.gain.value=[.43,.68,.26,.12,.08,.04,.03][i]
   o.connect(gain);gain.connect(filter);o.start();return o
  })
  let buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  let src=ctx.createBufferSource(),road=this.road=ctx.createGain(),wind=ctx.createBiquadFilter();wind.frequency.value=520;road.gain.value=0;src.buffer=buffer;src.loop=true;src.connect(wind);wind.connect(road);road.connect(out);src.start()
  const rain=this.rain=ctx.createGain(),band=ctx.createBiquadFilter()
  band.type='bandpass';band.frequency.value=2100;band.Q.value=.52
  src.connect(band);band.connect(rain);rain.gain.value=0;rain.connect(out)
  const tone=this.traffic=ctx.createOscillator(),level=this.passing=ctx.createGain()
  tone.type='triangle';level.gain.value=0;tone.connect(level);level.connect(out);tone.start()
  const horn=this.horn=ctx.createGain(),shape=ctx.createBiquadFilter()
  shape.type='lowpass';shape.frequency.value=1900;horn.gain.value=0;shape.connect(horn);horn.connect(out)
  for(const hz of [415,523]){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=hz;o.connect(shape);o.start()}
 }
 beep(hz=750,d=.06,v=.13,type='sine',end=hz){
  const c=this.ctx;if(!c||!this.enabled)return
  let x=c.createOscillator(),gain=c.createGain(),t=c.currentTime
  x.type=type;x.frequency.value=hz;x.frequency.exponentialRampToValueAtTime(end,t+d)
  gain.gain.setValueAtTime(v,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
  x.connect(gain);gain.connect(this.out);x.start();x.stop(t+d+.01)
 }
 thud(v){
  const c=this.ctx;if(!c||!this.enabled)return
  const t=c.currentTime,o=c.createOscillator(),g=c.createGain()
  o.type='sine';o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(34,t+.28)
  g.gain.setValueAtTime(.75*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.32)
  o.connect(g);g.connect(this.out);o.start(t);o.stop(t+.34)
  const n=c.createBuffer(1,c.sampleRate*.16,c.sampleRate),d=n.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(c.sampleRate*.025))
  const src=c.createBufferSource(),band=c.createBiquadFilter(),k=c.createGain()
  band.type='bandpass';band.frequency.value=700;band.Q.value=.8;k.gain.value=.9*v
  src.buffer=n;src.connect(band);band.connect(k);k.connect(this.out);src.start(t)
 }
 update(c,paused){
  if(!this.ctx)return
  if(c.knock){this.thud(c.knock);c.knock=0}
  let t=this.ctx.currentTime
  this.out.gain.setTargetAtTime(this.enabled&&!paused?.61:0,t,.035)
  this.osc.forEach((v,i)=>v.frequency.setTargetAtTime(Math.max(8,(c.rpm+Math.sin(c.time*35)*8)*[1,c.car.cyl*.5,c.car.cyl,c.car.cyl*1.5,c.car.cyl*2,11,13][i]/60),t,.021))
  this.filter.frequency.setTargetAtTime((c.crank?630:135)+c.car.cyl*25+c.rpm*.103+c.gas*430,t,.05)
  this.motor.gain.setTargetAtTime(c.run?.18+c.gas*.24:c.crank?.31+.08*Math.sin(c.time*60):0,t,.051)
  this.horn.gain.setTargetAtTime(c.horn&&!paused?.11:0,t,.012)
  this.rain.gain.setTargetAtTime(c.weather===2?.095+.001*Math.abs(c.v):0,t,.19)
  let vol=0,pitch=80
  if(c.flow)for(let other of c.flow.cars){
   const dx=other.x-c.x,dz=other.z-c.z,dist=Math.hypot(dx,dz)
   const level=Math.min(.09,.022*other.v/(2+dist))
   if(level>vol){
    const towards=(dx*(c.v*Math.sin(c.a)-other.v*Math.sin(other.a))-dz*(c.v*Math.cos(c.a)-other.v*Math.cos(other.a)))/Math.max(.5,dist)
    pitch=(85+other.v*3)*(1+towards/343);vol=level
   }
  }
  this.passing.gain.setTargetAtTime(vol,t,.11);this.traffic.frequency.setTargetAtTime(pitch,t,.08)
  this.road.gain.setTargetAtTime(Math.min(.27,Math.abs(c.v)*.012),t,.08)
 }
}
