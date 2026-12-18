// The glass and rain layers are shared by the 3D and lightweight renderers.
const {cos,sin,abs,PI,max,min,hypot}=Math
export const skies=['azur.jpg','ambre.png','pluie.jpg','blau.jpg']
export const moods=['Jour','Heure dorée','Pluie','Heure bleue']
export function atmosphere(canvas){
 const g=canvas.getContext('2d')
 let w,h,kind=-1,lastTick=-100,past=0,drops=[],smears,period=2.85,dry=false
 function line(x1,y1,x2,y2,tone,r){
  g.beginPath();g.strokeStyle=tone;g.lineWidth=r;g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()
 }
 function sweep(t,draw){
  const u=t%period,stroke=min(1.82,period*.64)
  if(u>stroke)return
  const p=.5-.5*cos(2*PI*u/stroke),s=h*.64
  for(let j=0;j<2;j++){
   const x=w*(j?.94:.58),y=s+h*.087,angle=PI+.105+1.24*p
   const radius=min(.48*w,.645*h)*(j?.92:1)
   const dx=cos(angle),dy=sin(angle)
   const a=x+dx*radius*.54,b=y+dy*radius*.54
   const bladeAngle=angle-.061-.13*p,tx=cos(bladeAngle)*radius*.43,ty=sin(bladeAngle)*radius*.43
   if(draw){
    g.lineCap='round'
    line(x,y,a,b,'#10151b',max(w*.005,3))
    line(x,y-1,a,b-1,'#4e5864',max(w*.0015,1))
    line(a-tx,b-ty,a+tx,b+ty,'#05080c',max(w*.006,4))
    line(a-tx,b-ty-1,a+tx,b+ty-1,'#36404c',max(w*.002,1))
    line(a-tx*.28,b-ty*.28,a+tx*.28,b+ty*.28,'#171c23',max(w*.009,5))
   }else{
    for(let d of drops){
     const dist=hypot(d.x-x,d.y-y)
     if(dist>radius||dist<radius*.09)continue
     const cross=abs((d.x-a)*sin(bladeAngle)-(d.y-b)*cos(bladeAngle))
     if(cross<radius*.094&&abs(d.x-a)<abs(tx)+radius*.12)d.cleared=t
    }
   }
  }
 }
 function cacheDrops(){
  const b=document.createElement('canvas');b.width=40;b.height=48
  const ctx=b.getContext('2d')
  const z=ctx.createRadialGradient(18,30,1,20,20,19)
  z.addColorStop(0,'#e1eeff21');z.addColorStop(.59,'#85a4c218');z.addColorStop(.86,'#131d31ab');z.addColorStop(1,'#111a2445')
  ctx.beginPath();ctx.ellipse(20,22,17,20,0,0,PI*2);ctx.fillStyle=z;ctx.fill()
  ctx.strokeStyle='#ffffffbe';ctx.lineWidth=3;ctx.beginPath();ctx.arc(20,23,14,.7,1.98);ctx.stroke()
  ctx.fillStyle='#fffd';ctx.beginPath();ctx.ellipse(14,11,5,2,-.55,0,PI*2);ctx.fill()
  return b
 }
 function seed(d,anywhere=true){
  d.x=Math.random()*w;d.y=Math.random()*h*(anywhere?.67:.022)
  d.size=(.7+Math.random()**3*3.4)*min(1.7,max(.8,w/1200))
  d.pace=1+Math.random()**5*17;d.cleared=-6
 }
 function resize(c){
  w=canvas.width=innerWidth;h=canvas.height=innerHeight;kind=c.weather||0
  if(kind===2){smears=cacheDrops();drops=Array.from({length:Math.min(880,w*.57)},()=>{let d={};seed(d);return d})}
 }
 return function paint(c,mode,look,sun){
  let t=c.time
  if(w!==innerWidth||h!==innerHeight||kind!==(c.weather||0)||t<past){resize(c);lastTick=-1}
  period=c.wiper===1?1.45:2.85
  if(!kind||kind===3){
   if(c.wiper===1&&mode===0){if(t-lastTick<.025)return;lastTick=t;g.clearRect(0,0,w,h);sweep(t,true);dry=true}
   else if(dry){g.clearRect(0,0,w,h);dry=false}
   return
  }
  if(t>lastTick&&t-lastTick<.025)return
  lastTick=t
  const dt=min(.08,max(0,t-past));past=t
  g.clearRect(0,0,w,h)
  if(kind===1){
   const a=c.a-look+(mode===3?PI:0)+.135,frac=sun?sun.power:cos(a)
   if(sun?!sun.visible:frac<.4)return
   const ux=sun?sun.x*w:w*.5-sin(a)*max(w*.53,h*.76),uy=sun?sun.y*h:h*(mode===0?.296:mode===1?.193:.215)
   const R=max(w,h)*.47
   const glow=g.createRadialGradient(ux,uy,0,ux,uy,R)
   glow.addColorStop(0,'#fff6be73');glow.addColorStop(.105,'#ffb45730');glow.addColorStop(.43,'#ff963324');glow.addColorStop(1,'#ffb04900')
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=.42*frac**2;g.fillStyle=glow;g.fillRect(0,0,w,h)
   for(let j=0;j<4;j++){
    const f=[1.36,1.51,1.58,2.4][j]
    g.beginPath();g.fillStyle=['#7bdfed10','#f3ad7a19','#ffdbb51c','#fff4cc0c'][j]
    g.arc(ux+(w*.5-ux)*f,uy+(h*.47-uy)*f,R*[.037,.018,.009,.096][j],0,PI*2);g.fill()
   }
   g.restore();return
  }
  g.save()
  const speed=abs(c.v)
  g.beginPath();g.lineWidth=1;g.strokeStyle='#e9f4ff5c'
  for(let i=0;i<min(320,w*.20);i++){
   const b=(i*127.31+t*(479+i%37*6))%h
   const a=(i*64.7654+sin(i*879)*84+t*54+w)%w
   const drift=(a-w*.5)*.00072*speed
   g.moveTo(a,b);g.lineTo(a+drift+1.3,b+6+i%8+speed*.19)
  }
  g.stroke()
  if(mode===0){
   if(c.wiper!==2)sweep(t,false)
   for(let d of drops){
    if(d.cleared>0&&t-d.cleared<.49)continue
    if(d.cleared>0){seed(d);continue}
    d.y+=d.pace*dt;d.x+=sin(d.y*3)*dt+d.pace*dt*.04
    if(d.y>h*.68)seed(d,false)
    const s=d.size
    g.drawImage(smears,d.x-s,d.y-s,s*2,s*2.35)
   }
   if(c.wiper!==2)sweep(t,true)
  }
  g.restore()
 }
}
