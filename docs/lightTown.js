import {ground} from './terrain.js'
import {loadTown,atlas,leaves,streetScene} from './streetLite.js'
import {axis,lanes,rows,cols,controls,phase,end} from './stadt.js'
import {tex,sign,grain} from './art.js'
const colors=['#dcb897','#d0bfa1','#d89669','#bebbb6']
const shopNames=['APOTHEKE','HOTEL HESSEN','BÄCKEREI','KAFFEEHAUS']
const cars=['#b63c2b','#374952','#efeeed','#546273']
const {sin,cos,abs,hypot}=Math
function facade(color,name){
 return tex(384,384,c=>{
  c.fillStyle=color;c.fillRect(0,0,384,384)
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   let x=18+j*76,y=12+i*74
   c.fillStyle='#eee6d4';c.fillRect(x-4,y-4,51,60)
   c.fillStyle='#506175';c.fillRect(x,y,43,52);c.fillStyle='#344153';c.fillRect(x,y,43,15)
   c.fillStyle='#dfdacc';c.fillRect(x+20,y,3,52);c.fillRect(x,y+15,43,3)
   c.fillStyle='#060b1655';c.fillRect(x-4,y+56,52,5);c.fillRect(x-4,y-4,51,6)
   if(j%2){c.fillStyle='#20262a';c.fillRect(x-5,y+32,56,3);for(let n=0;n<11;n++)c.fillRect(x-5+n*5,y+33,2,23)}
   c.fillStyle='#ffffff2a';c.fillRect(x+3,y+1,8,50);c.fillRect(x+36,y+1,5,50)
  }
  c.fillStyle='#273337';c.fillRect(0,300,384,84);c.fillStyle='#f9edc8';c.font='bold 22px Arial';c.fillText(name,110,325)
  for(let i=0;i<7;i++){c.fillStyle='#747467';c.fillRect(i*55+3,332,48,57)
   c.fillStyle='#f0d496';c.fillRect(i*55+6,335,42,3)
   c.fillStyle='#373e3b';c.fillRect(i*55+3,360,48,24)
   c.fillStyle='#3f3932';c.fillRect(i*55+24,332,3,52)}
  const ao=c.createLinearGradient(0,0,350,0);ao.addColorStop(0,'#1b140d66');ao.addColorStop(1,'#ffeece12')
  c.fillStyle=ao;c.fillRect(0,0,384,384);grain(c,384,384,18)
 }).image
}
let walls,signs,signpost
function guide(){
 return tex(440,176,c=>{
  c.fillStyle='#165196';c.fillRect(0,0,440,176);c.strokeStyle='#ece9db';c.lineWidth=6;c.strokeRect(7,7,426,162)
  c.textAlign='center';c.fillStyle='#fffcf4';c.font='bold 54px Arial';c.fillText('A 5   Frankfurt',220,74)
  c.font='bold 44px Arial';c.fillText('↑   Autobahn',220,138)
 }).image
}
let mirrorBuffer
export function lightTown(x,c,tx,car,params){
 const {w,h,px,pz,fc,ey,hz,ax,az,chase,street}=params
 if(!walls){signpost=guide();walls=colors.map((color,i)=>facade(color,shopNames[i]));signs=['50','70','90','120'].map(n=>sign(n).image)}
 const base=c.real?ground(px,pz):0
 function cv(a,z,y=0,absolute=false){const u=a-px,v=z-pz;return [u*ax+v*az,u*az-v*ax,c.real?(absolute?y:ground(a,z)+y)-base:y]}
 const screen=([u,d,y])=>[w/2+u*fc/d,hz+(ey-y)*fc/d,fc/d]
 function road(col,...pts){
  let p=pts.map(t=>cv(t.x,t.z)),q=[]
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length]
   if(a[1]>.25)q.push(a)
   if((a[1]>.25)!==(b[1]>.25))q.push([a[0]+(b[0]-a[0])*(.25-a[1])/(b[1]-a[1]),.25,a[2]+(b[2]-a[2])*(.25-a[1])/(b[1]-a[1])])
  }
  if(!q.length)return
  x.beginPath();for(let t of q){let [u,v]=screen(t);x.lineTo(u,v)}x.closePath();x.fillStyle=col;x.fill();if(col[0]==='#'&&col.length===7){x.strokeStyle=col;x.lineWidth=.8;x.stroke()}
 }
 function rect(a,b,u,v,col){road(col,{x:a,z:b},{x:u,z:b},{x:u,z:v},{x:a,z:v})}
 const bill=[]
 function sprite(a,z,f){
  const pt=cv(a,z)
  if(pt[1]<.6||pt[1]>280)return
  const [u,v,r]=screen(pt)
  if(u+r*14<0||u-r*14>w)return
  bill.push([pt[1],()=>f(u,v,r)])
 }
 const tree=(a,z,H=8)=>sprite(a,z,(u,v,r)=>{
  if(leaves.width){x.drawImage(leaves,u-H*.485*r,v-H*r,H*.97*r,H*r);return}
  x.drawImage(tx.trunk.image,u-r*.18,v-5*r,.36*r,5*r);x.drawImage(tx.crown.image,u-3.1*r,v-8*r,6.2*r,6*r)})
 const facadeAt=(a,z,i)=>sprite(a,z,(u,v,r)=>atlas.width?x.drawImage(atlas,i%3*418+2,Math.floor(i%9/3)*418+2,414,414,u-9*r,v-16*r,18*r,16*r):x.drawImage(walls[i%4],u-9*r,v-16*r,18*r,16*r))
 function lamp(a,z,dir){
  sprite(a,z,(u,v,r)=>{
   x.fillStyle='#444c54';x.fillRect(u-.07*r,v-r*6.4,r*.14,r*6.4)
   x.fillRect(u-r*.14,v-r*1.1,r*.28,r*1.1)
   x.fillRect(u,v-r*6.42,dir*r*1.42,.09*r)
   x.fillStyle='#282c31';x.fillRect(u+dir*r*1.36,v-r*6.52,r*dir*.85,.2*r)
   x.fillStyle='#ffeed6';x.fillRect(u+dir*r*1.38,v-r*6.34,r*dir*.8,.055*r)
  })
 }
 function guideAt(a,z){
  sprite(a,z,(u,v,r)=>{
   x.fillStyle='#787d7f';x.fillRect(u-r*.05,v-3.52*r,.1*r,3.52*r)
   x.drawImage(signpost,u-1.94*r,v-4.1*r,r*3.88,r*1.55)
  })
 }
 const asphalt=c.weather===2?'#303844':c.weather===1?'#404752':'#444b54',white='#e6e5d7'
 x.fillStyle='#71835a';x.fillRect(0,hz,w,h)
 loadTown()
 if(c.real){
  streetScene(x,c,params,{cv,screen,road,sprite,bill,tree,lamp,asphalt,white,base})
 }else{
 if(pz> -780){
  rect(-210,110,490,-520,'#c7bfad')
  for(let a of cols)rect(a-4.2,104,a+4.2,-514,asphalt)
  for(let a of rows)rect(-204,-a-4.35,484,-a+4.35,asphalt)
  for(const a of cols){
   for(let s=-85;s<510;s+=6){
    if(rows.some(y=>abs(y-s)<11))continue
    rect(a-.08,-s,a+.08,-s-3,white)
    for(const f of [-1,1])if((s+85)%18===0){tree(a+f*7,-s);facadeAt(a+f*21,-s,(s+85)/18)}
   }
  }
  for(const a of rows)for(let t=-194;t<480;t+=6){
   if(cols.some(y=>abs(y-t)<11))continue
   rect(t,-a-.07,t+2.9,-a+.07,white)
   if((t+194)%18===0)for(const f of [-1,1]){tree(t,-a+7*f);facadeAt(t,-a+21*f,(t+194)/18)}
  }
  for(const a of cols){
   for(let z=-510;z<100;z+=3){
    if(abs(pz-z)>148||abs(px-a)>100||rows.some(y=>abs(y+z)<9))continue
    for(let d of [-1,1]){
     rect(a+d*4.05,z,a+d*4.22,z+3.1,'#eedfc4')
     if((z+510)%36===0)lamp(a+d*5.36,z,-d*Math.sign(ax))
    }
    if((z+510)%18===0){
     road('#10131c39',{x:a-6,z},{x:a-6,z:z+2.7},{x:a+2.8,z:z+5.9},{x:a+3.7,z:z+3})
     rect(a-7.5,z-2.5,a-4.6,z+3.5,'#2627246a')
    }
   }
  }
  if(ax>.2)for(const z of [-18,-396,-532,-729])guideAt(6.6,z)
  for(const j of controls)if(j.light){
   for(let f of [-1,1])for(let vert of [true,false]){
    let a=j.x+f*(vert?5.25:-6.85),b=j.z+f*(vert?6.85:5.25)
    if((vert?ax:az)*f<.3)continue
    if(vert)rect(j.x,b+f*.75,j.x+f*4,b+f*1.1,white)
    else rect(a-f*.75,j.z,a-f*1.1,j.z+f*4,white)
    sprite(a,b,(u,v,r)=>{
     x.fillStyle='#24282b';x.fillRect(u-r*.05,v-3.25*r,.1*r,3.25*r);x.fillRect(u-.25*r,v-3.7*r,.5*r,1.3*r)
     const color=phase(j,vert,c.time)
     x.fillStyle={green:'#73ff89',red:'#fe3924',amber:'#ffc125'}[color]
     x.beginPath();x.arc(u,v-({green:2.62,red:3.44,amber:3.04}[color])*r,.17*r,0,6.29);x.fill()
    })
   }
  }
 }
 for(let s=513;s<end-510;s+=5){
  const a=axis(s);if(hypot(a.x-px,a.z-pz)>350)continue
  let l=lanes(s),n=lanes(s+5),u=l.width+l.extra,v=n.width+n.extra
  const strip=(col,d,e,f=d,g=e)=>road(col,axis(s,d),axis(s,e),axis(s+5,g),axis(s+5,f))
  strip(asphalt,-l.width,u,-n.width,v)
  strip(white,u-.36,u-.21,v-.36,v-.21);strip(white,-l.width+.23,-l.width+.36,-n.width+.23,-n.width+.36)
  if(l.u>.2)strip('#b3b1a2',-.72*l.u,.72*l.u)
  if(s%10===3&&l.u>.69){
   strip(white,4.36,4.52);strip(white,-4.36,-4.52)
   if(l.extra>.46)strip(white,7.99,8.25)
  }
  if(s%15===3)for(let f of [-1,1]){let t=axis(s,f*(u+6));tree(t.x,t.z)}
  if(s%150===3){
   let p=axis(s,u+1)
   sprite(p.x,p.z,(a,b,r)=>{x.fillStyle='#555';x.fillRect(a,b-r*2.7,.08*r,r*2.7);x.drawImage(signs[[50,70,90,120].indexOf(l.limit)],a-r*.57,b-r*3,1.14*r,1.14*r)})
  }
 }
 }
 if(street.width){x.save();x.globalAlpha=.22;x.globalCompositeOperation='overlay';x.drawImage(street,0,hz,w,h-hz);x.restore()}
 const haze=x.createLinearGradient(0,hz,0,hz+h*.21);haze.addColorStop(0,'#e5e6f448');haze.addColorStop(1,'#ffffff00')
 x.fillStyle=haze;x.fillRect(0,hz,w,h*.21)
 for(const [j,t] of c.flow.cars.entries())sprite(t.x,t.z,(u,v,r)=>car(u,v,r,cars[j%4],cos(t.a)*ax+sin(t.a)*az<0,t.id??j,t.braking))
 bill.sort((a,b)=>b[0]-a[0]);for(const [,paint] of bill)paint()
 if(c.weather===2&&w>440){
  // The software path mirrors the street view with increasing distortion near the camera.
  mirrorBuffer??=document.createElement('canvas')
  const W=Math.round(w*.4),H=Math.round(h*.4)
  if(mirrorBuffer.width!==W||mirrorBuffer.height!==H){mirrorBuffer.width=W;mirrorBuffer.height=H}
  const q=mirrorBuffer.getContext('2d')
  q.drawImage(x.canvas,0,0,W,H)
  x.save()
  const origin=hz+ey*.034*fc,extent=Math.min(h-origin,origin*.89)
  for(let i=0;i<extent;i+=3){
   const y=origin+i,t=i/extent
   const spread=1.98+t*7.9,d=spread*(sin(i*.367)+cos(i*4.272))
   x.globalAlpha=.11+.145*t+.045*sin(i*.26)
   x.drawImage(mirrorBuffer,0,(origin-i)*.4,W,2,-3+d,y,w+6,3)
  }
  x.restore()
 }
 if(chase)car(w/2,h*.33+fc*.53,fc*.19,c.car.color,false,-1,c.brake>.03)
}
