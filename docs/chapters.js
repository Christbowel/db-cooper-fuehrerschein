import c1 from './chapter01.js'
import c2 from './chapter02.js'
import c3 from './chapter03.js'
import c4 from './chapter04.js'
import c5 from './chapter05.js'
import c6 from './chapter06.js'
import c7 from './chapter07.js'
import c8 from './chapter08.js'
import c9 from './chapter09.js'
import c10 from './chapter10.js'
import c11 from './chapter11.js'
import c12 from './chapter12.js'
import c13 from './chapter13.js'
import c14 from './chapter14.js'
import {junctions} from './junction.js'

function parse(text){
 const lines=text.trim().split('\n').map(l=>l.trim()).filter(Boolean)
 const [n,...name]=lines[0].split('|'),id=Number(n)
 const ch={id,title:name.join('|'),goals:[],sections:[],items:[]}
 let sec=null,q=null
 for(const line of lines.slice(1)){
  const tag=line.slice(0,line.indexOf(' ')),body=line.slice(tag.length+1)
  if(tag==='>')ch.goals.push(body)
  else if(tag==='##'){sec={i:ch.sections.length,title:body,text:[],items:[]};ch.sections.push(sec);q=null}
  else if(tag==='.')sec.text.push({kind:'p',s:body})
  else if(tag==='!')sec.text.push({kind:'key',s:body})
  else if(tag==='?'){
   const m=body.match(/^(\S+) (\d)(?: \[(\S+)\])? (.+)$/)
   q={id:id+'.'+(ch.items.length+1),chapter:id,section:sec.i,ref:m[1],points:+m[2],art:m[3]||'',stem:m[4],options:[],type:'choice'}
   ch.items.push(q);sec.items.push(q)
  }
  else if(tag==='+'||tag==='-')q.options.push({s:body,yes:tag==='+'})
  else if(tag==='='){const [v,...u]=body.split(' ');q.type='number';q.result=Number(v.replace(',','.'));q.unit=u.join(' ')}
  else if(tag===':')q.why=body
  else throw new Error('ligne '+line)
 }
 return ch
}

export const chapters=[c1,c2,c3,c4,c5,c6,c7,c8,c9,c10,c11,c12,c13,c14].map(parse)
function attach(ch,i,q){q.chapter=ch.id;q.section=i;ch.items.push(q);ch.sections[i].items.push(q)}
for(const j of junctions)attach(chapters[4],chapters[4].sections.length-1,{...j,id:'5.v'+j.n,ref:'1.3.01',points:5})

const kinds=['Distance de réaction|Reaction distance|Reaktionsweg','Distance de freinage normale|Normal braking distance|Bremsweg','Distance de freinage d’urgence|Emergency braking distance|Gefahrbremsweg','Distance d’arrêt normale|Normal stopping distance|Anhalteweg','Distance d’arrêt en freinage d’urgence|Stopping distance with emergency braking|Anhalteweg bei Gefahrbremsung']
const stop=chapters[7],lane=stop.sections.findIndex(s=>s.title.startsWith('Distance d’arrêt'))
for(const v of [30,40,50,60,70,80,90,100,120,130])kinds.forEach((k,f)=>{
 const x=v/10,r=3*x,b=x*x
 attach(stop,lane,{id:'8.d'+v+'.'+f,type:'number',ref:'1.1.05',points:3,unit:'m',result:[r,b,b/2,r+b,r+b/2][f],
  stem:[0,1,2].map(n=>k.split('|')[n]+[' à ',' at ',' bei '][n]+v+' km/h'+[', en mètres ?',', in metres?',' in Metern?'][n]).join('|'),
  why:Array(3).fill([x+' × 3',x+'²',x+'² ÷ 2',x+' × 3 + '+x+'²',x+' × 3 + '+x+'² ÷ 2'][f]+' = '+String([r,b,b/2,r+b,r+b/2][f]).replace('.',',')+' m').join('|')})
})

