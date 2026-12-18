import {steering} from './steering.js'
import {clamp} from './sim.js'
const {cos,sin}=Math
const P=Math.PI,tau=P*2,accent='#ffd440'
function linear(c,y,b,...cols){
 const g=c.createLinearGradient(0,y,0,b);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g
}
function line(c,a,b,d,e,color,l=1){
 c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineWidth=l;c.stroke()
}
function rect(c,x,y,w,h,r,fill,stroke,l=1){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
}
function circle(c,x,y,r,fill,stroke,l=1){
 c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()
 if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke()}
}
function txt(c,t,x,y,size,color='#fff',weight=700){
 c.fillStyle=color;c.font=weight+' '+size+'px Barlow, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)
}
function path(c,d,fill,stroke,l=1){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.stroke(p)}
}
function leather(c){
 let b=document.createElement('canvas');b.width=b.height=180
 const x=b.getContext('2d');const z=x.createImageData(180,180)
 for(let i=0;i<z.data.length;i+=4){
  const k=Math.random()>.5?0:255;z.data[i]=z.data[i+1]=z.data[i+2]=k;z.data[i+3]=Math.random()**2*29
 }
 x.putImageData(z,0,0);return c.createPattern(b,'repeat')
}
function rim(c,profile){
 // Grained leather, machined inserts and recessed centre boss
 const texture=leather(c)
 const chrome=linear(c,-105,230,'#616977','#ecf0f3','#727a82','#343a43','#b7c3d2','#292d35')
 const leatherG=linear(c,-284,84,'#42464a','#272b31','#11151b','#1c2127','#090c11')
 c.save()
 let g=c.createRadialGradient(0,0,237,0,0,300)
 ;['#07090e','#14181e','#303339','#22252b','#0e1016','#080a0c'].forEach((col,i)=>g.addColorStop(i/5,col))
 c.lineWidth=57;c.strokeStyle=g;c.beginPath();c.arc(0,0,267,0,tau);c.stroke()
 c.strokeStyle=texture;c.stroke()
 c.beginPath();c.arc(0,0,293,3.44,6.1);c.lineWidth=2;c.strokeStyle='#d5dad74a';c.stroke()
 c.strokeStyle='#05070b';c.lineWidth=3;c.beginPath();c.arc(0,0,246,0,tau);c.stroke()
 c.setLineDash([5,4]);c.strokeStyle='#beb8a2';c.lineWidth=1.5;c.stroke();c.setLineDash([])
 for(let rot of [-.84,.84,-1.92,1.92]){
  c.save();c.rotate(rot);line(c,0,-295,0,-239,'#08090e',5);line(c,3,-293,3,-240,'#48494b',1.5);c.restore()
 }
 c.save();c.beginPath();c.arc(0,0,266,4.675,4.75);c.strokeStyle=profile?.color||'#e7ba32';c.lineWidth=55;c.stroke();c.restore()
 path(c,'M -257 -33 Q-220 -19 -155 -22 L -70 -33 L68 -33 L160 -22 Q235 -19 257 -33 L263 49 Q150 45 93 86 L54 256 L-54 256 L-93 86 Q-145 52 -261 49 Z',leatherG,'#06080b',4)
 path(c,'M-259 24 L -95 40 L -38 206 L 38 206 L95 40 L259 24 L248 51 L110 77 L53 246 L-53 246 L-110 77 L-248 51 Z',chrome)
 for(let k of [-1,1]){
  c.save();c.scale(k,1)
  path(c,'M113 -21 L235 -26 L226 25 L122 39 Z','#080b11','#454b53',2)
  rect(c,159,-14,31,34,6,linear(c,-17,23,'#878d93','#2e353c','#525b64','#090d11'),'#767f89',1)
  for(let i=-9;i<19;i+=4)line(c,162,i,187,i,'#0c0f13')
  txt(c,'−',139,6,18,'#d7e2ea');txt(c,'+',209,2,18,'#d7e2ea')
  c.restore()
 }
 const hub='M-105 -41 Q-93 -71 0 -71 Q96 -71 105 -41 Q119 13 83 92 Q52 137 0 142 Q-54 137 -83 92 Q-120 12 -105 -41'
 path(c,hub,linear(c,-70,135,'#393c42','#15181d','#13161b','#090b0f'),'#08090c',5)
 path(c,hub,texture,'#ffffff2e',2)
 circle(c,0,16,40,'#06070a',chrome,4);circle(c,0,16,34,'#1c2026','#52555b',1)
 const badge=['VW','OPEL','TOYOTA','GR','AUDI','MB','BMW','M3','SLK','R8','911','F430'][profile?.id||0]
 circle(c,0,16,30,profile?.color||'#164781','#f4f4f491',1)
 circle(c,0,16,24,'#0c111bd9')
 txt(c,badge,0,15,badge.length>4?10:badge.length>3?15:badge.length>2?19:23,'#fafcfc',800)
 txt(c,'AIRBAG',0,83,10,'#636875')
 c.restore()
}
// Type de combiné, éclairage, surpiqûres, garnissage, ventilation
const designs=[
 ['twin','#74bdff','#368ade','alloy','slat'],
 ['twin','#ffac54','#fa7919','piano','round'],
 ['central','#52d6f6','#b0c9d5','alloy','slat'],
 ['twin','#ff5e43','#d92530','suede','slat'],
 ['display','#ff5438','#b9bec9','alloy','round'],
 ['twin','#96c7ff','#f2d8a7','wood','round'],
 ['twin','#ff9039','#e09d58','wood','slat'],
 ['display','#5daaff','#cd3032','carbon','slat'],
 ['twin','#ffe2c0','#aaa69c','alloy','round'],
 ['central','#ff4338','#e32d27','carbon','round'],
 ['five','#ffd32c','#e8c377','suede','slat'],
 ['five','#ffdf32','#ed2016','carbon','round']
]
const wheels=[]
function loadRim(canvas,profile,ctx,callback){
 const id=profile.id,k=id>>2
 const paint=()=>{
  if(canvas.activeCar!==id)return
  const image=wheels[k],u=id%2,v=(id>>1)%2,q=image.width/2
  ctx.clearRect(-301,-301,602,602)
  ctx.drawImage(image,u*q+1,v*q+1,q-2,q-2,-299,-299,598,598)
  callback?.()
 }
 canvas.activeCar=id
 if(!wheels[k]){
  let img=wheels[k]=new Image
  img.src='./wheel'+k+'.webp'
 }
 const img=wheels[k]
 if(img.complete&&img.naturalWidth)paint()
 else{
  // Only used while decoding the chosen photo or if the network is down.
  ctx.clearRect(-301,-301,602,602);rim(ctx,profile)
  if(img.addEventListener)img.addEventListener('load',paint,{once:true})
  else img.onload=paint
 }
}
const metalTone=c=>linear(c,-86,68,'#45494d','#d5dce1','#737982','#222831','#cbd1d7','#444954')
function vents(c,p){
 const [type,accent,trim,mt,shape]=designs[p.id]
 const bar=mt==='wood'?['#331911','#804533','#492317','#24140d']:mt==='alloy'?['#33373d','#adbac4','#61696f','#171b20']:['#07090e','#363940','#111519','#030508']
 const g=linear(c,-159,-39,...bar)
 for(let f of [-1,1]){
  c.save();c.scale(f,1)
  path(c,'M259 -139 Q548 -174 1020 -141 L1020 15 Q556 -25 256 -40 Z',g,'#111419',4)
  c.beginPath();c.moveTo(251,-155);c.quadraticCurveTo(560,-198,1010,-160)
  c.strokeStyle=trim;c.setLineDash([6,3]);c.lineWidth=1.5;c.stroke();c.setLineDash([])
  c.save();c.beginPath();c.rect(302,-134,730,88);c.clip()
  if(mt==='wood'){
   for(let i=0;i<42;i++){c.beginPath();c.moveTo(301,-132+i*2);c.quadraticCurveTo(502+70*sin(i),-178+2*i+6*cos(i*.4),877,-105+i*2);c.lineWidth=1.4;c.strokeStyle=i%2?'#ffb07133':'#14050366';c.stroke()}
  }else if(mt==='carbon'){
   c.lineWidth=3.5;c.strokeStyle='#05070a82';c.setLineDash([7,7])
   for(let i=284;i<975;i+=4){c.lineDashOffset=i/4%2?7:0;line(c,i,-45,i+60,-135,'#01020488',3)}
  }
  c.restore()
  c.shadowBlur=10;c.shadowColor=accent
  line(c,295,-44,941,-37,accent,2);c.shadowBlur=0
  if(shape==='round'){
   for(let i=0;i<(f===1?2:1);i++){
    c.save();c.translate(360+i*126,-99)
    circle(c,0,0,61,'#13151a','#080b10',4);circle(c,0,0,54,'#13161b',metalTone(c),8)
    for(let j=0;j<12;j++){c.rotate(P/6);path(c,'M-3 -49 Q4 -25 12 0 L6 6 L-9 -48Z',i%2?'#848689':'#6d7278','#11161b')}
    circle(c,0,0,18,'#181b21',metalTone(c),5);circle(c,0,0,10,'#393b41','#18191d',2)
    c.restore()
   }
  }else{
   rect(c,303,-134,208,85,11,'#090d12',metalTone(c),4)
   for(let y=-122;y< -55;y+=11){line(c,311,y,503,y,'#2c3036',6);line(c,311,y-2,503,y-2,'#676b70',1)}
   rect(c,381,-105,49,22,4,'#1b2025','#04060b',1.8);rect(c,381,-104,49,6,2,'#c7ccd2')
  }
  c.restore()
 }
 if(p.id===10||p.id===8){
  circle(c,418,-200,45,'#13161c','#696e72',3)
  for(let i=0;i<12;i++)line(c,418+cos(i*P/6)*31,-200+sin(i*P/6)*31,418+cos(i*P/6)*36,-200+sin(i*P/6)*36,'white',2)
  line(c,418,-200,398,-212,'#eee',3);line(c,418,-200,444,-216,'#eee',2)
 }
}
function buildCluster(c,p){
 const [type,accent,trim]=designs[p.id],race=p.id===11||p.id===10
 const disks=[]
 function dial(x,y,r,rev,face=false){
  const max=rev?(p.line>7800?10:8):(p.power>1.55?320:240)
  const ink=face?'#131419':'#f9fcff',dark=face?'#111619':'#080a0c',classic=p.id===6
  disks.push({x,y,r,max,rev})
  c.save();c.translate(x,y);c.scale(r/88,r/88)
  circle(c,0,0,89,dark,'#030507',4)
  circle(c,0,0,84,face?linear(c,-80,80,'#f9ed6c','#ffbe00'):linear(c,-78,78,classic?'#141516':'#252832','#0c0f13','#05070a'),metalTone(c),4)
  if(type==='display'||p.id===2||p.id===9)circle(c,0,0,73,'#161e28',accent,2.4)
  for(let i=0;i<=40;i++){
   const a=P*(.78+1.44*i/40),rr=i%5?70:63,clr=rev&&max*1000*i/40>=p.line-230?'#ff362a':classic?'#ffa571':ink
   line(c,cos(a)*rr,sin(a)*rr,cos(a)*77,sin(a)*77,clr,i%5?1.4:3.3)
   if(i%5===0)txt(c,Math.round(max*i/40),cos(a)*50,sin(a)*50,rev?18:15,clr)
  }
  txt(c,rev?'×1000':'km/h',0,32,12,ink)
  c.restore()
 }
 if(type==='twin'||type==='display'){
  if(type==='display'){
   rect(c,-259,-211,518,188,12,linear(c,-221,-64,'#152131','#070e1c','#0a0e13'),'#66707d',2)
   for(let d of [-1,1])for(let i=0;i<5;i++)line(c,d*(22+i*5),-210,d*(78+i*9),-83,i%2?accent:'#34435a',2)
  }
  const bmw=p.id===6||p.id===7
  dial(-124,-114,75,!bmw);dial(124,-114,75,bmw)
  if(p.id===7)for(let f=0;f<3;f++)line(c,-19+10*f,-216,-28+10*f,-202,['#4ab6ff','#233ba5','#dd1e32'][f],7)
  else txt(c,p.name.toUpperCase(),0,-207,p.name.length>9?10:13,accent,600)
 }else{
  if(race){
   for(let side of [-1,1]){
    circle(c,side*190,-90,45,'#0c1015',metalTone(c),3)
    for(let i=0;i<9;i++){let a=P*(.87+.16*i);line(c,side*190+cos(a)*31,-90+sin(a)*31,side*190+cos(a)*37,-90+sin(a)*37,'#e1e2e4',2)}
    line(c,side*190,-90,side*190-14*side,-117,'#f64a3b',2)
   }
  }
  for(const s of [-1,1])circle(c,s*118,-127,62,linear(c,-190,-72,'#242a33','#030509'),metalTone(c),3)
  dial(0,-153,80,true,race)
  if(p.id===9||p.id===2)for(let s of [-1,1])line(c,s*184,-152,s*215,-110,accent,4)
  txt(c,p.name,0,-184,12,race?'#151519':accent,700)
 }
 return disks
}
function live(c,p,disks,rpm,speed,g,blink,parked,stall){
 const [type,accent]=designs[p.id]
 for(const d of disks){
  c.save();c.translate(d.x,d.y);c.scale(d.r/88,d.r/88)
  const a=P*(.78+1.44*clamp((d.rev?rpm/1000:speed)/d.max))
  c.rotate(a)
  c.shadowColor='#080a1088';c.shadowBlur=3
  path(c,'M-14 -3 L 72 -1 L 72 1 L -14 3 Z',p.id===0?'#64bfff':'#ff4120')
  c.shadowBlur=0;circle(c,0,0,9,'#171a1f','#737781',2);c.restore()
 }
 const side=type==='central'||type==='five',x=side?-115:0,y=side?-144:-174
 txt(c,speed,x,y,speed>=100?37:45,'white',700);txt(c,'km/h',x,y+24,12,'#c2d0db',600)
 const gx=side?115:0,gy=side?-138:-128
 if(side)txt(c,'GEAR',gx,gy-25,12,accent,600)
 else rect(c,-14,gy-15,28,28,6,'#0c0e18',accent,1.3)
 txt(c,g,gx,gy,side?36:23,accent)
 if(parked)txt(c,'(P)',-49,-193,15,'#ff453d')
 if(stall)txt(c,'!',49,-193,18,'#ff6844')
 for(const d of [-1,1]){
  c.save();c.translate(88*d,-197);c.scale(d,1);path(c,'M-9 -3 L0 -3 L0 -8 L10 0 L0 8 L0 3 L-9 3 Z',blink===d||blink===2?'#58ff99':'#384143');c.restore()
 }
}
export function previewCabin(canvas,p){
 if(!canvas)return
 canvas.width=822;canvas.height=420
 const c=canvas.getContext('2d')
 c.fillStyle=linear(c,0,420,'#394250','#101218','#050709');c.fillRect(0,0,822,420)
 c.translate(411,321);c.scale(.98,.98)
 vents(c,p)
 rect(c,-272,-238,544,292,109,'#101216','#34373f',6)
 const set=buildCluster(c,p);live(c,p,set,840,0,'N',0,true,false)
 const wheel=document.createElement('canvas');wheel.width=wheel.height=616
 const q=wheel.getContext('2d');q.translate(308,308)
 let drew=false
 canvas.activeCar=p.id
 const draw=()=>{if(canvas.activeCar===p.id){c.drawImage(wheel,-308,-308);drew=true}}
 loadRim(wheel,p,q,draw)
 if(!drew&&wheels[p.id>>2].complete&&!wheels[p.id>>2].naturalWidth)draw()
}
export function instruments(canvas,steer,main){
 let wheel=null
 try{wheel=steering(steer,main)}catch(err){console.warn(err)}
 const c=canvas.getContext('2d'),rimC=wheel?.ctx||steer.getContext('2d')
 if(!wheel){steer.width=steer.height=1080;rimC.scale(1.8,1.8);rimC.translate(300,300)}
 let profile,disks
 const board=document.createElement('canvas'),b=board.getContext('2d')
 let w,h,r,D,X,Y,last=''
 function setup(){
  if(!profile)return
  steer.activeCar=profile.id
  loadRim(wheel?.skin||steer,profile,rimC,wheel?.update)
  wheel?.update()
  last='';w=innerWidth;h=innerHeight;r=Math.min(devicePixelRatio,1.65)
  const slim=w/h<1.12
  X=w/2;D=slim?Math.min(.82*w,.51*h):Math.min(.484*w,.745*h)
  Y=slim?Math.min(h*.716,h-127-.081*D):h*.896
  const root=document.documentElement.style;root.setProperty('--diam',D+'px');root.setProperty('--wheelY',Y+'px')
  canvas.width=board.width=Math.round(w*r);canvas.height=board.height=Math.round(h*r)
  b.setTransform(r,0,0,r,0,0);c.setTransform(r,0,0,r,0,0)
  const top=slim?Y-D*.392:h*.627
  const t=leather(b)
  b.save()
  b.beginPath();b.moveTo(0,h);b.lineTo(0,top+h*.029);b.quadraticCurveTo(X,top-h*.038,w,top+h*.03);b.lineTo(w,h);b.closePath()
  b.fillStyle=linear(b,top,top+h*.14,'#525357','#323539','#14161b','#17191e','#06080a');b.fill();b.fillStyle=t;b.fill();b.clip()
  for(let i=0;i<2;i++){
   b.save()
   if(i){b.translate(w,0);b.scale(-1,1)}
   b.beginPath();b.moveTo(0,top+44);b.lineTo(X,top+10);b.lineWidth=14;b.strokeStyle='#13171d';b.stroke()
   b.beginPath();b.moveTo(0,top+39);b.lineTo(X,top+5);b.lineWidth=2;b.strokeStyle='#7c838c';b.stroke()
   const y=top+h*.103
   rect(b,-10,y,X*1.03,16,3,linear(b,y,y+16,'#292d34','#848a8f','#384148','#11141a'))
   rect(b,w*.111,top+18,w*.158,15,7,'#1c2026','#474e51')
   for(let j=0;j<3;j++)line(b,w*.113,top+22+j*4,w*.266,top+22+j*4,'#090d0f',2)
   b.restore()
  }
  b.restore()
  // Windshield surround
  for(let i=0;i<2;i++){
   b.save()
   if(i){b.translate(w,0);b.scale(-1,1)}
   b.beginPath();b.moveTo(0,0);b.lineTo(w*.046,0);b.quadraticCurveTo(w*.008,h*.22,-w*.026,h*.43);b.lineTo(0,h*.59);b.lineTo(w*.078,top+37);b.lineTo(0,top+72);b.closePath()
   b.fillStyle=linear(b,0,h*.69,'#080a10','#282a2b','#43454b','#101116');b.fill();b.strokeStyle='#0c0e0e';b.lineWidth=8;b.stroke();b.restore()
  }
  b.save();b.translate(X,Y);b.scale(D/600,D/600)
  vents(b,profile)
  const dash='M-342 100 L-320 -92 Q-297 -245 -171 -249 Q 0 -261 171 -249 Q297 -245 320 -92 L342 100 Z'
  path(b,dash,linear(b,-240,-115,'#494f54','#14181d','#05070d'),'#191c22',5)
  path(b,dash,t);b.setLineDash([4,3]);path(b,'M-291 -123 Q-263 -209 -148 -216 Q 0 -231 148 -216 Q263 -209 291 -123',null,designs[profile.id][2],1.8);b.setLineDash([])
  rect(b,-257,-229,514,272,99,'#08090d','#131619',2)
  for(let dir of [-1,1]){
   b.save();b.scale(dir,1)
   rect(b,186,-69,130,38,10,linear(b,-70,-31,'#151921','#34383e','#0f1117','#08090c'))
   rect(b,269,-72,59,46,9,linear(b,-71,-27,'#272b31','#43444a','#171a20','#020306'),'#0b0c11',2)
   line(b,284,-71,284,-30,'#000',3)
   b.restore()
  }
  disks=buildCluster(b,profile)
  b.restore()
 }
 setup()
 document.fonts.ready.then(setup)
 return function draw(s,mode){
  if(w!==innerWidth||h!==innerHeight||s.car!==profile){profile=s.car;setup()}
  const speed=Math.round(Math.abs(s.v)*3.6),g=s.gear===-1?'R':s.gear||'N',blink=(s.hazard||s.blink)&&s.time%.8<.42?(s.hazard?2:s.blink):0
  if(wheel){if(!mode)wheel.draw(s)}else steer.style.transform='translate(-50%,-50%) perspective(1400px) rotateX(-9deg) rotate('+s.steer*460+'deg)'
  const state=[mode,Math.round(s.rpm/10),speed,blink,g,s.hand,s.run,s.ignition,!!s.crank,s.stall].join()
  if(state===last)return
  last=state;c.clearRect(0,0,w,h)
  if(mode===0){
   c.drawImage(board,0,0,w,h);c.save();c.translate(X,Y);c.scale(D/600,D/600)
   if(s.ignition){
    live(c,profile,disks,s.rpm,speed,g,blink,s.hand,s.stall)
    if(!s.run){
     c.save();c.strokeStyle='#ff5944';c.lineWidth=2
     c.strokeRect(-74,-174,21,12);c.fillStyle='#ff5944'
     c.fillRect(-71,-177,5,3);c.fillRect(-61,-177,5,3)
     txt(c,'−  +',-63,-168,10,'#ff5944')
     path(c,'M49 -174h12v-3h-5v-2h14v2h-5v3h4l7-3 1 2-7 6-4 5H55l-6-5Z','#ff5944')
     circle(c,77,-169,2,'#ff5944')
     c.restore()
    }
   }else{
    rect(c,-250,-225,500,260,89,'rgba(3,6,9,.88)')
    for(const d of disks){
     circle(c,d.x,d.y,d.r,'#11161b55','#8a929735',1.8)
     line(c,d.x,d.y,d.x-d.r*.65,d.y+d.r*.54,'#874442',2.7)
    }
   }
   c.restore()
  }
 }
}
