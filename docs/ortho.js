import {aerial} from './terrain.js'
import {monuments} from './monuments.js'
let photo
export function atlasLoad(){
 if(!photo){photo=new Image();photo.src='./darmstadt.webp'}
 return photo
}
export function underlay(ctx,X,Z,scale){
 const image=atlasLoad()
 if(!image.width)return
 const w=ctx.canvas.width,h=ctx.canvas.height
 const [x,y]=aerial(X,Z),[xx,xy]=aerial(X+1,Z),[zx,zy]=aerial(X,Z+1)
 const d=(xx-x)*(zy-y)-(xy-y)*(zx-x)
 const a=-(xy-y)/d*scale,b=-(zy-y)/d*scale,c=(xx-x)/d*scale,e=(zx-x)/d*scale
 ctx.save();ctx.globalAlpha=.87
 ctx.transform(a,b,c,e,w/2-x*a-y*c,h/2-x*b-y*e)
 ctx.drawImage(image,0,0,6000,2600);ctx.restore()
 ctx.fillStyle='#0c192944';ctx.fillRect(0,0,w,h)
}
export function annotate(ctx,point,c,zoom){
 const w=ctx.canvas.width,h=ctx.canvas.height,rects=[]
 const [x0,y0]=point(c.x,c.z)
 rects.push([x0-18,y0-20,x0+18,y0+19])
 ctx.save();ctx.textBaseline='middle'
 function name(x,z,s,colour='#fafaf5',prefer=1){
  const [u,v]=point(x,z)
  if(u<5||v<4||u>w-8||v>h-9)return
  ctx.font='600 21px Barlow, sans-serif'
  const width=ctx.measureText(s).width+18
  for(let dy of [-16,-49,17,-80,48]){
   const y=v+dy
   for(let dx of [prefer,-prefer]){
    const x=dx>0?u+12:u-width-12
    if(x<6||y<8||x+width>w-4||y+31>h-4||rects.some(([a,b,k,l])=>a<x+width+4&&k+4>x&&b<y+35&&l+4>y))continue
    rects.push([x,y,x+width,y+32])
    ctx.strokeStyle=colour;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(dx>0?x:x+width,y+16);ctx.stroke()
    ctx.fillStyle='#101820ed';ctx.beginPath();ctx.roundRect(x,y,width,32,7);ctx.fill()
    ctx.fillStyle=colour;ctx.beginPath();ctx.arc(u,v,4,0,6.29);ctx.fill();ctx.fillText(s,x+9,y+15);return
   }
  }
 }
 if(!zoom){
  name(567,1245,'Mathildenhöhe','#ffe38a',-1)
  name(179,363,'Schloss','#ffe38a')
  name(93,85,'Luisenplatz','#ffe38a',-1)
  name(65,-1357,'Hauptbahnhof','#ffe38a',-1)
  name(-388,-2200,'A 672');name(-690,-3470,'A 5')
  name(-114,-950,'Rheinstraße')
 }else{
  const marks=[...monuments,{x:148,z:373,name:'Residenzschloss'},{x:334,z:255,name:'Landesmuseum'},{x:12,z:426,name:'Altes Rathaus'},{x:-65,z:461,name:'Stadtkirche'}]
  for(let t of marks)name(t.x,t.z,t.name,'#ffde72')
  name(306,29,'Mathildenplatz');name(38,424,'Marktplatz')
  name(112,-1266,'Goebelstraße');name(325,555,'Alexanderstraße')
  name(-220,-1390,'Rheinstraße');name(-484,-2416,'A 672')
 }
 ctx.font='bold 20px Barlow, sans-serif';ctx.fillStyle='white'
 ctx.shadowColor='black';ctx.shadowBlur=6;ctx.fillText('N',18,25);ctx.beginPath();ctx.moveTo(46,12);ctx.lineTo(39,34);ctx.lineTo(46,30);ctx.lineTo(53,34);ctx.fill()
 ctx.fillText(zoom?'100 m':'500 m',20,h-33)
 ctx.fillRect(20,h-18,zoom?94:77,3)
 ctx.restore()
}
