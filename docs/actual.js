import {streetscape} from './quartier.js'
import {pavementLoader,districtTiles} from './pavement.js'
import {streetlights} from './avenue.js'
import {furniture,figure,prop,deciduous,bike} from './coachwork.js'
import {landscape} from './land.js'
import {ground,viaducts} from './terrain.js'
import {buildings,geometry,roofColor,sales,tile} from './blocks.js'
import {monuments} from './monuments.js'
import {streetTrees,avenues,motorwayTrees,props,windows,locals} from './district.js'
import * as T from './three.js'
import {town} from './darmstadt-data.js'
import {nearest,streets,paths,sample,lamps,lightColor} from './geo.js'
import {Batch,mesh,mat,raw,plane,cube,post,basic} from './world.js'
import {board} from './city3.js'
import {sign,textures} from './art.js'
import {posts,plates,signAtlas,backOf} from './signs.js'
import {frames} from './facades.js'
const {cos,sin,PI,hypot,floor,max,min,round}=Math
export const turnSigns=[
 [445,'Kasinostraße|↰  Rheinstraße'],[645,'Rheinstraße  ↱|A 5   Frankfurt'],
 [1140,'↑  A 672|Hbf   ↱'],[2145,'↑  A 672|Frankfurt'],[2730,'Darmstadt|A 5   ↑'],[3350,'Frankfurt   ↗|A 5'],[3780,'A 5   ↑|Frankfurt']
]
export function bitmap(name,repeat=false){
 const t=new T.TextureLoader().load('./'+name)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=6
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function actual(scene,radius=451){
 const group=new T.Group();scene.add(group)
 const detail=streetscape()
 const facade=mat(bitmap('wallsA.webp'),false,true)
 const storefront=mat(bitmap('shops.webp'),false,true)
 storefront.polygonOffset=true;storefront.polygonOffsetUnits=-2;storefront.polygonOffsetFactor=-2
 storefront.userData.stores=true
 storefront.emissiveMap=storefront.map;storefront.emissive.setHex(0xf7cb91)
 const items=mat(bitmap('urban.webp'),true,true)
 const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const lit=new T.MeshBasicMaterial({color:0xffe6bc})
 const trees=mat(bitmap('flora.webp'),true,true)
 const asphalt=mat(bitmap('bitume.jpg',true),false,true)
 asphalt.userData.street=true
 const tx=textures(),sidewalk=mat(tx.paving,false,true)
 const atlas=signAtlas(T)
 const historic=mat(bitmap('heritage.webp'),false,true)
 historic.vertexColors=true
 landscape(group,bitmap)
 function batch(layer){
  const b=new Batch(layer)
  const add=b.add.bind(b)
  b.add=(g,x,y,z,...rest)=>add(g,x,y+ground(x,z),z,...rest)
  return b
 }
 const bins=new Map,wards=new Map
 function add(x,z,type,it){
  const u=floor(x/142),v=floor(z/142),k=u*10000+v
  if(!bins.has(k))bins.set(k,{k,x:u*142+71,z:v*142+71,architecture:[],special:[],marks:[],roads:[],houses:[],plants:[],items:[],rail:[],parks:[],signs:[],used:0})
  if(type)bins.get(k)[type].push(it)
 }
 for(let [x,z,id,yaw] of locals)add(x,z,'items',[x,z,id+7,yaw])
 for(let h of buildings)add(h.x,h.z,'architecture',h)
 for(const id of districtTiles){const i=round(id/10000);add(i*142+71,(id-i*10000)*142+71)}
 for(let poi of monuments)add(poi.x,poi.z,'special',poi)
 for(let item of props)add(item[0],item[1],'items',item)
 for(let r of streets)add((r.x+r.u)/2,(r.z+r.v)/2,'roads',r)
 for(let b of town.blocks)add(...b[3][0],'houses',b)
 for(let t of [...streetTrees,...avenues,...motorwayTrees])add(t[0],t[1],'plants',t)
 for(let t of town.green)add(...t[0],'parks',t)
 for(const p of posts)add(p.x,p.z,'signs',p)
 for(const p of plates)add(p.x,p.z,'signs',p)
 for(let track of town.tracks)for(let j=1;j<track.length;j++)add(...track[j-1],'rail',[track[j-1],track[j]])
 for(const o of buildings){
  if(o.h<7||o.k>=9||o.z< -2200)continue
  const k=floor(o.x/58)*10000+floor(o.z/58)
  if(!wards.has(k))wards.set(k,{x:floor(o.x/58)*58+29,z:floor(o.z/58)*58+29,homes:[],roads:[]})
  wards.get(k).homes.push(o)
 }
 for(const r of streets)wards.get(floor(r.x/58)*10000+floor(r.z/58))?.roads.push(r)
 const flats=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 for(let m of [facade,trees,asphalt,sidewalk,storefront,items])m.vertexColors=true

 const roadTile=pavementLoader(asphalt,'d')
 // A single tiled buffer per material and spatial bin.
 function compile(bin){
  const part=bin.part=new T.Group();group.add(part)
  roadTile(part,bin.k)
  const b=batch(part),sets=new Map
  const pack=m=>{
   if(!sets.has(m))sets.set(m,{p:[],uv:[],i:[],co:[]})
   return sets.get(m)
  }
  function quad(mt,pts,tint,tc,absolute=false){
   const {p,uv,i,co}=pack(mt),index=p.length/3,cl=new T.Color(tint)
   for(let n=0;n<4;n++){
    const [x,y,z]=pts[n];p.push(x,absolute?y:ground(x,z)+y,z);uv.push(...(tc?tc[n]:[x/5.6,z/5.6]))
    const ambient=tc&&n<2?.69:1
    co.push(cl.r*ambient,cl.g*ambient,cl.b*ambient)
   }
   i.push(index,index+1,index+2,index+2,index+1,index+3)
  }
  function cap(shape,y,col){
   const {p,uv,i,co}=pack(flats),c=new T.Color(col),n=p.length/3
   const tris=T.ShapeUtils.triangulateShape(shape.map(([x,z])=>new T.Vector2(x,z)),[])
   for(let [x,z] of shape){p.push(x,ground(x,z)+y,z);uv.push(0,0);co.push(c.r,c.g,c.b)}
   for(let [a,e,f] of tris)i.push(n+a,n+f,n+e)
  }
  // Real wall outlines (including gables) and roof facets share a local height datum.
  function face(m,points,color,flat,proj,uvmap){
   const {p,uv,i,co}=pack(m),index=p.length/3,cl=new T.Color(color)
   let tris
   if(points.length===3)tris=[[0,1,2]]
   else if(points.length===4&&!flat)tris=[[0,1,2],[0,2,3]]
   else tris=T.ShapeUtils.triangulateShape(points.map(q=>new T.Vector2(...proj(q))),[])
   for(const q of points){
    const [x,z,y]=q
    p.push(x,y,z)
    uv.push(...uvmap(q))
    const shade=!flat&&q[4]===0?.73:1
    co.push(cl.r*shade,cl.g*shade,cl.b*shade)
   }
   for(const [a,b,c] of tris)i.push(index+a,index+b,index+c)
  }
  for(const poi of bin.special)for(const {p,color,skin} of poi.faces){
   const a=[p[0],p[1],p[3],p[2]].map(([x,z,y])=>[x,y,z])
   quad(skin?historic:flats,a,color,skin?[[.003,.503],[.497,.503],[.003,.997],[.497,.997]]:null,true)
  }
  for(const o of bin.architecture){
   const {walls,roofs,k,y,h}=geometry(o)
   const [sx,sy,s]=tile(k)
   for(const r of roofs){
    face(flats,r.map(([a,z,v])=>[a,z,v+y]),roofColor(o),true,q=>[q[0],q[1]],()=>[0,0])
   }
   let cx=0,cz=0
   for(const w of walls){cx+=(w.A[0]+w.B[0])/2/walls.length;cz+=(w.A[1]+w.B[1])/2/walls.length}
   for(const {A,B,p,hi,lo,len} of walls){
    const [x,z]=A,[u,v]=B
    const top=min(...p.filter(pt=>pt[2]>hi*.58).map(pt=>pt[2]))
    let nx=(z-v)/len,nz=(u-x)/len
    if(((x+u)/2-cx)*nx+((z+v)/2-cz)*nz<0){nx=-nx;nz=-nz}
    const stone=[0xd8d2c6,0xdcc0b0,0,0xe2dccf,0xeae2d0,0xe6e1d8,0,0xe9dfc8,0,0,0xc98a70,0xcdb99a,0xe6e0d4][k]
    function relief(list,n,count,len,rise,lo,hi){
     if(!list||!list.length||len>90||hi-lo>34||len/count<4)return
     const ku=min(1,len/count/10),kv=min(1,rise/11)
     for(const [f0,f1,g0,g1] of list){
      if(f1>ku||g1>kv)continue
      const a=(n+f0/ku)/count,c=(n+f1/ku)/count,h0=lo+g0/kv*rise,h1=lo+g1/kv*rise
      if(h1>top-.25||h0<.8)continue
      const m=(a+c)/2,width=(c-a)*len,px=x+(u-x)*m,pz=z+(v-z)*m,g=ground(px,pz)
      b.add(cube,px+nx*.07,y+h0-.035-g,pz+nz*.07,.15,.07,width+.16,stone,basic,direction)
      b.add(cube,px+nx*.035,y+h1+.04-g,pz+nz*.035,.07,.08,width+.1,stone,basic,direction)
      for(const e of [a,c]){
       const ex=x+(u-x)*e,ez=z+(v-z)*e
       b.add(cube,ex+nx*.025,y+(h0+h1)/2-ground(ex,ez),ez+nz*.025,.05,h1-h0,.07,stone,basic,direction)
      }
     }
    }
    const count=Math.max(1,Math.round(len/(k>8?15:19)))
    const rise=hi-lo,direction=-Math.atan2(u-x,z-v)
    function cut(points,edge,sign){
     const result=[]
     for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],d=(a[3]-edge)*sign,e=(b[3]-edge)*sign
      if(d>=0)result.push(a)
      if(d*e<0)result.push(a.map((n,k)=>n+(b[k]-n)*d/(d-e)))
     }
     return result
    }
    for(let n=0;n<count;n++){
     let slice=count===1?p:cut(cut(p,n/count,1),(n+1)/count,-1)
     if(slice.length<3)continue
     const pts=slice.map(([a,b,q,f])=>[a,b,q<.04?min(y-.68,ground(a,b)-.28):y+q,f,q])
     face(k>8?historic:facade,pts,0xe3e1df,false,q=>[q[3],q[4]],q=>[sx+s*min(1,len/count/10)*(q[3]*count-n),sy+s*min(1,rise/11)*(q[4]-lo)/rise])
     relief(frames[k],n,count,len,rise,lo,hi)
    }
    if(len>5.5&&lo<.2&&hi>5&&len<68){
     const x0=(x+u)/2,z0=(z+v)/2
     const eave=min(...p.filter(pt=>pt[2]>hi*.58).map(pt=>pt[2]))
     b.add(cube,x0,y+eave-.19-ground(x0,z0),z0,.39,.2,len+.15,0xaaa79c,basic,direction)
    }
    if(lo<.2&&hi>5.6&&len>7&&len<52&&o.z>-1400&&o.x<740){
     const mx=(x+u)/2,mz=(z+v)/2
     const {r,d}=nearest(mx,mz)
     if(r&&!r.fast&&Math.abs(d)<r.w+14&&Math.abs((u-x)*r.dx+(v-z)*r.dz)/len>.74){
      for(const h of [.46,3.95])b.add(cube,mx,h,mz,.43,h<1?.37:.16,len+.04,h<1?0x8e8073:0xedd9be,basic,direction)
      for(let f of [.024,.976])b.add(cube,x+f*(u-x),hi*.47,z+f*(v-z),.36,hi*.97,.31,0xc6b191,basic,direction)
     }
    }
    if(lo>.2||!sales(o,A,B))continue
    const retail=windows(A,B,h,k)
    if(!retail)continue
    for(let j=0;j<retail.count;j++){
     const l=(j+.017)/retail.count,r=(j+.983)/retail.count
     const x1=x+(u-x)*l+retail.ox*.105,z1=z+(v-z)*l+retail.oz*.105
     const x2=x+(u-x)*r+retail.ox*.105,z2=z+(v-z)*r+retail.oz*.105
     const id=retail.tiles[j],a=id%2*.5+.002,d=1-(floor(id/2)+1)*.25+.002
     const L=retail.reverse?a+.496:a,R=retail.reverse?a:a+.496
     quad(storefront,[[x1,-.28,z1],[x2,-.28,z2],[x1,3.8,z1],[x2,3.8,z2]],0xd7d5d3,[[L,d],[R,d],[L,d+.246],[R,d+.246]])
     b.add(cube,x1,1.9,z1,.32,3.81,.22,0x897e70,basic,direction)
     b.add(cube,(x1+x2)/2,.16,(z1+z2)/2,.31,.23,len/retail.count-.21,0x656462,basic,direction)
     if(id===0||id===2||id===3||id===6){
      const mx=(x1+x2)/2,mz=(z1+z2)/2
      const color=[0x304c47,0,0x645444,0x803633,0,0,0x273b4a][id]
      b.add(cube,mx+retail.ox*.62,3.27,mz+retail.oz*.62,1.32,.11,len/retail.count-.38,color,basic,direction)
      b.add(cube,mx+retail.ox*1.25,3.15,mz+retail.oz*1.25,.075,.22,len/retail.count-.4,color,basic,direction)
     }
    }
    b.add(cube,(x+u)/2,3.81,(z+v)/2,.46,.2,len,0xbfb5a7,basic,direction)
   }
  }

  for(const [h,k,pitched,points] of bin.houses){
   const trim=pitched?[0xaa6143,0x605758,0x884735][Math.abs(floor(points[0][0]))%3]:0x827d77
   let lo=Infinity,hi=-Infinity,minz=Infinity,maxz=-Infinity
   for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%points.length],len=hypot(u-x,v-z)
    lo=min(lo,x);hi=max(hi,x);minz=min(minz,z);maxz=max(maxz,z)
    if(len<.08)continue
    const a=1/3,bx=(k%3)*a+.002,by=1-(floor(k/3)+1)*a+.002
    const count=max(1,round(len/17)),floors=max(1,round(h/18))
    for(let n=0;n<count;n++){
     const x1=x+(u-x)*n/count,x2=x+(u-x)*(n+1)/count,z1=z+(v-z)*n/count,z2=z+(v-z)*(n+1)/count
     for(let m=0;m<floors;m++){
      const y1=m?h*m/floors:-.105,y2=h*(m+1)/floors
      const tw=(a-.004)*min(1,len/count/13),th=(a-.004)*min(1,h/floors/13)
      const by1=m?by+.068:by,by2=m?by+a-.004:by+th
      quad(facade,[[x1,y1,z1],[x2,y1,z2],[x1,y2,z1],[x2,y2,z2]],0xd7d8df,[[bx,by1],[bx+tw,by1],[bx,by2],[bx+tw,by2]])
     }
    }
    const retail=windows(points[i],points[(i+1)%points.length],h,k)
    if(retail){
     const {count,tiles,reverse}=retail
     const direction=-Math.atan2(u-x,z-v)
     for(let q=0;q<count;q++){
      const left=(q+.018)/count,right=(q+.982)/count
      const x1=x+(u-x)*left,z1=z+(v-z)*left,x2=x+(u-x)*right,z2=z+(v-z)*right
      const k=tiles[q],a=k%2*.5+.002,d=1-(floor(k/2)+1)*.25+.002
      const L=reverse?a+.496:a,R=reverse?a:a+.496
      quad(storefront,[[x1,-.05,z1],[x2,-.05,z2],[x1,3.8,z1],[x2,3.8,z2]],0xc8c8c8,[[L,d],[R,d],[L,d+.246],[R,d+.246]])
      b.add(cube,x1,1.9,z1,.41,3.82,.33,0x867b6c,basic,direction)
      if(k===0||k===3)b.add(cube,(x1+x2)/2,3,(z1+z2)/2,2.4,.15,len/count-.2,k===3?0x314343:0x9a4930,basic,direction)
     }
     b.add(cube,(x+u)/2,3.84,(z+v)/2,.48,.21,len+.07,0xbfb5a7,basic,direction)
    }
    if(len>4)b.add(cube,(x+u)/2,h,(z+v)/2,.29,.34,len+.16,0x8e8981,basic,-Math.atan2(u-x,z-v))
   }
   cap(points,h+.04,trim)
   if(pitched&&hi-lo<48&&maxz-minz<48){
    const x=(lo+hi)/2,z=(minz+maxz)/2
    for(let n=0;n<points.length;n++){
     const [a,e]=points[n],[u,v]=points[(n+1)%points.length]
     quad(flats,[[a,h+.06,e],[u,h+.06,v],[x,h+2.55,z],[x,h+2.55,z]],trim)
    }
    b.add(cube,x,h+2.48,z,.64,1.94,.76,0x775042)
   }
  }
  for(let t of bin.roads){
   let {x,z,len,w,n,dx,dz,fast,a}=t
   function span(k,r,y,mt,col=0xffffff,from=-.12,to=len+.12){
    const pt=(s,d)=>[x+dx*s-dz*d,y,z+dz*s+dx*d]
    const n=Math.max(1,Math.ceil((to-from)/3.2)),m=Math.max(1,Math.ceil((r-k)/3.4))
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const l=from+(to-from)*i/n,h=from+(to-from)*(i+1)/n,u=k+(r-k)*j/m,v=k+(r-k)*(j+1)/m
     quad(mt,[pt(l,u),pt(l,v),pt(h,u),pt(h,v)],col)
    }
   }
   if(!fast)span(-w-3.1,w+3.1,-.068,sidewalk,0xd3cfc6,-1.7,len+1.7)
   for(let side of [-1,1]){
    if(fast&&len>3){
     const d=side*(w+.32)
     for(let s=0;s<len;s+=4){
      const q=min(s+4.03,len+.03),pt=(t,y)=>[x+dx*t-dz*d,y,z+dz*t+dx*d]
      quad(flats,[pt(s,.42),pt(q,.42),pt(s,.74),pt(q,.74)],0x90959b)
     }
     for(let k=1;k<len;k+=5)b.add(post,x+dx*k-dz*side*(w+.32),.33,z+dz*k+dx*side*(w+.32),.107,.66,.107,0x767d82)
    }
   }
   if(!fast&&len>24&&len<105&&w>4.5){
    if(len>46&&Math.floor(x)%3===0)bike(b,x+7*dx-dz*(w+1.12),z+7*dz+dx*(w+1.12),Math.atan2(dz,dx))
    for(let s of [6,len-6])furniture(b,1,x+s*dx-dz*(w+.68),z+s*dz+dx*(w+.68),0)
   }
   if(!fast&&len>=9&&z>-1500){
    for(let s=Math.min(11,len*.51);s<len-2;s+=25){
     const side=sin(x*21+s)>.44?-1:1
     const ox=x+s*dx-dz*side*(w+1.24),oz=z+s*dz+dx*side*(w+1.24)
     if(!nearest(ox,oz).inside){
      streetlights().lamp(b,ox,0,oz,-a)
      detail.glow(b,ox+dz*side*1.72,oz-dx*side*1.72,a)
     }
    }
   }
   if(!fast&&z<=-1500)for(let s=12;s<len;s+=35){
    const px=x+s*dx-dz*(w+1.1),pz=z+s*dz+dx*(w+1.1)
    b.add(post,px,3.55,pz,.106,7.1,.106,0x505961)
    b.add(cube,px+dz*1.1,7.09,pz-dx*1.1,2.38,.09,.11,0x434b54,basic,-a)
    b.add(cube,px+dz*2.39,7.05,pz-dx*2.39,.94,.18,.46,0x545e68,basic,-a)
   }
  }
  // The park along Olbrichweg has a clear promenade behind the kerb.
  for(const t of bin.roads)if(t.name==='Olbrichweg'){
   const {x,z,dx,dz,w,len,a}=t
   for(let j=1.6;j<len-1;j+=2.6){
    const side=dz>0?1:-1
    const px=x+j*dx-dz*side*(w+2.52),pz=z+j*dz+dx*side*(w+2.52)
    if(nearest(px,pz).inside)continue
    b.add(post,px,.49,pz,.112,1.04,.112,0x303636)
    if(j+2.6>=len-1)continue
    const ang=Math.atan2(dx,-dz)
    for(const h of [.21,.86])b.add(cube,px+1.3*dx,h,pz+1.3*dz,.065,.069,2.63,0x35423f,basic,-ang)
    for(let k=1;k<10;k++)b.add(cube,px+dx*k*.26,.545,pz+dz*k*.26,.025,.75,.025,0x36413e)
   }
  }
  for(const t of bin.roads)if(t.name==='Olbrichweg'&&t.z>1105&&t.z<1190&&t.len>20){
   const f=t.dz>0?1:-1
   const x=t.x+t.dx*9-t.dz*f*(t.w+1.66),z=t.z+t.dz*9+t.dx*f*(t.w+1.66)
   if(!nearest(x,z).inside)figure(b,x,z,Math.floor(t.z)%6,t.a+.2)
   const bx=x+3.45*t.dx,bz=z+3.45*t.dz
   if(!nearest(bx,bz).inside)furniture(b,0,bx,bz,t.a+Math.PI*.5)
  }
  for(const p of bin.signs){
   const {x,z,a}=p,dx=sin(a),dz=-cos(a),rx=cos(a),rz=sin(a)
   const base=ground(x,z)
   const face=(cx,cy,cz,ux,uz,w,h,[u0,v0,u1,v1])=>{
    const q=pack(atlas.material),n=q.p.length/3
    q.p.push(cx-ux*w,base+cy-h,cz-uz*w,cx+ux*w,base+cy-h,cz+uz*w,cx-ux*w,base+cy+h,cz-uz*w,cx+ux*w,base+cy+h,cz+uz*w)
    q.uv.push(u0,v0,u1,v0,u0,v1,u1,v1);q.co.push(...Array(12).fill(1))
    q.i.push(n,n+1,n+2,n+2,n+1,n+3)
   }
   if(p.name){
    b.add(post,x,1.4,z,.1,2.8,.1,0x5d6266)
    const uv=atlas.plate(p.name)
    face(x+rx*.03,2.72,z+rz*.03,dx,dz,.56,.088,uv)
    face(x-rx*.03,2.72,z-rz*.03,-dx,-dz,.56,.088,uv)
    continue
   }
   if(p.flat){
    b.add(post,x,1.2,z,.1,2.4,.1,0x5d6266)
    face(x+rx*.03,2.2,z+rz*.03,dx,dz,.5,.5,atlas.cell('oneRight'))
    face(x-rx*.03,2.2,z-rz*.03,-dx,-dz,.5,.5,atlas.cell('oneLeft'))
    continue
   }
   let y=2.05
   const size={yield:.5,stop:.42,priority:.4,zone:.52}
   const top=y+p.list.reduce((t,k)=>t+2*(size[k]||.36),0)
   b.add(post,x+dx*.06,top/2,z+dz*.06,.1,top,.1,0x5d6266)
   for(const k of p.list){
    const r=size[k]||.36
    face(x,y+r,z,rx,rz,r,r,atlas.cell(k))
    face(x+dx*.025,y+r,z+dz*.025,-rx,-rz,r,r,atlas.cell(backOf(k)))
    y+=2*r
   }
  }
  for(let [x,z,id,yaw] of bin.items){
   if(id===6){
    b.add(post,x,3.22,z,.112,6.6,.112,0x44484a)
    b.add(cube,x,6.5,z,.92,.16,.34,0x282e31,basic,yaw)
    b.add(cube,x,6.4,z,.84,.09,.28,0xffeebe,lit,yaw)
    continue
   }
   if(id>6)figure(b,x,z,id-7,yaw)
   else prop(b,x,z,id,yaw,items)
  }
  for(let [[x,z],[u,v]] of bin.rail){
   let len=hypot(x-u,z-v),a=Math.atan2(u-x,z-v)
   if(len<.15)continue
   for(let d of [-.5,.5])for(let s=0;s<len;s+=3){
    const q=min(len,s+3)
    const pt=(t,w)=>[x+(u-x)*t/len+cos(a)*w,.028,z+(v-z)*t/len+sin(a)*w]
    quad(flats,[pt(s,d-.05),pt(s,d+.05),pt(q,d-.05),pt(q,d+.05)],0x68676a)
   }
   b.add(cube,(x+u)/2,5.6,(z+v)/2,.024,.024,len,0x292a30,basic,-a)
   if(len>18)b.add(post,x+cos(a)*2.34,3.31,z+sin(a)*2.34,.12,6.6,.12,0x42484a)
  }
  for(let [x,z,h] of bin.plants){
   // Cut the canopy back over the uphill lane near the historic viewpoint.
   const trimmed=x>542&&x<546&&z>1107&&z<1111
   deciduous(b,x,0,z,trimmed?h*.78:h,trees,bark)
  }
  for(let [mt,q] of sets)if(q.i.length)mesh(part,raw(q.p,q.uv,q.i,q.co),mt,mt===facade||mt===historic||mt===flats)
  b.flush()
 }
 const b=batch(group),signals=[]
 for(const [bank,w] of viaducts)for(let i=1;i<bank.length;i++){
  const [x,z]=bank[i-1],[u,v]=bank[i],a=Math.atan2(u-x,z-v),len=hypot(u-x,v-z)
  b.add(cube,(x+u)/2,-.69,(z+v)/2,w*2+1,1.14,len+.44,0x8f8a82,basic,-a)
  for(const d of [-w,w]){
   const px=x+d*cos(a),pz=z+d*sin(a)
   b.add(post,px,.46,pz,.085,.92,.085,0x656969)
   b.add(cube,px+(u-x)/2,.91,pz+(v-z)/2,.145,.12,len+.12,0x889199,basic,-a)
  }
  if(i%6===0)b.add(cube,x,-4.5,z,w*1.3,7.8,1.45,0x938f86,basic,-a)
 }
 const lens=new T.CircleGeometry(.127,16),bulbs=[0xff2920,0xffac20,0x19ff75,0x171b20].map(color=>new T.MeshBasicMaterial({color}))
 for(let t of lamps){
  const {x,z,a,w}=t,px=x+cos(a)*(w+.51),pz=z+sin(a)*(w+.51)
  b.add(post,px,1.68,pz,.105,3.36,.105,0x41464a)
  b.add(cube,px,3.31,pz,.51,1.17,.37,0x13181a,basic,-a)
  b.add(cube,x-sin(a)*1.3,.037,z+cos(a)*1.3,1.88*w,.014,.34,0xf1eddc,basic,-a)
  for(let j=0;j<3;j++){
   const obj=mesh(group,lens,bulbs[3],false)
   obj.position.set(px-.2*sin(a),ground(px,pz)+3.69-.38*j,pz+.2*cos(a));obj.rotation.y=-a
   signals.push({obj,t,j})
  }
 }
 for(let [s,title] of [...turnSigns,[200,'50'],[2884,'110']]){
  const {x,z,a,r}=sample(0,s),speed=!title.includes('|')
  const px=x+cos(a)*(r.w+1.65),pz=z+sin(a)*(r.w+1.65)
  const h=speed?2.45:3.85
  b.add(post,px,h/2,pz,.118,h,.118,0x62656c)
  b.add(plane,px-sin(a)*.12,h,pz+cos(a)*.12,speed?1.13:5.56,speed?1.13:2.08,1,0xffffff,mat(speed?sign(title):board(title,s>650),true,true),-a)
 }
 b.flush()
 let prevX=Infinity,prevZ=Infinity
 function update(c){
  detail.set(c.weather||0)
  storefront.emissiveIntensity=c.weather===3?.92:c.weather===1?.61:c.weather===2?.22:.07
  lit.color.setHex(c.weather?0xffdda4:0xf2eee6)
  if(hypot(c.x-prevX,c.z-prevZ)>16){
   prevX=c.x;prevZ=c.z
   for(const ward of wards.values()){
    const reach=hypot(ward.x-c.x,ward.z-c.z)
    if(reach<115&&!ward.group){
     ward.group=new T.Group();group.add(ward.group)
     ward.faces??=ward.homes.flatMap(o=>geometry(o).walls.map(w=>detail.front(o,w)).filter(Boolean))
     detail.build(ward.group,ward.faces,ward.roads)
    }else if(ward.group&&reach>151){
     group.remove(ward.group)
     for(const g of ward.group.children)g.geometry.dispose()
     ward.group=null
    }
   }
   for(let bin of bins.values()){
    const dist=hypot(c.x-bin.x,c.z-bin.z)
    if(dist<radius&&!bin.part)compile(bin)
    if(bin.part){
     bin.part.visible=dist<radius
     if(dist>radius+220){
      group.remove(bin.part);for(let n of bin.part.children)n.geometry.dispose()
      bin.part=null
     }
    }
   }
  }
  for(let {obj,t,j} of signals){
   obj.visible=hypot(c.x-t.x,c.z-t.z)<160
   if(obj.visible)obj.material=bulbs[['red','amber','green'][j]===lightColor(t,c.time)?j:3]
  }
 }
 return {group,update}
}
