import {plan,streets,lamps,lightColor,nearest} from './geo.js'
import {town} from './darmstadt-data.js'
import {nearby,geometry,roofColor} from './blocks.js'
import {rows,cols,axis,lanes,end,controls,phase,walk,skipRow,skipCol,backs} from './stadt.js'
const {PI,sin,cos,max,abs}=Math
const rNames=['Neckarstraße','Kasinostraße','Feldbergstraße','Berliner Allee']
const cNames=['Hügelstraße','Rheinstraße','Bleichstraße','Bismarckstraße']
const houses=[],trees=[],walks=[],stops=[],poles=[]
for(let j=0;j<4;j++)for(const d of [-1,1]){
 const z=-rows[j]+17*d
 for(let x=-174;x<470;x+=20)if(!skipRow(j,d,x))houses.push([x,z,19.93,13])
 for(let x=-197;x<480;x+=6)if(!cols.some(k=>abs(k-x)<11)&&x%18===-17)trees.push([x,-rows[j]+d*6.2])
}
for(const x of cols)for(const d of [-1,1]){
 for(let s=-78;s<533;s+=19.3){
  if(skipCol(x,d,s))continue
  houses.push([x+17*d,-s,13,19.1])
  if(s<465)trees.push([x+d*7,-s])
 }
}
for(const [x,z,a] of backs)houses.push(a?[x,z,13,19.1]:[x,z,19.93,13])
for(const t of rows)walks.push([-204,-t-walk,688,2*walk])
for(const x of [-200,240])walks.push([x-walk,-514,2*walk,618])
walks.push([-walk,-575,2*walk,678],[480-walk,-575,2*walk,678],[-34,walk+100,68,66-walk])
for(const {x,z,light} of controls)for(const dir of [-1,1])for(const vert of [true,false]){
 const a=(vert?0:PI/2)+(dir<0?PI:0)
 if(vert&&z===100&&dir===1||!vert&&x===480&&dir===-1||!vert&&x===-200&&dir===1)continue
 if(!light&&(vert||x!==0&&x!==240))continue
 const fx=sin(a),fz=-cos(a)
 stops.push([x-fx*7.6+cos(a)*2.12,z-fz*7.6+sin(a)*2.12,vert?4.18:.35,vert?.35:4.18])
 if(light)poles.push({x:x-6.8*fx+5.32*cos(a),z:z-6.8*fz+5.32*sin(a),vert,junction:controls.find(j=>j.x===x&&j.z===z)})
}
function edge(d0,d1,from=-103,to=end+103,step=6){
 const left=[],right=[]
 for(let s=from;s<=to;s+=step){
  const l=lanes(s)
  left.push(axis(s,d0(l)));right.push(axis(s,d1(l)))
 }
 return [...left,...right.reverse()]
}
const casing=edge(l=>-l.width-.9,l=>l.width+l.extra+.9)
const road=edge(l=>-l.width,l=>l.width+l.extra)
const verge=edge(l=>-l.width-34,l=>l.width+l.extra+34,600,end-600,12)
const median=edge(l=>-l.u*.76,l=>l.u*.76,640,end-640)
const rim=f=>{const out=[];for(let s=590;s<end-590;s+=8){const l=lanes(s);out.push(axis(s,f>0?l.width+l.extra-.45:-l.width+.45))}return out}
const lane=f=>{const out=[];for(let s=640;s<end-640;s+=8){const l=lanes(s),m=l.u*.76;out.push(axis(s,f*(m+(l.width-m)/2)))}return out}
const rims=[rim(-1),rim(1)],dividers=[lane(-1),lane(1)]
const route=[];for(let s=-100;s<end+100;s+=8)route.push(axis(s,1.95))
const bridges=[706,1375,3025].map(s=>axis(s))
export function drawMap(canvas,c,large=false){
 if(c.real)return large?plan(canvas,c,true):local(canvas,c)
 const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=w/300
 const big=large&&!canvas.localView
 const zoom=big?(w-66)/2250:large?1.8:(c.street?.h>550?.75:1.55)*k
 const angle=large?PI/2:c.a
 const cx=big?140:c.x,cz=big?-955:c.z,oy=(large?.5:.63)*h
 const C=cos(angle),S=sin(angle)
 const pt=(px,pz)=>{const dx=px-cx,dz=pz-cz;return [w*.5+(dx*C+dz*S)*zoom,oy+(dz*C-dx*S)*zoom]}
 const reach=max(w,h)/zoom
 const near=(px,pz,r=0)=>big||abs(px-cx)<reach+r&&abs(pz-cz)<reach+r
 const px1=max(1/zoom,.5)
 x.setTransform(1,0,0,1,0,0)
 x.fillStyle='#1f2f2a';x.fillRect(0,0,w,h)
 x.setTransform(C*zoom,-S*zoom,S*zoom,C*zoom,w*.5-(cx*C+cz*S)*zoom,oy-(cz*C-cx*S)*zoom)
 const poly=(list,fill)=>{x.beginPath();for(const p of list)x.lineTo(p.x,p.z);x.closePath();x.fillStyle=fill;x.fill()}
 const line=(list,col,width,dash)=>{x.beginPath();for(const p of list)x.lineTo(p.x,p.z);x.strokeStyle=col;x.lineWidth=width;x.setLineDash(dash||[]);x.lineJoin=x.lineCap='round';x.stroke();x.setLineDash([])}
 const rect=(r,fill)=>{if(near(r[0],r[1],r[2]+r[3])){x.fillStyle=fill;x.fillRect(r[0]-r[2]/2,r[1]-r[3]/2,r[2],r[3])}}
 x.fillStyle='#24392d';x.fillRect(-1200,-2600,2900,3200)
 poly(verge,'#1c3424')
 x.fillStyle='#2a3534';x.fillRect(-228,-536,736,664)
 for(let i=1;i<cols.length;i++)for(let j=1;j<rows.length;j++){
  const x0=cols[i-1]+24,x1=cols[i]-24,z0=-rows[j]+24,z1=-rows[j-1]-24
  x.fillStyle='#283f33';x.fillRect(x0,z0,x1-x0,z1-z0)
 }
 for(const r of walks){x.fillStyle='#46524f';x.fillRect(...r)}
 const asphalt=big?'#7a868a':'#5f6b70',edgeColor='#121c1f'
 for(const t of rows){x.fillStyle=edgeColor;x.fillRect(-206,-t-5.4,692,10.8)}
 for(const t of [-200,240]){x.fillStyle=edgeColor;x.fillRect(t-5.4,-516,10.8,622)}
 for(const t of rows){x.fillStyle=asphalt;x.fillRect(-204,-t-4.64,688,9.28)}
 for(const t of [-200,240]){x.fillStyle=asphalt;x.fillRect(t-4.64,-514,9.28,618)}
 poly(casing,edgeColor);poly(road,asphalt)
 poly(median,'#2f4a31')
 if(!big){
  for(const t of rows)line([{x:-196,z:-t},{x:476,z:-t}],'#e9eeee',max(.15,px1*.9),[3,6])
  for(const t of [-200,240])line([{x:t,z:96},{x:t,z:-506}],'#e9eeee',max(.15,px1*.9),[3,6])
  line([{x:0,z:96},{x:0,z:-560}],'#e9eeee',max(.15,px1*.9),[3,6])
  line([{x:480,z:96},{x:480,z:-560}],'#e9eeee',max(.15,px1*.9),[3,6])
  for(const r of rims)line(r,'#f3f5f2',max(.2,px1*.8))
  for(const r of dividers)line(r,'#e9eeee',max(.15,px1*.9),[6,12])
  for(const r of stops)rect(r,'#f4f6f3')
 }
 for(const r of houses)rect(r,'#11191c')
 for(const r of houses)if(near(r[0],r[1],30)){x.fillStyle='#45525a';x.fillRect(r[0]-r[2]/2+.6,r[1]-r[3]/2+.6,r[2]-1.2,r[3]-1.2)}
 x.fillStyle='#11191c';x.fillRect(14.5-1,-471-1,15,70);x.fillStyle='#7b5a4a';x.fillRect(14.5,-471,13,68)
 x.fillStyle='#5f4b3d';x.fillRect(379,157.5,18,13)
 x.fillStyle='#c9bfa8';x.beginPath();x.arc(4,134,big?6:3,0,2*PI);x.fill()
 if(!big)for(const [u,v] of trees)if(near(u,v)){x.fillStyle='#35603d';x.beginPath();x.arc(u,v,2.6,0,2*PI);x.fill()}
 for(const b of bridges){x.save();x.translate(b.x,b.z);x.rotate(b.a);x.fillStyle='#9a988f';x.fillRect(-33,-4.5,66,9);x.restore()}
 line(route,'#f7cd46',big?max(5,4/zoom):max(2.4,4/zoom),[])
 x.setTransform(1,0,0,1,0,0)
 const dot=(u,v,r,color)=>{x.beginPath();x.arc(u,v,r,0,PI*2);x.fillStyle=color;x.fill()}
 const font=(n,wt=600)=>x.font=wt+' '+n+'px Barlow, sans-serif'
 function label(text,px,pz,rot,size){
  const [u,v]=pt(px,pz)
  if(u<-40||v<-20||u>w+40||v>h+20)return
  let r=rot-angle-PI/2
  while(r>PI/2)r-=PI;while(r<-PI/2)r+=PI
  x.save();x.translate(u,v);x.rotate(r);font(size);x.textAlign='center';x.textBaseline='middle'
  x.lineWidth=size*.32;x.strokeStyle='#101a1dcc';x.strokeText(text,0,0);x.fillStyle='#e8ecea';x.fillText(text,0,0);x.restore()
 }
 function shield(text,px,pz,size){
  const [u,v]=pt(px,pz)
  if(u<0||v<0||u>w||v>h)return
  font(size,700);const tw=x.measureText(text).width+size*.9
  x.fillStyle='#1d4f9c';x.strokeStyle='#fff';x.lineWidth=size*.12
  x.beginPath();x.roundRect(u-tw/2,v-size*.75,tw,size*1.5,size*.3);x.fill();x.stroke()
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(text,u,v+1)
 }
 if(large){
  if(big){
   for(const [i,t] of rows.entries())if(i>0)label(rNames[i],-100,-t,PI/2,19)
   font(32);x.textAlign='center'
   for(const [a,b,t] of [[150,-60,'Stadtmitte'],[75,-560,'Hauptbahnhof'],[555,-1250,'Darmstadt Nord']]){
    const [u,v]=pt(a,b);x.lineWidth=7;x.strokeStyle='#142328';x.strokeText(t,u,v);x.fillStyle='#f0f3f5';x.fillText(t,u,v)
   }
   shield('A 672',0,-900,26);shield('A 5',30,-1700,26);shield('A 5',480,-1500,26)
  }
  font(30,700);x.textAlign='left';x.fillStyle='#e8ecea';x.fillText('N ↑',26,46)
  const m=big?500:100,bar=m*zoom;x.fillRect(w-36-bar,h-26,bar,5);font(26);x.textAlign='right';x.fillText(m+' m',w-36,h-40)
 }
 if(!big){
  const size=large?29:16.5*k,q=large?2:k
  const clamp=(v,a,b)=>max(a,Math.min(b,v)),boxes=[]
  const spots=[]
  for(const [i,t] of rows.entries())for(let j=1;j<cols.length;j++)for(const f of [.5,.22,.78])spots.push([rNames[i],cols[j-1]+(cols[j]-cols[j-1])*f,-t,PI/2,abs(cz+t)<9])
  for(const [i,t] of cols.entries())if(t!==480)for(let j=1;j<rows.length;j++)for(const f of [.5,.22,.78])spots.push([cNames[i],t,-rows[j-1]-(rows[j]-rows[j-1])*f,0,abs(cx-t)<9])
  font(size);const used=new Set
  for(const [name,u0,v0,rot,own] of spots.map(o=>[...o,Math.hypot(...pt(o[1],o[2]).map((v,i)=>v-(i?oy:w/2)))]).sort((p,q)=>p[5]-q[5])){
   if(used.has(name)||own&&!large)continue
   const [u,v]=pt(u0,v0),r=rot-angle-PI/2,tw=x.measureText(name).width+8,bw=abs(cos(r))*tw+abs(sin(r))*size,bh=abs(sin(r))*tw+abs(cos(r))*size
   if(u-bw/2<4||v-bh/2<4||u+bw/2>w-4||v+bh/2>h-4||boxes.some(([p,q,m,n])=>abs(p-u)<(m+bw)/2&&abs(q-v)<(n+bh)/2))continue
   const [ax,ay]=pt(c.x,c.z);if(abs(ax-u)<bw/2+16&&abs(ay-v)<bh/2+16)continue
   boxes.push([u,v,bw,bh]);used.add(name);label(name,u0,v0,rot,size)
  }
  if(c.street?.h>=560){const s=clamp(c.street.s+90,600,end-600),l=lanes(s),p=axis(s,l.width+l.extra+14);shield(s<1100?'A 672':'A 5',p.x,p.z,12*q)}
  for(const p of poles)if(near(p.x,p.z)){const [u,v]=pt(p.x,p.z);dot(u,v,4.2*q,'#0b1316');dot(u,v,3*q,{green:'#66eaaf',amber:'#ffc433',red:'#f46153'}[phase(p.junction,p.vert,c.time)])}
  for(const t of c.flow.cars)if(near(t.x,t.z)){
   const [u,v]=pt(t.x,t.z)
   x.save();x.translate(u,v);x.rotate((t.a||0)-angle);x.fillStyle='#0b1316';x.fillRect(-1.3*zoom-1,-2.4*zoom-1,2.6*zoom+2,4.8*zoom+2);x.fillStyle='#d7e1e4';x.fillRect(-1.3*zoom,-2.4*zoom,2.6*zoom,4.8*zoom);x.restore()
  }
 }
 x.save();x.translate(...pt(c.x,c.z));x.rotate(c.a-angle);x.scale(big?1.3:large?1.6:k*.85,big?1.3:large?1.6:k*.85)
 x.beginPath();x.moveTo(0,-17);x.lineTo(12,13);x.lineTo(0,8);x.lineTo(-12,13);x.closePath();x.lineWidth=4;x.strokeStyle='#101926';x.stroke();x.fillStyle='#fff';x.fill();x.restore()
}
let parks,rails
const hex=(n,f)=>'#'+[16,8,0].map(b=>Math.round((n>>b&255)*f).toString(16).padStart(2,'0')).join('')
function local(canvas,c){
 const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height,k=w/300,zoom=1.45*k
 const C=cos(c.a),S=sin(c.a),oy=.66*h,reach=max(w,h)/zoom
 if(!parks){
  parks=new Path2D();for(const g of town.green){g.forEach(([u,v],i)=>i?parks.lineTo(u,v):parks.moveTo(u,v));parks.closePath()}
  rails=new Path2D();for(const t of town.tracks)t.forEach(([u,v],i)=>i?rails.lineTo(u,v):rails.moveTo(u,v))
 }
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#26332f';x.fillRect(0,0,w,h)
 x.setTransform(C*zoom,-S*zoom,S*zoom,C*zoom,w*.5-(c.x*C+c.z*S)*zoom,oy-(c.z*C-c.x*S)*zoom)
 x.fillStyle='#284531';x.fill(parks)
 x.lineCap=x.lineJoin='round'
 const seen=[]
 for(const r of streets)if(abs(r.x-c.x)<reach+r.len&&abs(r.z-c.z)<reach+r.len)seen.push(r)
 x.strokeStyle='#4b5753'
 for(const r of seen){x.lineWidth=2*r.w+(r.fast?2:6);x.beginPath();x.moveTo(r.x,r.z);x.lineTo(r.u,r.v);x.stroke()}
 x.strokeStyle='#131d20'
 for(const r of seen){x.lineWidth=2*r.w+1.2;x.beginPath();x.moveTo(r.x,r.z);x.lineTo(r.u,r.v);x.stroke()}
 for(const r of seen){x.strokeStyle=r.fast?'#7d8a91':'#636e73';x.lineWidth=2*r.w;x.beginPath();x.moveTo(r.x,r.z);x.lineTo(r.u,r.v);x.stroke()}
 x.setLineDash([3,7]);x.strokeStyle='#dfe5e2b0';x.lineWidth=.9/zoom+.12
 for(const r of seen)if(!r.one&&r.n>1){x.beginPath();x.moveTo(r.x,r.z);x.lineTo(r.u,r.v);x.stroke()}
 x.strokeStyle='#5d625e';x.lineWidth=1.5;x.stroke(rails);x.setLineDash([2.5,2.5]);x.strokeStyle='#c9ccc4';x.lineWidth=.7;x.stroke(rails);x.setLineDash([])
 nearby(c.x,c.z,reach,o=>{
  if(!o.path){
   const g=geometry(o);o.path=new Path2D()
   for(const r of g.roofs){r.forEach(([u,v],i)=>i?o.path.lineTo(u,v):o.path.moveTo(u,v));o.path.closePath()}
   o.tone=hex(roofColor(o),.72)
  }
  x.fillStyle=o.tone;x.fill(o.path)
 })
 x.lineWidth=.35;x.strokeStyle='#0f171a66'
 nearby(c.x,c.z,reach,o=>o.path&&x.stroke(o.path))
 x.fillStyle='#3c6a42'
 for(const [u,v,s] of town.trees)if(abs(u-c.x)<reach&&abs(v-c.z)<reach){x.beginPath();x.arc(u,v,s*.28,0,2*PI);x.fill()}
 if(c.route){x.beginPath();for(const p of c.route.pts)x.lineTo(p.x,p.z);x.strokeStyle='#3fa9ff';x.lineWidth=max(3,5/zoom);x.stroke();const e=c.route.pts.at(-1);x.beginPath();x.arc(e.x,e.z,max(4,7/zoom),0,2*PI);x.fillStyle='#ff5a4f';x.fill()}
 else{const run=town.runs[0]
 x.beginPath();for(const [u,v] of run)x.lineTo(u,v);x.strokeStyle='#f7cd46';x.lineWidth=max(2.2,3.6/zoom);x.stroke()}
 x.setTransform(1,0,0,1,0,0)
 const pt=(u,v)=>{const dx=u-c.x,dz=v-c.z;return [w*.5+(dx*C+dz*S)*zoom,oy+(dz*C-dx*S)*zoom]}
 for(const t of lamps){const [u,v]=pt(t.x,t.z);if(u<0||v<0||u>w||v>h)continue;x.beginPath();x.arc(u,v,4.2*k,0,2*PI);x.fillStyle='#0b1316';x.fill();x.beginPath();x.arc(u,v,3*k,0,2*PI);x.fillStyle={green:'#66eaaf',amber:'#ffc433',red:'#f46153'}[lightColor(t,c.time)];x.fill()}
 for(const t of c.flow.cars){
  const [u,v]=pt(t.x,t.z);if(u<0||v<0||u>w||v>h)continue
  x.save();x.translate(u,v);x.rotate((t.a||0)-c.a);x.fillStyle='#0b1316';x.fillRect(-1.3*zoom-1,-2.4*zoom-1,2.6*zoom+2,4.8*zoom+2);x.fillStyle='#d7e1e4';x.fillRect(-1.3*zoom,-2.4*zoom,2.6*zoom,4.8*zoom);x.restore()
 }
 const spots=[],own=nearest(c.x,c.z).r?.name
 for(const r of seen)if(r.len>14&&!r.fast&&r.name!==own)for(const f of r.len>60?[.5,.25,.75]:[.5]){
  const [u,v]=pt(r.x+(r.u-r.x)*f,r.z+(r.v-r.z)*f)
  if(u>0&&v>0&&u<w&&v<h)spots.push([r.name,u,v,r.a,Math.hypot(u-w/2,v-oy)])
 }
 const boxes=[],size=15.5*k,used=new Set
 x.font='600 '+size+'px Barlow, sans-serif';x.textAlign='center';x.textBaseline='middle'
 for(const [name,u,v,a] of spots.sort((p,q)=>p[4]-q[4])){
  if(used.has(name))continue
  let r=a-c.a-PI/2;while(r>PI/2)r-=PI;while(r<-PI/2)r+=PI
  const tw=x.measureText(name).width+8,bw=abs(cos(r))*tw+abs(sin(r))*size,bh=abs(sin(r))*tw+abs(cos(r))*size
  if(u-bw/2<4||v-bh/2<4||u+bw/2>w-4||v+bh/2>h-4||abs(u-w/2)<bw/2+16&&abs(v-oy)<bh/2+16)continue
  if(boxes.some(([p,q,m,n])=>abs(p-u)<(m+bw)/2&&abs(q-v)<(n+bh)/2))continue
  boxes.push([u,v,bw,bh]);used.add(name);if(boxes.length>5)break
  x.save();x.translate(u,v);x.rotate(r);x.lineWidth=size*.32;x.strokeStyle='#101a1dcc';x.strokeText(name,0,0);x.fillStyle='#eef1ee';x.fillText(name,0,0);x.restore()
 }
 x.save();x.translate(w*.5,oy);x.scale(k*.85,k*.85)
 x.beginPath();x.moveTo(0,-18);x.lineTo(13,14);x.lineTo(0,8);x.lineTo(-13,14);x.closePath();x.lineWidth=4;x.strokeStyle='#122327';x.stroke();x.fillStyle='#fff';x.fill();x.restore()
}
