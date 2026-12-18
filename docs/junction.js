const ang={in:[-80,10,100,190],out:[-100,-10,80,170]}
const exitOf=(arm,turn)=>(arm+[1,2,3][turn])%4
const names=['la voiture bleue|the blue car|den blauen Pkw','la voiture verte|the green car|den grünen Pkw','la voiture rouge|the red car|den roten Pkw']
const short=['bleue|blue|blau','verte|green|grün','rouge|red|rot']
const colors=['#2f6fd6','#2fa56a','#d8413a']
const moves=['tourne à droite|turns right|biegt rechts ab','va tout droit|goes straight on|fährt geradeaus','tourne à gauche|turns left|biegt links ab']

function inside(a,b,x){
 const n=v=>((v%360)+360)%360,lo=n(a),hi=n(b),y=n(x)
 return lo<hi?y>lo&&y<hi:y>lo||y<hi
}
function crosses(p,q){
 if(exitOf(p.arm,p.turn)===exitOf(q.arm,q.turn))return true
 const a=ang.in[p.arm],b=ang.out[exitOf(p.arm,p.turn)],c=ang.in[q.arm],d=ang.out[exitOf(q.arm,q.turn)]
 return inside(a,b,c)!==inside(a,b,d)
}
function yields(p,q,major){
 const mp=major.includes(p.arm),mq=major.includes(q.arm)
 if(major.length&&mp!==mq)return !mp
 const rel=(q.arm-p.arm+4)%4
 if(rel===2)return p.turn===2&&q.turn!==2
 if(major.length)return false
 return rel===1
}
export function solve(cars,major){
 const wait=cars.map(()=>new Set())
 cars.forEach((p,i)=>cars.forEach((q,j)=>{if(i!==j&&crosses(p,q)&&yields(p,q,major))wait[i].add(j)}))
 const order=[],left=new Set(cars.map((_,i)=>i))
 while(left.size){
  const free=[...left].filter(i=>[...wait[i]].every(j=>!left.has(j)))
  if(!free.length)return {wait,order:null}
  order.push(free);free.forEach(i=>left.delete(i))
 }
 return {wait,order}
}

function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const signs=[
 {major:[],me:'',name:'sans panneau|no signs|ohne Verkehrszeichen'},
 {major:[1,3],me:'205',other:'306',name:'cédez le passage|give way|Vorfahrt gewähren'},
 {major:[1,3],me:'206',other:'306',name:'stop|stop|Halt'},
 {major:[0,2],me:'306',other:'205',name:'route prioritaire|priority road|Vorfahrtstraße'},
 {major:[0,2],me:'301',other:'205',name:'priorité au prochain carrefour|priority at next junction|Vorfahrt an der nächsten Kreuzung'}
]

function car(x,y,a,c,turn,me){
 const blink=turn===1?'':'<circle cx="'+(turn===0?7:-7)+'" cy="-12" r="2.6" fill="#ffb21a"/>'
 return '<g transform="translate('+x+' '+y+') rotate('+a+')"><rect x="-8" y="-14" width="16" height="28" rx="4" fill="'+c+'" stroke="#10191f" stroke-width="1.5"/><rect x="-6" y="-8" width="12" height="7" rx="2" fill="#cfe3f2"/>'+blink+(me?'<text y="9" font-size="7" text-anchor="middle" fill="#10191f" font-weight="700">ICH</text>':'')+'</g>'
}
function arrow(arm,turn){
 const r=[[18,60],[60,-18],[-18,-60],[-60,18]][arm],rot=[0,-90,180,90][arm]
 const d=['M0 0 V-22 Q0-30 8-30 H18','M0 0 V-40','M0 0 V-22 Q0-30 -8-30 H-18'][turn]
 const tip=['M14-34 L20-30 L14-26','M-4-36 L0-42 L4-36','M-14-34 L-20-30 L-14-26'][turn]
 return '<g transform="translate('+(100+r[0])+' '+(100+r[1])+') rotate('+rot+')" stroke="#10191f" stroke-width="2.4" fill="none" stroke-dasharray="4 3" opacity=".75"><path d="'+d+'"/><path d="'+tip+'" stroke-dasharray="none"/></g>'
}
function plate(arm,code){
 if(!code)return ''
 const [x,y]=[[128,150],[150,72],[72,50],[50,128]][arm]
 const body=code==='205'?'<path d="M-9-6H9L0 9Z" fill="#fff" stroke="#da263a" stroke-width="3"/>':
  code==='206'?'<path d="M-4-9H4L9-4V4L4 9H-4L-9 4V-4Z" fill="#da263a"/><text y="2.5" font-size="5" fill="#fff" text-anchor="middle" font-weight="700">STOP</text>':
  code==='306'?'<path d="M0-9 9 0 0 9-9 0Z" fill="#fff" stroke="#10191f"/><path d="M0-6 6 0 0 6-6 0Z" fill="#ffd21a"/>':
  '<path d="M0-9 10 8H-10Z" fill="#fff" stroke="#da263a" stroke-width="3"/><path d="M0-2V6M-3 2H3" stroke="#10191f" stroke-width="1.6"/>'
 return '<g transform="translate('+x+' '+y+')">'+body+'</g>'
}
export function picture(j){
 const road='#4a5764',mark='#e6ecec'
 const pos=[[109,168,0],[168,91,-90],[91,32,180],[32,109,90]]
 let s='<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="200" height="200" fill="#2b4a3f"/>'+
  '<rect x="78" y="0" width="44" height="200" fill="'+road+'"/><rect x="0" y="78" width="200" height="44" fill="'+road+'"/>'
 for(const [x1,y1,x2,y2] of [[100,0,100,74],[100,126,100,200],[0,100,74,100],[126,100,200,100]])s+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="'+mark+'" stroke-width="1.6" stroke-dasharray="8 6"/>'
 if(j.major.length)for(const a of [0,1,2,3])if(!j.major.includes(a)){
  const l=[[78,124,122,124],[124,78,124,122],[78,76,122,76],[76,78,76,122]][a]
  s+='<path d="M'+l[0]+' '+l[1]+'L'+l[2]+' '+l[3]+'" stroke="'+mark+'" stroke-width="2.4" stroke-dasharray="4 3"/>'
 }
 j.cars.forEach((c,i)=>{const [x,y,a]=pos[c.arm];s+=arrow(c.arm,c.turn)+car(x,y,a,i?colors[c.color]:'#f2c230',c.turn,!i)})
 if(j.major.length)for(const a of [0,1,2,3])s+=plate(a,j.major.includes(a)===j.major.includes(0)?j.signs.me:j.signs.other)
 return s+'</svg>'
}