const tow=chapters[13],hitch=tow.sections.findIndex(s=>s.title.startsWith('Remorque'))
const classes=['B|B|B','B avec code 96|B with code 96|B mit Schlüsselzahl 96','BE|BE|BE']
let k=0
for(const car of [1300,1600,1900,2200,2500,2800])for(const trailer of [700,1000,1300,1600,2000]){
 const sum=car+trailer,need=trailer<=750||sum<=3500?0:sum<=4250?1:2
 attach(tow,hitch,{id:'14.t'+(++k),type:'choice',ref:'2.6.01',points:3,
  stem:'Voiture : '+car+' kg de masse maximale autorisée. Remorque : '+trailer+' kg. Quel permis faut-il au minimum ?|Car: '+car+' kg maximum permitted mass. Trailer: '+trailer+' kg. Which licence is needed at least?|Zugfahrzeug '+car+' kg zulässige Gesamtmasse, Anhänger '+trailer+' kg. Welche Fahrerlaubnis ist mindestens nötig?',
  options:classes.map((s,i)=>({s,yes:i===need})),
  why:car+' + '+trailer+' = '+sum+' kg|'+car+' + '+trailer+' = '+sum+' kg|'+car+' + '+trailer+' = '+sum+' kg'})
}

export const items=chapters.flatMap(c=>c.items)
export const byId=new Map(items.map(q=>[q.id,q]))
export const basic=q=>!q.ref.startsWith('2.')

export function answerKey(q){
 if(q.type==='number')return String(q.result)
 return q.options.map((o,i)=>o.yes?i:'').join('')
}
export function isRight(q,a){
 if(a==null||a==='')return false
 if(q.type==='number')return /^\d+(?:[.,]\d+)?$/.test(a)&&Number(a.replace(',','.'))===q.result
 return a===answerKey(q)
}

const day=86400000,gaps=[0,day,3*day,7*day,16*day,35*day]
export function remember(log,q,ok,now=Date.now()){
 const old=log[q.id]||{l:0,due:0,n:0,miss:0}
 let l=old.l,due=old.due
 if(!ok){l=0;due=now+600000}
 else if(l===0||!old.ok||now>=old.due){l=Math.max(1,Math.min(5,l+1));due=now+gaps[l]}
 log[q.id]={l,ok,n:old.n+1,miss:old.miss+Number(!ok),due,at:now}
}
export const known=(log,q)=>!!log[q.id]?.ok
export const solid=(log,q)=>log[q.id]?.ok&&log[q.id].l>=3
export function share(log,list,test=known){return list.length?list.filter(q=>test(log,q)).length/list.length:0}
export function dueNow(log,now=Date.now()){
 return items.filter(q=>log[q.id]&&log[q.id].due<=now).sort((a,b)=>log[a.id].due-log[b.id].due)
}
export function session(log,current,rng=Math.random,now=Date.now()){
 const review=dueNow(log,now).slice(0,25)
 const fresh=current.items.filter(q=>!log[q.id]).slice(0,Math.max(5,30-review.length))
 return mix([...review,...fresh],rng)
}
export function mix(list,rng=Math.random){
 const a=list.slice()
 for(let n=a.length-1;n>0;n--){const j=Math.floor(rng()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
 return a
}
export function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}

const plan={basic:[3,5,8,4],extra:[1,3,4,2]}
export function mock(rng=Math.random){
 const out=[]
 for(const [key,counts] of Object.entries(plan)){
  const pool=mix(items.filter(q=>basic(q)===(key==='basic')),rng),used=new Set(),taken=new Set()
  const group=q=>q.chapter+'.'+q.section+(q.junction?'.v':'')
  const pick=test=>{const q=pool.find(q=>!taken.has(q)&&test(q));if(q){taken.add(q);used.add(group(q));out.push(q)}return q}
  counts.forEach((count,k)=>{
   for(let n=0;n<count;n++)pick(q=>q.points===k+2&&!used.has(group(q)))||pick(q=>q.points===k+2)||pick(q=>!used.has(group(q)))||pick(()=>true)
  })
 }
 return mix(out,rng)
}
export function grade(list,answers){
 const errors=list.filter(q=>!isRight(q,answers[q.id])),points=errors.reduce((s,q)=>s+q.points,0)
 const double=errors.filter(q=>q.points===5).length>=2
 return {errors,points,double,pass:points<=10&&!double}
}
export function readiness(log,history){
 const per=chapters.map(c=>({c,known:share(log,c.items),solid:share(log,c.items,solid)}))
 const last=history.slice(0,5),streak=last.length===5&&last.every(h=>h.pass)
 const ready=per.every(p=>p.known>=.9)&&streak
 return {per,known:share(log,items),solid:share(log,items,solid),streak,last,ready}
}
