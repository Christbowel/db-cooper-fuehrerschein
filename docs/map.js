import {plan} from './geo.js'
import {rows,cols,axis,end,controls,phase} from './stadt.js'
export function drawMap(canvas,c,large=false){
 if(c.real)return plan(canvas,c,large)
 const x=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 x.fillStyle='#17282a';x.fillRect(0,0,w,h)
 x.fillStyle='#233939'
 for(let i=0;i<w;i+=36)for(let j=0;j<h;j+=36)x.fillRect(i,j,1.8,1.8)
 const zoom=large?(w-66)/2250:(c.street?.h>550?.53:.74)
 const angle=large?Math.PI/2:c.a
 const cos=Math.cos(angle),sin=Math.sin(angle)
 const cx=large?140:c.x,cz=large?-955:c.z
 function pt(px,pz){
  const dx=px-cx,dz=pz-cz
  return [w*.5+(dx*cos+dz*sin)*zoom,(large?.5:.63)*h+(dz*cos-dx*sin)*zoom]
 }
 const dot=(u,v,r,color)=>{x.beginPath();x.arc(u,v,r,0,Math.PI*2);x.fillStyle=color;x.fill()}
 function stroke(points,color,thick){
  x.strokeStyle=color;x.lineWidth=thick;x.lineJoin='round';x.lineCap='round';x.beginPath()
  for(let p of points)x.lineTo(...pt(p.x,p.z))
  x.stroke()
 }
 if(large){
  x.fillStyle='#263f3b';x.fillRect(135,148,487,145)
  x.font='600 20px Barlow, sans-serif';x.fillStyle='#afbfb7';x.fillText('N ↑',28,40)
  for(let i=1;i<rows.length;i++)for(let j=1;j<cols.length;j++){
   const [u,v]=pt(cols[j],-rows[i]),[u2,v2]=pt(cols[j-1],-rows[i-1])
   x.fillStyle='#2e4247';x.fillRect(u+7,v+7,u2-u-14,v2-v-14)
  }
 }
 const pts=[]
 for(let i=-100;i<end+100;i+=14)pts.push(axis(i))
 for(let i=0;i<2;i++){
  const color=i?'#70828c':'#081116',wt=i?8:12
  for(let t of cols)stroke([{x:t,z:100},{x:t,z:-510}],color,wt)
  for(let t of rows)stroke([{x:-200,z:-t},{x:480,z:-t}],color,wt)
  stroke(pts,i?'#f7cd46':color,i?7:13)
 }
 if(!large){
  for(const s of controls)if(s.light)dot(...pt(s.x,s.z),5,{green:'#66eaaf',amber:'#ffc433',red:'#f46153'}[phase(s,Math.abs(cos)>.7,c.time)])
  for(const t of c.flow.cars)dot(...pt(t.x,t.z),3,'#dbe5e7')
 }else{
  x.font='600 25px Barlow, sans-serif';x.textAlign='center';x.fillStyle='#f0f3f5'
  for(const [a,b,t,j] of [[0,0,'Stadtmitte',119],[190,-473,'Hauptbahnhof',-26],[0,-940,'A 672',45],[0,-1600,'A 5',45],[480,-1400,'Darmstadt Nord',-27]]){
   const [u,v]=pt(a,b);if(t==='Hauptbahnhof')dot(u,v,6,'#a8c8f4')
   const left=t==='Hauptbahnhof'?-30:0
   x.strokeStyle='#142328';x.lineWidth=7;x.strokeText(t,u+left,v+j);x.fillStyle='#f0f3f5';x.fillText(t,u+left,v+j)
  }
 }
 x.save();x.translate(...pt(c.x,c.z));x.rotate(c.a-angle)
 x.beginPath();x.moveTo(0,-17);x.lineTo(12,13);x.lineTo(0,8);x.lineTo(-12,13);x.closePath();x.lineWidth=4;x.strokeStyle='#101926';x.stroke();x.fillStyle='#fff';x.fill();x.restore()
}
