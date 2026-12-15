import {paintSunset,bearing} from './cinema.js'
import {gradient} from './terrain.js'
import {skies} from './weather.js'
import {npcImages,rears,loadTown} from './streetLite.js'
import {lightTown} from './lightTown.js'
import {road,mod,height,clamp,parked,stops,inBay,TOTAL} from './sim.js'
import {textures,tex,sign} from './art.js'
// Software projection for browsers without accelerated 3D.
export function fallback(screen,mirror){
 loadTown()
 let ctx=screen.getContext('2d')
 if(!ctx){let next=document.createElement('canvas');next.id='road';screen.replaceWith(next);ctx=next.getContext('2d');screen=next}
 const daylight=new Image,street=new Image,mc=mirror.getContext('2d'),panos=[daylight]
 daylight.src='./azur.jpg';street.src='./bitume.jpg'
 const tx=textures(),signs={'30':sign('30').image,'P':sign('P').image,STOP:sign('STOP').image}
 const {floor,cos,sin,PI}=Math
 mirror.width=460;mirror.height=116
 let traffic=Array.from({length:7},(_,i)=>132+164*i)
 const palm=tex(448,768,c=>{
  c.drawImage(tx.trunk.image,210,171,29,597)
  for(let i=0;i<32;i++){
   c.save();c.translate(224,166);c.scale(i%2?-1:1,1);c.rotate(-1.3+(i%17)/16*2.7);c.drawImage(tx.frond.image,0,-28,154+49*sin(i*217),62);c.restore()
  }
 }).image
 function simulate(c,dt){
  if(c.i===5)traffic=traffic.map(s=>{
   let f=mod(s-c.s,TOTAL)
   if(Math.min(f,TOTAL-f)<4&&Math.abs(c.d+1.9)<1.76)c.error='Contact avec un véhicule. Reste à droite.'
   return mod(s-7*dt,TOTAL)
  })
 }
 function draw(x,c,mode,look){
  const w=x.canvas.width,h=x.canvas.height,back=mode>=3,chase=mode===1
  const forward=(back?-1:1),angle=c.a+(back?PI:0)-look
  const fc=mode===4?w*.47:Math.max(w*.48,h*.63),ey=chase?2.8:1.28+(c.car.high-1.42)*.74
  const slide=chase?-6:back?-1.78:0,px=c.x+sin(c.a)*slide,pz=c.z-cos(c.a)*slide,py=height(pz)+ey
  const hz=(mode===4?h*.34:mode===0?h*.39:h*(back?.25:.31))+(c.real?fc*gradient(px,pz,angle,4):0),ax=cos(angle),az=sin(angle)
  let kind=c.weather||0
  if(!panos[kind]){let img=panos[kind]=new Image;img.src='./'+skies[kind]}
  const sky=panos[kind].width?panos[kind]:daylight
  let skyH=Math.max(w*.82,h*.87)
  x.fillStyle='#8cc6f4';x.fillRect(0,0,w,h)
  if(sky.width&&kind===1)paintSunset(x,sky,angle,bearing(c),fc,hz,w)
  else if(sky.width){let off=mod((kind===1?1.193*skyH-w*.495:.54*skyH)+angle*skyH/PI,skyH*2)
   for(let i=0;i<2;i++)x.drawImage(sky,-off+i*skyH*2,hz-skyH/2,skyH*2,skyH)}
  if(c.real)return lightTown(x,c,tx,car,{w,h,px,pz,fc,ey,hz,ax,az,chase,street})
  x.fillStyle='#5dabad';x.fillRect(0,hz,w,h)
  for(let j=0;j<3;j++){
   x.beginPath();x.moveTo(0,hz)
   for(let i=0;i<=w+10;i+=8){
    let u=i/w+angle/3+j*3
    x.lineTo(i,hz-h*(.09-j*.028)*(.78+sin(u*14)*.39+cos(u*29)*.22+sin(u*130)*.045))
   }
   x.lineTo(w,hz);x.fillStyle=['#a3afbf','#81969f','#667f79'][j];x.fill()
  }
  if(c.i===6)return lightTown(x,c,tx,car,{w,h,px,pz,fc,ey,hz,ax,az,chase,street})
  function project(s,d,alt=0){
   const {x,z}=road(s,d),dx=x-px,dz=z-pz,t=dx*az-dz*ax
   if(t<.35)return null
   const scale=fc/t
   return [w/2+(dx*ax+dz*az)*scale,hz-(height(z)+alt-py)*scale,scale]
  }
  function fill(color,...p){
   if(p.includes(null))return
   x.fillStyle=color;x.beginPath();for(let [u,v] of p)x.lineTo(u,v);x.closePath();x.fill()
  }
  const span=mode===4?68:128
  let start=floor(c.s)
  function strip(s,d,b,col,e=1,y=0){
   fill(col,project(s,d,y),project(s,b,y),project(s+e,b,y),project(s+e,d,y))
  }
  for(let i=span;i>=-10;i--){strip(start+forward*i,-8.6,18,'#d7c7ae',1.04,.02)}
  for(let i=span;i>=-10;i--){
   let s=start+forward*i,d=inBay(mod(s,TOTAL))?6.6:4.15
   strip(s,-4.14,d,'#454b54',1.13)
   strip(s,-3.78,-3.68,'#f8f2de',1.01)
   if(d<5||s%3===0)strip(s,3.7,3.81,'#f8f2de')
   if(mod(s,6)<3)strip(s,-.067,.067,'#fff6e3')
   if(stops.some(n=>mod(s,TOTAL)===n))strip(s,0,4,'#fbf8e6',.4)
   if(c.i===4&&s>=146&&s<=151)strip(s,4.2,6.3,'#40b394')
   if(s===95||s===310||s===805)for(let k=0;k<9;k++)strip(s,-3.66+k*.86,-3.21+k*.86,'#fcf8ed',2.8)
   if(mod(s,14)===0)fill('#14172a4d',project(s,-5),project(s+2,-5),project(s+4,2),project(s+3,2))
  }
  if(street.width){x.save();x.globalAlpha=.055;x.globalCompositeOperation='overlay';x.drawImage(street,0,hz,w,h);x.restore()}
  function sprite(img,s,d,width,H,y=0){
   const a=project(s,d,y);if(!a)return
   const [u,v,b]=a;if(u+width*b<0||u-width*b>w)return
   x.drawImage(img,u-b*width/2,v-b*H,width*b,H*b)
  }
  function car(u,v,r,col,front=false,idx=0,braking=false){
   const own=idx===-1,id=own?c.car.id:idx%4,img=own?rears:npcImages
   if(img.width){
    if(c.weather===2&&!own){
     x.save();x.fillStyle=front?'#fffade6f':'#eb321c55'
     for(let f of [-1,1]){x.beginPath();x.ellipse(u+f*.68*r,v+.63*r,r*.127,r*.69,0,0,PI*2);x.fill()}
     x.restore()
    }
    const W=r*(own?c.car.width*1.155:2.08),H=r*(own?c.car.high*1.14:[1.46,1.43,1.45,1.62][id])
    const q=img.width/3,y=img.height/4
    x.fillStyle='#0a0a11ad';x.beginPath();x.ellipse(u,v-r*.06,W*.55,r*.15,0,0,PI*2);x.fill()
    x.drawImage(img,own?(id%3)*q+2:front?693:133,own?floor(id/3)*y+2:id*y+2,own?q-4:front?436:418,y-4,u-W/2,v-H,W,H)
    if(front&&c.weather){
     x.save();x.globalCompositeOperation='screen'
     for(let f of [-1,1]){
      const a=u+f*W*.335,b=v-H*.447
      const light=x.createRadialGradient(a,b,0,a,b,W*.21)
      light.addColorStop(0,'#fffaeaff');light.addColorStop(.24,'#fdeecf9e');light.addColorStop(1,'#fffae000')
      x.fillStyle=light;x.fillRect(a-W*.21,b-W*.21,W*.42,W*.42)
     }
     x.restore()
    }
    if(!front&&braking){
     x.save();x.fillStyle='#ff321f';x.shadowColor='#ff1d00';x.shadowBlur=8
     for(let f of [-1,1])x.fillRect(u+W*.34*f-W*.066,v-H*.54,W*.132,H*.036)
     x.restore()
    }
    return
   }
   x.fillStyle='#171822';x.fillRect(u-r*.9,v-.65*r,1.8*r,.66*r)
   x.fillStyle=col;x.beginPath();x.roundRect(u-r*.88,v-r*1.41,1.76*r,1.22*r,r*.18);x.fill()
   x.fillStyle='#2f3c4b';x.fillRect(u-r*.72,v-1.3*r,1.44*r,.53*r)
   x.fillStyle='#ebe3ce';x.fillRect(u-r*.23,v-.56*r,.46*r,.16*r)
   x.fillStyle=front?'#fffbd9':'#d82d2a';for(let d of [-1,1])x.fillRect(u+d*r*.62-r*.19,v-.67*r,r*.38,.12*r)
  }
  for(let i=span;i>=-9;i--){
   let s=start+forward*i,t=mod(s,TOTAL)
   x.globalAlpha=clamp(1-Math.max(0,i-24)*.005)
   if(s%4===0){
    const H=12+floor(3*sin(floor(s/16)))
    const end=s+4
    fill(['#ffd9a3','#e9a47d','#ecd7b6'][mod(floor(s/16),3)],project(s,10),project(end,10),project(end,10,H),project(s,10,H))
    for(let k=3.9;k<H-2;k+=3){
     fill('#384e5d',project(s+1,9.97,k),project(s+2.6,9.97,k),project(s+2.6,9.97,k+2),project(s+1,9.97,k+2))
     fill('#eadecb',project(s+.5,9.5,k-.17),project(s+3.1,9.5,k-.17),project(s+3.1,9.5,k),project(s+.5,9.5,k))
    }
    fill('#b45642',project(s,10,H),project(end,10,H),project(end,11,H+.65),project(s,11,H+.65))
    fill('#416856',project(s,8.5,2.7),project(end,8.5,2.7),project(end,10,3.6),project(s,10,3.6))
    for(let y of [.5,1])fill('#363d41',project(s,-7.95,y),project(end,-7.95,y),project(end,-7.95,y+.05),project(s,-7.95,y+.05))
    fill('#34373b',project(s,-7.97),project(s,-7.86),project(s,-7.86,1),project(s,-7.97,1))
   }
   if(s%14===0)sprite(palm,s,-6,5.6,9.6)
   if(s%13===0){sprite(tx.trunk.image,s,7,.37,4);sprite(tx.crown.image,s,7,5.4,5.4,2.3)}
   if([72,372,855,120,739,...stops].includes(s)){
    const d=inBay(s)?7:4.6
    fill('#444b51',project(s,d),project(s,d+.069),project(s,d+.069,2.14),project(s,d,2.14))
    sprite(signs[stops.includes(s)?'STOP':inBay(s)?'P':'30'],s,d,.8,.8,1.72)
   }
   for(let [q,d] of parked)if(Math.floor(t)===q){const a=project(q,d);if(a)car(...a,'#9b3930',false,q%4)}
   if(c.i===5)for(let q of traffic)if(Math.floor(q)===Math.floor(t)){const a=project(q,-1.9);if(a)car(...a,'#bdc9ce',true,traffic.indexOf(q))}
  }
  x.globalAlpha=1
  if(chase)car(w/2,h*.33+fc*.53,fc*.19,c.car.color,false,-1,c.brake>.03)
 }
 let calls=0
 function render(c,m,t,look=0){
  if(screen.width!==innerWidth||screen.height!==innerHeight){screen.width=innerWidth;screen.height=innerHeight}
  draw(ctx,c,m,look)
  if(c.weather){
   const w=screen.width,h=screen.height
   ctx.save()
   const mood=ctx.createLinearGradient(0,0,0,h)
   if(c.weather===3){
    mood.addColorStop(0,'#0c204b44');mood.addColorStop(1,'#0d1d39a1')
   }else if(c.weather===1){
    mood.addColorStop(0,'#c7a6ab24');mood.addColorStop(.37,'#ffb84e40');mood.addColorStop(.62,'#563c4921');mood.addColorStop(1,'#30365d21')
    ctx.globalCompositeOperation='soft-light';ctx.fillStyle='#ff902f';ctx.globalAlpha=.06;ctx.fillRect(0,0,w,h)
    ctx.globalAlpha=1
   }else{
    mood.addColorStop(0,'#24355635');mood.addColorStop(.4,'#adb8c220');mood.addColorStop(1,'#0916257c')
    ctx.globalCompositeOperation='saturation';ctx.globalAlpha=.42;ctx.fillStyle='#777';ctx.fillRect(0,0,w,h);ctx.globalAlpha=1
   }
   ctx.globalCompositeOperation='source-over';ctx.fillStyle=mood;ctx.fillRect(0,0,w,h);ctx.restore()
  }
  if(m===0&&calls++%5===0)draw(mc,c,4,0)
 }
 return {simulate,render}
}
