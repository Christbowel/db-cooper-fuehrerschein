import {ground} from './terrain.js'
import {paintCrosswalk} from './land.js'
import {nearby,geometry,roofColor,sales} from './blocks.js'
import {monuments} from './monuments.js'
import {streetTrees,avenues,motorwayTrees,props,objects,windows,locals,people} from './district.js'
import {town,crossings,gardens} from './darmstadt-data.js'
import {streets,lamps,lightColor,sample} from './geo.js'
import {turnSigns,} from './actual.js'
import {board} from './city3.js'
const {cos,sin,abs,hypot,max,min,ceil,floor}=Math
const dirs=turnSigns.map(([s,t])=>{
 const p=sample(0,s)
 return {x:p.x+cos(p.a)*(p.r.w+1.65),z:p.z+sin(p.a)*(p.r.w+1.65),title:t,a:p.a}
})
function image(name){
 const img=new Image;img.src='./'+name+'.webp';return img
}
export let atlas,npcImages,leaves,rears,shops,urban,peopleImg,historic
export function loadTown(){
 if(!atlas){atlas=image('wallsA');npcImages=image('carsA');leaves=image('flora');rears=image('rears');shops=image('shops');urban=image('urban');peopleImg=image('locals');historic=image('heritage')}
}
export function streetScene(x,c,params,helpers){
 const {w,h,px,pz,fc,ey,hz,ax,az,chase}=params
 const {cv,screen,road,sprite,bill,tree,lamp,asphalt,white,base}=helpers
 const reach=240,checks=(a,z,extra=0)=>abs(a-px)<reach+extra&&abs(z-pz)<reach+extra
 // Screen-space terrain profile with an occlusion horizon for each column.
 const N=48,inc=w/N,depths=[3.5,6,9,13,17,22,28,35,43,53,64,78,94,115,145,185,235,290,380,510,720,1020]
 const rib=Array.from({length:N+1},(_,i)=>{
  let rim=Infinity
  const q=(i*inc-w/2)/fc
  return depths.map(d=>{
   const t=ground(px+d*(az+q*ax),pz+d*(q*az-ax))
   const y=hz+(base-t+ey)*fc/d
   rim=min(y,rim)
   return [y,rim]
  })
 })
 for(let i=0;i<N;i++){
  const a=i*inc,q=rib[i],r=rib[i+1]
  function fill(j,y,Y,col){
   x.fillStyle=col;x.beginPath();x.moveTo(a-.25,q[j][0]);x.lineTo(a+inc+.25,r[j][0]);x.lineTo(a+inc+.25,Y+.56);x.lineTo(a-.25,y+.56);x.closePath();x.fill()
  }
  fill(depths.length-1,h,h,'#8e9984')
  for(let j=depths.length-2;j>=0;j--){
   const shade=abs(q[j][0]-r[j][0])>inc*.04
   const c=pz< -2270||pz>925&&px>380?(shade?'#728051':'#82905e'):(shade?'#b4aea2':'#c3bdb3')
   fill(j,q[j][0],r[j][0],j>14?'#828c72':c)
  }
  fill(0,h,h,pz< -2270?'#697947':'#b0a99b')
 }
 function horizon(s,d){
  if(d<9)return Infinity
  let j=0
  while(j+1<depths.length&&depths[j+1]<d*.86)j++
  const u=min(N-.001,max(0,s/inc)),i=floor(u)
  return rib[i][j][1]*(1-u+i)+rib[i+1][j][1]*(u-i)+1
 }
 const solid=new Float32Array(N*3).fill(Infinity)
 const obscured=(l,r,d)=>{
  if(d<12)return false
  for(let i=max(0,floor(l*3/inc));i<=min(N*3-1,ceil(r*3/inc));i++)if(solid[i]+4>d)return false
  return true
 }
 for(const [type,poly] of gardens){
  if(!checks(...poly[0],95))continue
  road(['#718953','#506c43','#56878a'][type],...poly.map(([x,z])=>({x,z})))
 }
 const local=[]
 for(let r of streets){
  if(!checks(r.x,r.z,r.len))continue
  if((r.x-px)*az-(r.z-pz)*ax < -r.len-15)continue
  local.push(r)
 }
 function strip(r,l,b,col,u=0,v=r.len){
  const pt=(s,d)=>({x:r.x+r.dx*s-r.dz*d,z:r.z+r.dz*s+r.dx*d})
  const n=1+floor((v-u)/8)
  for(let j=0;j<n;j++){
   const a=u+(v-u)*j/n,d=u+(v-u)*(j+1)/n
   road(col,pt(a,l),pt(a,b),pt(d,b),pt(d,l))
  }
 }
 for(let r of local)if(!r.fast)strip(r,-r.w-2.95,r.w+2.95,'#bdb7ad',-1,r.len+1)
 for(let r of local)strip(r,-r.w,r.w,asphalt,-.48,r.len+.48)
 for(let r of local){
  let {len,n,w:width,x:a,z,dx,dz,fast}=r
  if(len>5){
   for(let d of [-1,1]){
    let t=d*(width-.22)
    strip(r,t-.055,t+.055,white)
   }
   for(let j=1;j<n;j++){
    const d=width*(2*j/n-1),step=fast?12:6
    for(let k=.5;k<len;k+=step)strip(r,d-.069,d+.069,white,k,min(k+step*.5,len))
   }
   if(!fast)for(let k=12;k<len;k+=35)lamp(a+k*dx-dz*(width+1),z+k*dz+dx*(width+1),-Math.sign(dx*az-dz*ax)||-1)
   if(fast)for(let k=.5;k<len;k+=4.5)for(let d of [-1,1]){
    const t=d*(width+.41),aa=a+dx*k-dz*t,zz=z+dz*k+dx*t
    const l=cv(aa,zz),m=cv(aa+dx*4.6,zz+dz*4.6)
    if(l[1]>.6&&m[1]>.6)sprite(aa,zz,(u,v,r)=>{
     const [a,b,j]=screen(m)
     x.fillStyle='#565865';x.fillRect(u-r*.062,v-.57*r,.124*r,r*.59)
     x.fillStyle='#b8b8b7';x.beginPath();x.moveTo(u,v-.76*r);x.lineTo(a,b-.76*j);x.lineTo(a,b-.39*j);x.lineTo(u,v-.39*r);x.fill()
    })
   }
  }
 }
 for(let r of local){
  let {len,n,w:width,x:a,z,dx,dz,fast}=r
  if(fast||len<7)continue
  for(let f of [-1,1]){
   const edge=f*width
   strip(r,edge-.05,edge+.05,'#4d4a47',.3,len-.3)
   strip(r,edge+f*.06,edge+f*.24,'#ddd6cb',.3,len-.3)
   strip(r,edge+f*.24,edge+f*.32,'#958d82',.3,len-.3)
   strip(r,edge-f*.43,edge-f*.29,'#171c2733',.3,len-.3)
   strip(r,edge-f*.24,edge,'#13132048',.3,len-.3)
  }
  if(c.weather!==2){
   const reach=c.weather===1?9.8:5.1
   for(let j=8;j<len;j+=34){
    const u=a+j*dx-dz*(width+1),v=z+j*dz+dx*(width+1)
    road('#0b152a39',{x:u,z:v},{x:u+.19,z:v},{x:u+reach,z:v+reach*.57},{x:u+reach-.19,z:v+reach*.57})
   }
  }
 }
 for(let t of crossings)if(checks(t[0],t[1]))paintCrosswalk(t,band=>road('#edece4',...([0,1,3,2].map(j=>({x:band[j][0],z:band[j][1]})))))
 for(let t of town.tracks){
  for(let i=1;i<t.length;i++){
   const [a,b]=t[i-1],[u,v]=t[i],len=hypot(a-u,b-v)
   if(!checks(a,b,20)||len<.2)continue
   for(let d of [-.5,.5])strip({x:a,z:b,len,dx:(u-a)/len,dz:(v-b)/len},d-.05,d+.05,'#78787a')
  }
 }
 function wall(A,B,H,k,pitched,q=null,block=null){
  const fixed=block?block.y:(ground(A[0],A[1])+ground(B[0],B[1]))*.5
  const lift=fixed-base,low=q?q.lo:0
  if(H-low<.2)return
  let [u,d]=cv(...A),[v,e]=cv(...B)
  if(d<1&&e<1||min(d,e)>reach)return
  let l=0,r=1
  if(d<1)l=(1-d)/(e-d)
  if(e<1)r=(d-1)/(d-e)
  const left=w/2+fc*(u+(v-u)*l)/max(1,d)
  const right=w/2+fc*(u+(v-u)*r)/max(1,e)
  if(max(left,right)<0||min(left,right)>w||abs(left-right)<.8)return
  const x1=max(0,min(left,right)),x2=min(w,max(left,right))
  if(obscured(x1,x2,min(d,e)))return
  const z1=1/max(1,d),z2=1/max(1,e)
  const depth=coord=>1/(z1+(z2-z1)*(coord-left)/(right-left))
  const tAt=(s,m)=>l+(r-l)*(s-left)/(right-left)*z2*m
  const span=hypot(A[0]-B[0],A[1]-B[1])
  if(low<.2&&H>7.5&&min(d,e)>1){
   for(let i=ceil(3*x1/inc);i<floor(3*x2/inc);i++)solid[i]=min(solid[i],max(d,e))
  }
  const retail=(!block||low<.1&&sales(block,A,B))?windows(A,B,H,k):null
  const shade=.06+.27*abs((A[0]-B[0])/(span||1))
  const scale=k>8?627:418,idx=k>8?k-9:k,sheet=k>8?historic:atlas
  const ix=idx%(k>8?2:3)*scale+2,iy=floor(idx/(k>8?2:3))*scale+2
  const spanU=(scale-5)*min(1,span/10),spanY=scale-5
  const count=max(1,Math.round(span/17)),sy=spanY*min(1,(H-low)/11)
  const shadeColor='rgba(25,28,38,'+shade+')'
  const step=abs(d-e)<1?32:abs(d-e)<7?12:6
  const zmid=depth((x1+x2)/2)
  bill.push([zmid,()=>{
   const p1=fc/depth(x1),p2=fc/depth(x2)
   if(obscured(x1,x2,min(d,e)))return
   const foot=low>.08?low:min(-.32,ground(...A)-fixed-.18,ground(...B)-fixed-.18)
   const top=t=>hz+(ey-lift-H)*t,bottom=t=>hz+(ey-lift-foot)*t
   const edge1=min(horizon(x1,fc/p1),hz+(base+ey-ground(...A)+.19)*p1)
   const edge2=min(horizon(x2,fc/p2),hz+(base+ey-ground(...B)+.19)*p2)
   const cut=edge1<bottom(p1)-.7||edge2<bottom(p2)-.7
   if(cut){
    if(edge1<=top(p1)&&edge2<=top(p2))return
    x.save();x.beginPath();x.moveTo(x1-.42,-1);x.lineTo(x2+.42,-1);x.lineTo(x2+.42,edge2);x.lineTo(x1-.42,edge1);x.closePath();x.clip()
   }
   const precise=q&&q.p.length>3&&d>1&&e>1&&(q.p.length>4||q.p.some(p=>p[2]>low+.05&&p[2]<H-.05))
   if(precise){
    x.save();x.beginPath()
    for(const [a,b,y] of q.p){const [u,v]=screen(cv(a,b,fixed+(y<.04?foot:y),true));x.lineTo(u,v)}
    x.closePath();x.clip()
   }
   x.beginPath();x.moveTo(x1,top(p1));x.lineTo(x2,top(p2));x.lineTo(x2,bottom(p2));x.lineTo(x1,bottom(p1));x.closePath();x.fillStyle=['#caaf8a','#ab7458','#758397','#e4d7b9','#d5aa78','#9b6b5b','#737f85','#dfb982','#bcb7ad'][k]||'#ccb59a';x.fill()
   if(sheet.width)for(let a=x1;a<x2;a+=step){
    const b=min(a+step,x2),mid=(a+b)/2,d1=depth(mid),f=fc/d1
    let crop=abs(tAt(a,depth(a))-tAt(b,depth(b)))*count*spanU
    let start=ix+min(spanU-.5,max(0,(tAt(mid,d1)*count%1)*spanU-crop/2))
    x.drawImage(sheet,start,iy+spanY-sy,max(.4,min(ix+spanU-start,crop)),sy,a,top(f),b-a+.86,(H-foot)*f+.6)
   }
   if(retail&&shops.width&&zmid<150){
    for(let j=0;j<retail.count;j++){
     const a0=j/retail.count,a1=(j+1)/retail.count
     if(a1<=l||a0>=r)continue
     const pos=t=>w/2+fc*(u+(v-u)*t)/(d+(e-d)*t)
     const a=pos(max(l,a0)),b=pos(min(r,a1)),M=max(0,min(a,b)),N=min(w,max(a,b))
     if(N-M<1)continue
     const k=retail.tiles[j],ix=k%2*627+2,iy=floor(k/2)*313.5+2
     for(let u=M;u<N;u+=step){
      const v=min(u+step,N),mid=(u+v)/2,f=fc/depth(mid)
      const t=tAt(mid,depth(mid))*retail.count-j
      const crop=min(623,abs(tAt(u,depth(u))-tAt(v,depth(v)))*retail.count*623)
      const start=min(623-crop,max(0,623*(b<a?1-t:t)-crop*.5))
      x.drawImage(shops,ix+start,iy,max(.4,crop),309,u,hz+(ey-lift-3.78)*f,v-u+.74,3.84*f+.32)
     }
     const f1=fc/depth(M),f2=fc/depth(N)
     x.strokeStyle='#4e4b46';x.lineWidth=max(.7,.14*f1);x.beginPath();x.moveTo(M,hz+(ey-lift-3.8)*f1);x.lineTo(N,hz+(ey-lift-3.8)*f2);x.stroke()
    }
   }
   const veil=x.createLinearGradient(0,top(fc/zmid),0,bottom(fc/zmid))
   veil.addColorStop(0,'#2d334011');veil.addColorStop(.71,shadeColor);veil.addColorStop(1,'#14192167')
   x.beginPath();x.moveTo(x1,top(p1));x.lineTo(x2,top(p2));x.lineTo(x2,bottom(p2));x.lineTo(x1,bottom(p1));x.closePath();x.fillStyle=veil;x.fill()
   if(zmid>56){
    x.fillStyle='rgba(186,197,208,'+min(.77,(zmid-56)*.0025)+')';x.fill()
   }
   if(pitched){x.fillStyle=k===5?'#5c5251':'#905641';x.beginPath();x.moveTo(x1,top(p1));x.lineTo((x1+x2)/2,hz+(ey-lift-H-2.35)*fc/zmid);x.lineTo(x2,top(p2));x.fill()}
   x.beginPath();x.moveTo(x1,top(p1));x.lineTo(x2,top(p2));x.lineWidth=max(1,.17*fc/zmid);x.strokeStyle='#595652';x.stroke()
   if(precise)x.restore()
   if(cut)x.restore()
  }])
 }
 function polygon(p,c,skin=0){
  let depth=0,lo=Infinity,hi=-Infinity,miny=Infinity,maxy=-Infinity
  const pts=[]
  for(let [a,z,y] of p){
   const q=cv(a,z,y,true)
   if(q[1]<.5)return
   const [u,v]=screen(q);depth+=q[1]
   pts.push([u,v]);lo=min(lo,u);hi=max(hi,u);miny=min(miny,v);maxy=max(maxy,v)
  }
  if(lo>w||hi<0||maxy<0||miny>h||hi-lo<.25||maxy-miny<.3)return
  const d=depth/pts.length
  if(miny>horizon((lo+hi)/2,d)+2)return
  bill.push([d,()=>{
   x.beginPath();for(let t of pts)x.lineTo(...t);x.closePath()
   x.fillStyle='#'+c.toString(16).padStart(6,'0');x.fill()
   if(skin&&historic.width){x.save();x.clip();x.drawImage(historic,2,2,622,622,lo,miny,hi-lo,maxy-miny);x.restore()}
   else{x.strokeStyle='#22232828';x.lineWidth=.5;x.stroke()}
  }])
 }
 for(const poi of monuments)if(checks(poi.x,poi.z,65))for(const f of poi.faces)polygon(f.p,f.color,f.skin)
 const visible=[]
 nearby(px,pz,246,o=>{
  const d=(o.x-px)*az-(o.z-pz)*ax,u=(o.x-px)*ax+(o.z-pz)*az
  if(d> -56&&abs(u)<max(0,d)*w*.5/fc+62)visible.push([d,o])
 })
 visible.sort((a,b)=>a[0]-b[0])
 for(const [depth0,o] of visible){
  const d=(o.x-px)*az-(o.z-pz)*ax,u=(o.x-px)*ax+(o.z-pz)*az
  if(d>84&&obscured(w/2+fc*(u-31)/d,w/2+fc*(u+31)/d,d-30))continue
  const {walls,roofs}=geometry(o)
  for(let q of walls){
   if(q.len<.14||q.len*fc<d*.65)continue
   wall(q.A,q.B,q.hi,o.k,false,q,o)
   if(c.weather!==2&&d<58&&q.lo<.1&&abs(u)<72&&q.len>1.5){
    const shift=(c.weather===1?1.12:.45)*o.h
    road(c.weather===1?'#19202d26':'#2425361e',...[[q.A,0],[q.B,0],[q.B,shift],[q.A,shift]].map(([[a,b],s])=>({x:a+s*.77,z:b+s})))
   }
  }
  if(d>0)for(let p of roofs)polygon(p.map(([a,z,y])=>[a,z,o.y+y]),roofColor(o))
 }
 for(const [H,k,pit,pts] of town.blocks){
  const [a,z]=pts[0]
  if(!checks(a,z,80)||(a-px)*az-(z-pz)*ax< -74)continue
  for(let i=0;i<pts.length;i++){
   const A=pts[i],B=pts[(i+1)%pts.length]
   if(c.weather!==2&&abs(A[0]-px)<64&&abs(A[1]-pz)<64){
    const shift=(c.weather===1?1.41:.64)*H
    road(c.weather===1?'#0c112144':'#24253628',{x:A[0],z:A[1]},{x:B[0],z:B[1]},{x:B[0]+shift*.77,z:B[1]+shift},{x:A[0]+shift*.77,z:A[1]+shift})
   }
   wall(A,B,H,k,pit)
  }
 }
 if(peopleImg.width)for(let [a,z,id] of locals){
  if(!checks(a,z))continue
  const [sx,sy,sw,sh,W,H]=people[id]
  sprite(a,z,(u,v,r)=>{
   x.fillStyle='#25212c68';x.beginPath();x.ellipse(u,v,W*r*.54,.11*r,0,0,6.29);x.fill()
   x.drawImage(peopleImg,sx,sy,sw,sh,u-W*r*.5,v-H*r,W*r,H*r)
  })
 }
 for(let [a,z,id] of props){
  if(!checks(a,z))continue
  if(id===6){lamp(a,z,1);continue}
  if(!urban.width)continue
  const [sx,sy,sw,sh,W,H]=objects[id]
  sprite(a,z,(u,v,r)=>{
   x.fillStyle='#24232d44';x.beginPath();x.ellipse(u,v,W*r*.6,.11*r,0,0,6.29);x.fill()
   x.drawImage(urban,sx,sy,sw,sh,u-W*r*.5,v-H*r,W*r,H*r)
  })
 }
 for(let [a,z,H] of avenues)if(checks(a,z)){
  if(hypot(a-px,z-pz)<88){
   road('#17272048',{x:a-2,z:z-1},{x:a+.84,z:z-2.8},{x:a+2.7,z:z-.85},{x:a+3,z:z+2.37},{x:a,z:z+2.79},{x:a-1.6,z:z+1.85})
   sprite(a,z,(u,v,r)=>{x.beginPath();x.ellipse(u,v,1.76*r,.11*r,0,0,6.29);x.fillStyle='#13241788';x.fill()})
  }
  tree(a,z,H)
 }
 for(let [a,z,H] of streetTrees)if(checks(a,z)){
  tree(a,z,H)
  if(hypot(a-px,z-pz)<72)road('#191b2744',{x:a-1.6,z:z-2},{x:a+2,z:z-1},{x:a+6,z:z+3.4},{x:a+3,z:z+4.4})
 }
 if(pz< -1800)for(const [x,z,H] of motorwayTrees)if(checks(x,z))tree(x,z,H)
 for(let t of lamps){
  if(!checks(t.x,t.z))continue
  const a=cos(t.a),b=sin(t.a)
  strip({...t,dx:b,dz:-a},-t.w,t.w,'#f8f6ea',-1.6,-1.28)
  sprite(t.x+a*(t.w+.51),t.z+b*(t.w+.51),(u,v,r)=>{
   x.fillStyle='#333840';x.fillRect(u-r*.06,v-r*3.25,.12*r,r*3.25)
   x.fillStyle='#12191d';x.fillRect(u-.25*r,v-3.89*r,.50*r,1.21*r)
   if(a*ax+b*az<0)return
   const color=lightColor(t,c.time)
   for(let j=0;j<3;j++){
    x.fillStyle=['red','amber','green'][j]===color?['#ff3321','#ffb235','#35ff82'][j]:'#33383a'
    x.beginPath();x.arc(u,v-(3.69-.38*j)*r,.14*r,0,6.29);x.fill()
   }
  })
 }
 for(let t of dirs)if(cos(t.a)*ax+sin(t.a)*az>.44)sprite(t.x,t.z,(a,b,r)=>{
  t.img??=board(t.title,true).image
  x.fillStyle='#686e70';x.fillRect(a-r*.065,b-3.9*r,r*.13,r*3.9)
  x.drawImage(t.img,a-2.78*r,b-4.9*r,5.56*r,2.09*r)
 })
}
