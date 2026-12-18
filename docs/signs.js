import {town} from './darmstadt-data.js'
import {nearest,lamps} from './geo.js'
const {hypot,atan2,sin,cos,PI,min,max,abs,floor}=Math
const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1)
export const kinds=['yield','stop','priority','zone','zoneEnd','oneRight','oneLeft','noEntry','40','60','70','50','20','back-tri','back-round','back-oct','back-diamond','back-rect']
const shape={yield:'back-tri',stop:'back-oct',priority:'back-diamond',zone:'back-rect',zoneEnd:'back-rect',oneRight:'back-rect',oneLeft:'back-rect'}
export const backOf=k=>shape[k]||'back-round'
export const names=[...new Set(town.roads.map(r=>r[0]))]
const nodes=new Map
function node(p){const k=key(p);let n=nodes.get(k);if(!n){n={x:p[0],z:p[1],arms:[]};nodes.set(k,n)}return n}
for(const [name,lanes,one,limit,fast,coords,measured] of town.roads){
 const w=measured||max(one?2.45:3.34,lanes*(fast?1.86:1.55)+.51)
 const info={name,lanes,one:!!one,limit,fast:!!fast,w}
 for(let j=0;j<coords.length;j++){
  const n=node(coords[j])
  if(j>0)n.arms.push({...info,path:coords.slice(0,j+1).reverse(),into:true,out:!one})
  if(j<coords.length-1)n.arms.push({...info,path:coords.slice(j),into:!one,out:true})
 }
}
function rank(a){return a.fast?5:a.limit>=50?3+(a.lanes>1):a.limit>=30?1:0}
function along(path,s){
 for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[u,v]=path[j],l=hypot(u-x,v-z)
  if(l<1e-3)continue
  if(s<=l||j===path.length-1){const t=min(s,l)/l;return {x:x+(u-x)*t,z:z+(v-z)*t,ux:(u-x)/l,uz:(v-z)/l,end:s>l}}
  s-=l
 }
 return null
}
export const posts=[]
const taken=new Map
function crowded(x,z,id,gap){
 const k=floor(x/40)*10000+floor(z/40)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of taken.get(k+i*10000+j)||[])if(p.id===id&&hypot(p.x-x,p.z-z)<gap)return true
 return false
}
function keep(x,z,id){const k=floor(x/40)*10000+floor(z/40);if(!taken.has(k))taken.set(k,[]);taken.get(k).push({x,z,id})}
// Drivers keep right: a sign for traffic heading along a sits at its right kerb.
function place(arm,s,heading,list,gap=45,id=list.join()){
 for(const extra of [0,3,6]){
  const p=along(arm.path,s+extra)
  if(!p||p.end)return
  const dir=heading==='out'?1:-1,dx=p.ux*dir,dz=p.uz*dir,a=atan2(dx,-dz)
  for(const side of [1.05,1.7]){
   const x=p.x-dz*(arm.w+side),z=p.z+dx*(arm.w+side)
   if(nearest(x,z).inside)continue
   if(crowded(x,z,id,gap))return
   keep(x,z,id)
   posts.push({x,z,a,list})
   return
  }
 }
}
export const plates=[]
const signal=[...lamps]
const lit=(x,z)=>signal.some(t=>hypot(t.x-x,t.z-z)<34)
for(const n of nodes.values()){
 const ends=new Set(n.arms.map(a=>key(a.path[1])))
 if(ends.size<2)continue
 const junction=ends.size>2,top=max(...n.arms.map(rank)),near=lit(n.x,n.z)
 const wide=max(...n.arms.map(a=>a.w))
 for(const arm of n.arms){
  if(arm.fast)continue
  const others=n.arms.filter(b=>b.name!==arm.name||key(b.path[1])!==key(arm.path[1]))
  const fastest=max(0,...others.filter(b=>b.into).map(b=>b.limit))
  if(arm.into&&junction&&!near){
   const r=rank(arm)
   if(r<top&&top>=3)place(arm,wide+3,'in',[(abs(n.x*7+n.z*3)|0)%9===0?'stop':'yield'],8)
   else if(r>=3&&r===top&&n.arms.some(b=>rank(b)<r))place(arm,wide+7,'in',['priority'],70)
  }
  if(arm.out){
   if(arm.limit===30&&fastest>=50)place(arm,wide+4,'out',['zone'],60)
   else if(arm.limit===20&&fastest>20)place(arm,wide+4,'out',['20'],60)
   else if([40,60,70].includes(arm.limit)&&fastest!==arm.limit&&fastest)place(arm,wide+6,'out',[String(arm.limit)],90)
   else if(arm.limit===50&&fastest>50)place(arm,wide+6,'out',['50'],90)
  }
  if(arm.into&&arm.limit===30&&n.arms.some(b=>b.out&&b.limit>=50&&b.name!==arm.name))place(arm,wide+11,'in',['zoneEnd'],60)
  if(!arm.out&&arm.into&&junction)place(arm,wide+2,'out',['noEntry'],25)
  if(arm.one&&arm.out&&arm.limit<=30&&junction){
   const p=along(arm.path,wide+3)
   if(p&&!p.end){
    const a=atan2(p.ux,-p.uz),x=p.x+sin(a+PI/2)*(arm.w+.9),z=p.z-cos(a+PI/2)*(arm.w+.9)
    if(!nearest(x,z).inside&&!crowded(x,z,'one',20)){keep(x,z,'one');posts.push({x,z,a,list:['one'],flat:true})}
   }
  }
 }
 if(!junction)continue
 for(const arm of n.arms){
  if(arm.fast||arm.limit>70)continue
  const p=along(arm.path,wide+1.6)
  if(!p||p.end)continue
  const a=atan2(p.ux,-p.uz)
  for(const side of [-1,1]){
   const x=p.x+cos(a)*side*(arm.w+1.25),z=p.z+sin(a)*side*(arm.w+1.25)
   if(nearest(x,z).inside||crowded(x,z,'name:'+arm.name,60))continue
   keep(x,z,'name:'+arm.name)
   plates.push({x,z,a,name:arm.name})
   break
  }
 }
}
let atlas
export function signAtlas(T){
 if(atlas)return atlas
 const c=document.createElement('canvas');c.width=2048;c.height=2048
 const g=c.getContext('2d')
 const cell=(i,draw)=>{g.save();g.translate((i%8)*256,floor(i/8)*256);draw();g.restore()}
 const poly=(pts,fill,stroke,lw)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.lineJoin='round';g.stroke()}}
 const round=(r,fill)=>{g.beginPath();g.arc(128,128,r,0,2*PI);g.fillStyle=fill;g.fill()}
 const text=(s,y,size,color,width=200,weight='bold')=>{g.fillStyle=color;g.font=weight+' '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s,128,y,width)}
 const tri=[[128,236],[14,40],[242,40]]
 const draws={
  yield:()=>{poly(tri,'#fff','#c4161c',0);poly([[128,238],[8,36],[248,36]],'#c4161c');poly([[128,196],[46,56],[210,56]],'#fff')},
  stop:()=>{const o=[...Array(8)].map((_,j)=>[128+122*cos(PI*(.125+j/4)),128+122*sin(PI*(.125+j/4))]);poly(o,'#c4161c','#fff',9);text('STOP',132,70,'#fff',200,'900')},
  priority:()=>{poly([[128,6],[250,128],[128,250],[6,128]],'#fff','#2a2a2a',3);poly([[128,40],[216,128],[128,216],[40,128]],'#f6c21a','#1a1a1a',4)},
  zone:()=>{g.fillStyle='#fff';g.fillRect(16,30,224,196);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(18,32,220,192);g.beginPath();g.arc(128,108,62,0,2*PI);g.fillStyle='#fff';g.fill();g.lineWidth=16;g.strokeStyle='#c4161c';g.stroke();text('30',112,64,'#111');text('ZONE',196,46,'#111',200,'900')},
  zoneEnd:()=>{g.fillStyle='#fff';g.fillRect(16,30,224,196);g.strokeStyle='#222';g.lineWidth=5;g.strokeRect(18,32,220,192);g.beginPath();g.arc(128,108,62,0,2*PI);g.lineWidth=10;g.strokeStyle='#777';g.stroke();text('30',112,64,'#777');text('ZONE',196,46,'#777',200,'900');g.strokeStyle='#222';g.lineWidth=7;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(40+k*14,220+k*14-40);g.lineTo(220+k*14,40+k*14-40+60);g.stroke()}},
  oneRight:()=>{g.fillStyle='#fff';g.fillRect(0,78,256,100);g.fillStyle='#0b4ea2';g.fillRect(6,84,244,88);poly([[30,116],[160,116],[160,96],[230,128],[160,160],[160,140],[30,140]],'#fff')},
  oneLeft:()=>{g.fillStyle='#fff';g.fillRect(0,78,256,100);g.fillStyle='#0b4ea2';g.fillRect(6,84,244,88);poly([[226,116],[96,116],[96,96],[26,128],[96,160],[96,140],[226,140]],'#fff')},
  noEntry:()=>{round(120,'#fff');round(112,'#c4161c');g.fillStyle='#fff';g.fillRect(40,108,176,40)},
  'back-tri':()=>poly([[128,238],[8,36],[248,36]],'#8c9196'),
  'back-round':()=>round(120,'#8c9196'),
  'back-oct':()=>poly([...Array(8)].map((_,j)=>[128+124*cos(PI*(.125+j/4)),128+124*sin(PI*(.125+j/4))]),'#8c9196'),
  'back-diamond':()=>poly([[128,6],[250,128],[128,250],[6,128]],'#8c9196'),
  'back-rect':()=>{g.fillStyle='#8c9196';g.fillRect(16,30,224,196)}
 }
 kinds.forEach((k,i)=>cell(i,draws[k]||(()=>{round(120,'#fff');round(118,'#c4161c');round(96,'#fff');text(k,136,112,'#111')})))
 names.forEach((name,i)=>{
  const x=(i%8)*256,y=768+floor(i/8)*40
  g.fillStyle='#fff';g.fillRect(x+2,y+2,252,36);g.strokeStyle='#111';g.lineWidth=3;g.strokeRect(x+5,y+5,246,30)
  g.fillStyle='#111';g.font='bold 25px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(name,x+128,y+21,232)
 })
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const m=new T.MeshLambertMaterial({map:t,alphaTest:.5,vertexColors:true})
 const uv=i=>{const u=(i%8)/8,v=1-(floor(i/8)+1)/8;return [u+.001,v+.001,u+.124,v+.124]}
 const plateUv=i=>{const u=(i%8)/8,v=1-(768+floor(i/8)*40+40)/2048;return [u+.001,v+.001,u+.124,v+40/2048-.001]}
 atlas={material:m,cell:k=>uv(kinds.indexOf(k)),plate:n=>plateUv(names.indexOf(n))}
 return atlas
}