const pick=(s,k)=>s.split('|')[k]
const tri=f=>[0,1,2].map(f).join('|')
const mine=['je tourne à droite|I turn right|ich biege rechts ab','je vais tout droit|I go straight on|ich fahre geradeaus','je tourne à gauche|I turn left|ich biege links ab']
const lead=['Carrefour|Junction|Kreuzung','Moi (jaune)|Me (yellow)|Ich (gelb)','Autres|Others|Andere','Comment dois-je me comporter ?|How must I behave?|Wie verhalte ich mich richtig?']
function make(n,rng){
 for(let tries=0;tries<200;tries++){
  const sg=signs[Math.floor(rng()*signs.length)],count=1+Math.floor(rng()*3)
  const arms=[1,2,3].sort(()=>rng()-.5).slice(0,count).sort()
  const cars=[{arm:0,turn:Math.floor(rng()*3)},...arms.map((arm,k)=>({arm,turn:Math.floor(rng()*3),color:k}))]
  const {wait,order}=solve(cars,sg.major)
  if(!order)continue
  const others=cars.slice(1)
  const options=others.map((c,k)=>({s:tri(k2=>pick('Je dois laisser passer |I must let |Ich muss ',k2)+pick(names[c.color],k2)+pick(' d’abord| go first| durchfahren lassen',k2)),yes:wait[0].has(k+1)}))
  const free={s:'Je peux passer sans attendre|I may go without waiting|Ich darf fahren, ohne zu warten',yes:wait[0].size===0}
  if(options.length<3)options.push(free)
  else if(!options.some(o=>o.yes))options[Math.floor(rng()*3)]=free
  const stem=tri(k=>pick(lead[0],k)+' : '+pick(sg.name,k)+'. '+pick(lead[1],k)+' : '+pick(mine[cars[0].turn],k)+'. '+pick(lead[2],k)+' : '+others.map(c=>pick(short[c.color],k)+' '+pick(moves[c.turn],k)).join(', ')+'. '+pick(lead[3],k)).replace(/ : /g,(m,i,all)=>all.startsWith('Car')?' : ':': ')
  const why=tri(k=>order.map((g,x)=>(x+1)+'. '+g.map(i=>i?pick(short[cars[i].color],k):pick('moi|me|ich',k)).join(' + ')).join('   '))
  return {n,junction:true,type:'choice',major:sg.major,signs:sg,cars,stem,options,why,order}
 }
}

export const junctions=[]
const rng=random(424242),seen=new Set()
for(let n=1;junctions.length<120&&n<2000;n++){
 const j=make(junctions.length+1,rng)
 const key=j&&j.signs.name+j.cars.map(c=>c.arm+'-'+c.turn).join(',')
 if(j&&!seen.has(key)){seen.add(key);junctions.push(j)}
}
