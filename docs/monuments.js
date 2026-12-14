import {ground} from './terrain.js'
const {cos,sin,PI}=Math
export const monuments=[]
function site(x,z,angle,name){
 const c=cos(angle),s=sin(angle),h=ground(x,z),faces=[]
 monuments.push({x,z,name,faces})
 const point=(u,v,y)=>[x+c*u-s*v,z+s*u+c*v,h+y]
 function surface(p,color,skin=0){faces.push({p:p.map(t=>point(...t)),color,skin})}
 function box(a,b,y,w,d,l,color){
  const u=w/2,v=d/2
  const p=[[a-u,b-v],[a+u,b-v],[a+u,b+v],[a-u,b+v]]
  for(let i=0;i<4;i++){const A=p[i],B=p[(i+1)%4]
   surface([[...A,y],[...B,y],[...B,y+l],[...A,y+l]],color)
  }
  surface(p.map(t=>[...t,y+l]),color)
 }
 function turn(a,b,profile,color,n=16){
  for(let j=1;j<profile.length;j++){
   const [low,r]=profile[j-1],[high,R]=profile[j]
   for(let i=0;i<n;i++){
    const t=i*2*PI/n,f=(i+1)*2*PI/n
    surface([[a+r*cos(t),b+r*sin(t),low],[a+r*cos(f),b+r*sin(f),low],[a+R*cos(f),b+R*sin(f),high],[a+R*cos(t),b+R*sin(t),high]],color)
   }
  }
 }
 return {box,surface,turn}
}
const brick=0x86503a,stone=0xc4b49a,lime=0xe6d9bb,slate=0x445456,glass=0x303d46,gold=0xe6b34b
{
 const {box,surface}=site(566.5,1245,-.227,'Hochzeitsturm')
 box(0,0,-1.7,13.4,11.1,10.6,stone)
 box(0,0,8.85,13.8,11.5,.65,lime)
 box(0,0,9.45,12.25,9.72,29.3,brick)
 // Banded courses, shaded corners and bronze detailing below the crown.
 for(let j=0;j<20;j++){
  const y=9.8+1.4*j
  surface([[-6.125,-4.88,y],[6.125,-4.88,y],[6.125,-4.88,y+.075],[-6.125,-4.88,y+.075]],0x684338)
 }
 for(let side of [-1,1]){
  box(6.03*side,0,9.45,.24,9.8,28.58,0x714635)
  box(4.84*side,-5.58,-.2,1.56,.54,9.26,0xb7a58d)
 }
 box(0,-5.87,5.08,4.35,.61,.27,0x685447)
 for(let d=-2;d<=2;d++)box(d*.8,-5.93,6.1,.38,.16,1.43,0x846e55)
 box(0,-5.62,0,4,.2,5.92,0x353639)
 box(0,-5.75,5.7,5.4,.28,2.1,0x9e8770)
 for(let [side,y] of [[-1,18],[1,28]]){
  box(3.21*side,-4.91,y,5.98,.16,2.35,glass)
  box(6.16*side,-2.61,y,.18,4.7,2.35,glass)
  for(let i=0;i<7;i++)box((.4+i*.94)*side,-5.01,y,.1,.11,2.35,stone)
  box(3.2*side,-5.04,y-.12,6.1,.32,.19,stone)
 }
 box(0,0,37.98,12.66,10.05,.44,lime)
 for(const y of [10.4,14.4,22,32.8,37.4])box(0,0,y,12.48,9.88,.124,0x584037)
 for(const x of [-5.7,5.7])box(x,-4.99,10,.21,.18,27.5,0xab724f)
 for(let j=-4;j<=4;j++)box(j*1.16,-5.7,.1,.79,.24,4.92,0x423e3d)
 for(let i=-2;i<=2;i++){
  const u=i*2.445,high=47.1-Math.abs(i)*2.46
  box(u,0,38.4,2.435,9.72,high-38.4,0x514541)
  for(let q of [-1,1]){
   box(u,4.91*q,38.43,1.56,.14,high-39.1,0x202c34)
   box(u,5*q,38.4,.12,.12,high-39.05,0xbb9367)
  }
  for(let j=0;j<10;j++){
   const a=j*PI/10,b=(j+1)*PI/10,x=u+cos(a)*1.21,X=u+cos(b)*1.21,y=high+sin(a)*1.21,Y=high+sin(b)*1.21
   surface([[x,-4.86,y],[x,4.86,y],[X,4.86,Y],[X,-4.86,Y]],slate)
   for(let d of [-4.86,4.86])surface([[x,d,high],[X,d,high],[X,d,Y],[x,d,y]],0x59483f)
  }
 }
 for(let i=-3;i<=3;i++)box(i*1.6,-4.91,33.7,1.1,.15,2.97,glass)
}
{
 const {box,turn}=site(92.8,85.15,-.21,'Ludwigsmonument')
 for(let j=0;j<4;j++)box(0,0,j*.31-.41,12-j,12-j,.72,stone)
 box(0,0,1.1,6.25,6.25,5.3,0x978576)
 box(0,0,6.2,7.11,7.11,.8,stone)
 turn(0,0,[[7,2.9],[7.8,2.68],[8.2,2.23],[31,1.88],[31.7,2.56],[32.3,2.6],[32.5,3],[32.9,3],[33,1.38],[34.6,1.3]],0xa39585,20)
 for(let i=0;i<20;i++)box(cos(i*PI*.1)*2.9,sin(i*PI*.1)*2.9,32.9,.1,.1,1.02,glass)
 turn(0,0,[[33.92,3],[34.01,3]],glass,20)
 turn(0,0,[[34.55,1.04],[36.3,.73],[37.56,.78],[38,.31],[38.5,.48],[39.18,.27]],0x3c514d,9)
}
{
 const {turn,box}=site(69.4,265,0,'Weißer Turm')
 turn(0,0,[[-1,3.2],[1,3.1],[21,3],[21.5,3.35],[22,3.3],[27,3.15]],0xeaddc1)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  box(3*cos(a),3*sin(a),23,.75,.75,2.5,0x4f524c)
 }
 turn(0,0,[[26.8,3.75],[28.8,2.12],[30.4,1.53],[31.3,1.1],[34,1.1],[34.9,1.62],[36.3,1.25],[38.8,.12]],slate)
 turn(0,0,[[38.7,.1],[39.6,.1]],gold,8)
}
{
 const {turn,box}=site(492.8,1220.8,-.23,'Russische Kapelle')
 for(let [a,b,y,r] of [[0,0,12,2.55],[-3.4,-5.4,9,.98],[3.4,-5.4,9,.98],[0,-7.3,11,1.25]]){
  turn(a,b,[[y-3,r*.77],[y+1,r*.77],[y+1.45,r*.87]],lime,12)
  turn(a,b,[[y+1.4,r*.76],[y+1.7,r],[y+2.55,r*1.05],[y+3.45,r*.76],[y+3.9+r*.5,r*.22],[y+4.25+r*.5,.07]],gold)
  box(a,b,y+4.2+r*.5,.11,.11,1.58,gold);box(a,b,y+5.25+r*.5,.9,.13,.11,gold)
 }
}
{
 const {box,surface}=site(65,-1356.3,-.081,'Darmstadt Hbf')
 box(0,-3.15,-1,25,6,20.7,0x964f37)
 surface([[-12.4,.02,-.35],[12.4,.02,-.35],[12.4,.02,19.65],[-12.4,.02,19.65]],0xffffff,9)
 box(0,.3,4.1,25,2.4,.19,0x425754)
 for(let i=-2;i<=2;i++)box(5.83*i,1.3,0,.12,.12,4.1,glass)
}
{
 const {turn,box}=site(-439,165,-.2,'St. Ludwig')
 turn(0,0,[[13,19.2],[15,19.6],[19,19.2],[24.6,17],[29.5,12],[32.8,6],[33.5,2.4]],0x5c6468,32)
 turn(0,0,[[33.4,2.4],[34.9,2.4],[35.2,0]],stone)
}

