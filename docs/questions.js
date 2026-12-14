import {syllabus} from './syllabus.js'
export function shuffle(items,rng=Math.random){
 const a=items.slice()
 for(let n=a.length-1;n>0;n--){const j=Math.floor(rng()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
 return a
}
function seeded(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const formulae=['Réaction|Reaction distance|Reaktionsweg','Freinage normal|Normal braking distance|Bremsweg','Freinage d’urgence|Emergency braking distance|Gefahrbremsweg','Arrêt normal|Normal stopping distance|Anhalteweg','Arrêt d’urgence|Emergency stopping distance|Anhalteweg bei Gefahrbremsung']
function maths(x,f){
 const r=3*x,b=x*x
 return {type:'number',scene:'gap',ref:'D',title:formulae[f],value:x*10+' km/h',unit:'m',result:[r,b,b/2,r+b,r+b/2][f],why:[x+' × 3',x+'²',x+'² ÷ 2',x+' × 3 + '+x+'²',x+' × 3 + '+x+'² ÷ 2'][f]}
}
function limit(car){
 return {type:'number',scene:'trailer',ref:'B',title:'Masse maximale autorisée de la remorque la plus lourde permise par le seul permis B standard, hors contraintes techniques. Masse autorisée du tracteur|Largest trailer maximum authorised mass under standard B alone, ignoring technical limits. Tow vehicle authorised mass|Größte zulässige Gesamtmasse des Anhängers mit Klasse B allein, ohne technische Grenzen. Zulässige Masse des Zugfahrzeugs',value:car+' kg',unit:'kg',result:Math.max(750,3500-car),why:'max(750, 3 500 − '+car+')'}
}
function build(chunk,index){
 const [head,intro,...rows]=chunk.trim().split('\n')
 const [cfg,...labels]=head.split('|'),[size,lesson,scene]=cfg.split(' '),id=index+1,rng=seeded(id*98107)
 const cases=rows.map((row,i)=>{
  const [,ref,scene,cue,yes,no]=row.match(/^(\S+) (\S+) (.+?)~(.+?)~(.+)$/)
  return {i,ref,scene,cue,yes,no}
 })
 const items=[],add=q=>{
  const ix=items.length
  items.push({...q,ix,id:id+'-'+ix,module:id,points:[2,3,4,5][(ix+id)%4],special:[11,12,13,14,18,25,26,28].includes(id)})
 }
 for(const c of cases)add({type:'one',c,options:shuffle([{c,yes:true},{c,yes:false}],rng)})
 const n=items.length,extras=[]
 if(id===7)for(let x=1;x<=13;x++)for(let f=0;f<5;f++)extras.push(maths(x,f))
 if(id===18)for(let j=1200;j<=3500;j+=50)extras.push(limit(j))
 if(id===2)for(const c of cases){
  const pair=shuffle(cases.filter(x=>x!==c),rng).slice(0,2)
  extras.push({type:'match',c,options:shuffle([c,...pair],rng).map(x=>({c:x,yes:x===c}))})
 }
 if(id<=18)for(const c of cases)extras.push({type:'judge',c,truth:rng()<.5})
 // Combine independent situations. Never count reordering the same set of
 // statements or translating a question as another exercise.
 const mixes=[]
 function extend(group,first){
  if(group.length>=2){
   for(let bits=1;bits<2**group.length;bits++)mixes.push({type:'many',options:group.map((c,i)=>({c,yes:!!(bits&(1<<i))}))})
  }
  if(group.length<3)for(let i=first;i<n;i++)extend([...group,cases[i]],i+1)
 }
 extend([],0)
 const pool=shuffle(mixes,rng)
 const mixed=shuffle([...extras,...pool.slice(0,Number(size)-n-extras.length)],rng)
 for(const q of mixed)add(q)
 return {id,title:labels.join('|'),lesson:Number(lesson),scene,intro,cases,items,core:items.slice(0,Math.min(n+3,items.length))}
}
export const program=syllabus.split('#').slice(1).map(build)
export const bank=program.flatMap(m=>m.items)
export const byID=new Map(bank.map(q=>[q.id,q]))
export function expected(q){
 if(q.type==='number')return String(q.result)
 if(q.type==='judge')return q.truth?'0':'1'
 return q.options.map((o,i)=>o.yes?i:'').join('')
}
export function correct(q,a){
 if(a==null||a==='')return false
 if(q.type==='number')return /^\d+(?:[.,]\d+)?$/.test(a)&&Number(a.replace(',','.'))===q.result
 return a===expected(q)
}
export function exam(rng=Math.random){
 const result=[],used=new Set()
 // Independent practice weighting, 73 + 37 points. Vary chapter order
 // and avoid a second simple question about the same underlying case.
 for(const [special,counts] of [[false,[3,5,8,4]],[true,[1,3,4,2]]]){
  const pool=shuffle(bank.filter(q=>q.special===special),rng)
  counts.forEach((count,i)=>{
   for(let j=0;j<count;j++){
    const q=pool.find(q=>q.points===i+2&&!used.has(q.c||q))
    used.add(q.c||q);result.push(q)
   }
  })
 }
 return shuffle(result,rng)
}
export function score(items,answers){
 const errors=items.filter(q=>!correct(q,answers[q.id])),points=errors.reduce((s,q)=>s+q.points,0),double=errors.filter(q=>q.points===5).length>=2
 return {errors,points,double,pass:points<=10&&!double}
}
export function record(log,q,ok,confidence=1,now=Date.now()){
 const old=log[q.id]||{},run=ok?(old.run||0)+1:0
 const days=confidence===0?1:([1,3,7,14,30][Math.min(4,run-1)]||1)
 log[q.id]={ok,run,miss:(old.miss||0)+Number(!ok),due:now+(ok?days*86400000:600000),tries:(old.tries||0)+1}
}
export function mastered(m,log){return m.core.every(q=>log[q.id]?.ok)}
export function due(log,now=Date.now()){return bank.filter(q=>log[q.id]?.due<=now).sort((a,b)=>log[a.id].due-log[b.id].due)}

