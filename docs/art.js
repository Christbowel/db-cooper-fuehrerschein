import * as T from './three.js'
let seed=38592
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const pick=a=>a[Math.floor(rand()*a.length)]
export function tex(w,h,paint,repeat=true){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const x=c.getContext('2d');paint(x,w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function grain(x,w,h,p=16){
 const a=x.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){let d=(rand()-.5)*p;for(let j=0;j<3;j++)a.data[i+j]+=d}
 x.putImageData(a,0,0)
}
export function sign(title){
 return tex(256,256,(c,w,h)=>{
 c.fillStyle='#fffef1';c.strokeStyle='#c22017'
 if(title==='P'){c.fillRect(0,0,w,h);c.fillStyle='#124494';c.fillRect(9,9,238,238);c.fillStyle='white'}
 else if(title==='STOP'){
  c.beginPath();for(let j=0;j<8;j++){let a=Math.PI*(.125+j/4);c.lineTo(128+Math.cos(a)*136,128+Math.sin(a)*136)}
  c.closePath();c.fillStyle='#c01c0f';c.fill();c.strokeStyle='white';c.lineWidth=7;c.stroke();c.fillStyle='white'
 }else{c.beginPath();c.arc(128,128,112,0,7);c.fill();c.lineWidth=26;c.stroke();c.fillStyle='#121519'}
 c.font='900 '+(title==='STOP'?76:title==='P'?200:136)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(title,128,136,208)
 },false)
}
export function textures(){
 const paving=tex(512,512,(c,w,h)=>{
  c.fillStyle='#6f6b66';c.fillRect(0,0,w,h)
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   const l=60+rand()*9,x=j*32,y=i*32
   c.fillStyle='hsl(30 6% '+l+'%)';c.fillRect(x+1,y+1,30,30)
   c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x+1,y+1,30,2);c.fillRect(x+1,y+1,2,30)
   c.fillStyle='rgba(0,0,0,.1)';c.fillRect(x+1,y+29,30,2);c.fillRect(x+29,y+1,2,30)
   if(rand()<.06){c.fillStyle='rgba(40,34,28,'+(.08+rand()*.12)+')';c.beginPath();c.arc(x+8+rand()*16,y+8+rand()*16,3+rand()*7,0,7);c.fill()}
  }
  grain(c,w,h,22)
 })
 const wall=tex(256,256,(c,w,h)=>{
  c.fillStyle='#f8f6f1';c.fillRect(0,0,w,h)
  for(let i=0;i<36;i++){c.fillStyle='rgba(103,71,48,.045)';c.fillRect(rand()*256,0,rand()*3,rand()*226)}
  grain(c,w,h,17)
 })
 const windowTex=tex(256,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,24,h);g.addColorStop(0,'#1b2431');g.addColorStop(.4,'#627e92');g.addColorStop(.67,'#b8c2bb');g.addColorStop(.69,'#544e4a');g.addColorStop(1,'#213042')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<4;j++){c.fillStyle='rgba(6,19,27,.56)';c.fillRect(j*72,310+rand()*50,68,155)}
  for(let j=0;j<23;j++){c.fillStyle='rgba(242,223,187,'+rand()*.45+')';c.fillRect(j%2?rand()*56:197+rand()*59,1,7,500)}
  c.strokeStyle='#ebe3d0';c.lineWidth=17;c.strokeRect(4,4,248,504);c.fillStyle='#f3e7d5';c.fillRect(122,0,11,h)
  for(let i=1;i<5;i++)c.fillRect(0,i*103,256,5)
  let a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'#100d0ae7');a.addColorStop(.2,'#19182630');a.addColorStop(1,'#100d0a6a');c.fillStyle=a;c.fillRect(0,0,w,h)
  grain(c,w,h,12)
 })
 const rail=tex(256,128,c=>{
  c.fillStyle='#282933';c.fillRect(0,1,256,7);c.fillRect(0,110,256,6)
  for(let i=0;i<8;i++){c.fillRect(i*32+4,0,3,121);c.fillRect(i*32,19,11,8)}
  c.strokeStyle='#343342';c.lineWidth=3
  for(let j=0;j<4;j++){c.beginPath();c.ellipse(32+64*j,64,23,35,0,0,7);c.stroke()}
 })
 const shutter=tex(64,256,c=>{
  c.fillStyle='#acb4b1';c.fillRect(0,0,64,256)
  for(let i=0;i<40;i++){c.fillStyle='#565e5e';c.fillRect(7,i*6+5,50,2);c.fillStyle='#edf2e8';c.fillRect(7,i*6+7,50,2)}
  c.strokeStyle='#696b68';c.lineWidth=4;c.strokeRect(1,2,63,254)
 })
 const trunk=tex(256,512,c=>{
  c.fillStyle='#57432e';c.fillRect(0,0,256,512)
  for(let j=0;j<32;j++)for(let i=0;i<9;i++){
   let x=i*32-16*(j%2),y=16*j
   c.fillStyle='hsl(30 20% '+(29+rand()*35)+'%)';c.beginPath();c.moveTo(x,y);c.lineTo(x+13,y+20);c.lineTo(x+32,y);c.fill()
  }grain(c,256,512,37)
 })
 const frond=tex(512,128,(c,w,h)=>{
  for(let i=0;i<150;i++){
   let a=rand(),u=a*410,y=64+3*Math.sin(u/90),r=(.36+Math.sin(Math.PI*a)*.64)*(.69+rand()*.42),dir=i%2?1:-1
   c.fillStyle='hsl('+(64+rand()*24)+' 47% '+(21+rand()*36)+'%)'
   c.beginPath();c.moveTo(u,y);c.quadraticCurveTo(u+35,y+r*dir*43,u+108*r+20,y+dir*r*62);c.quadraticCurveTo(u+35,y+r*dir*33,u+12,y);c.fill()
  }
  c.strokeStyle='#b9b366';c.lineWidth=3;c.beginPath();c.moveTo(0,64);c.lineTo(479,64);c.stroke()
 },false)
 const crown=tex(512,512,c=>{
  for(let i=0;i<490;i++){
   const a=rand()*6.29,r=rand()**.55*201,x=256+Math.cos(a)*r,y=256+Math.sin(a)*r
   const l=20+rand()*27-(y-256)/12
   for(let j=0;j<60;j++){
    const u=rand()*6.29,v=rand()*43
    c.fillStyle='hsl('+(65+rand()*27)+' 41% '+(l-13+rand()*23)+'%)'
    c.beginPath();c.ellipse(x+Math.cos(u)*v,y+Math.sin(u)*v,2+rand()*5,3+rand()*6,rand()*3,0,7);c.fill()
   }
  }
 },false)
 const flowers=tex(256,128,c=>{
  for(let j=0;j<1800;j++){let x=rand()*256,y=rand()*99+10
   c.fillStyle=pick(['#3f581d','#56671f','#91a641','#344713','#a91b52','#e73b81','#f78abb']);c.beginPath();c.arc(x,y,rand()*7+2,0,6.3);c.fill()}
 })
 const ads=['LE RIVAGE','BOULANGERIE','CAFÉ DES PINS','MAISON  BLEUE','GELATO','HÔTEL  AZUR','LA MARINE'].map((label,i)=>tex(512,84,c=>{
  c.fillStyle=pick(['#193f41','#343332','#733e30','#1f3a5b']);c.fillRect(0,0,512,84)
  c.fillStyle='#fff4c9';c.font='bold 46px Georgia';c.textAlign='center';c.fillText(label,256,58,464)
 }))
 return {paving,wall,windowTex,rail,shutter,trunk,frond,crown,flowers,ads}
}
