import {discussions} from '../docs/discussion.js'
import assert from 'node:assert/strict'
import {bank,byID,correct,expected,program,exam,score,record,mastered,due} from '../docs/questions.js'
import {diagram,badge} from '../docs/diagrams.js'
import {assessment} from '../docs/assessment.js'
assert.equal(bank.length,1500)
assert.equal(byID.size,1500)
assert.equal(program.length,28)
assert.equal(program.flatMap(m=>m.cases).length,215)
const forms=new Set(),variants=new Set()
for(const m of program){
 const [idx,situation,reason]=discussions[m.id-1]
 assert(m.cases[idx])
 for(const field of [situation,reason])assert.equal(field.split('|').filter(Boolean).length,3)
 const log={}
 assert(!mastered(m,log))
 for(const c of m.cases){
  for(const field of [m.intro,m.title,c.yes,c.no,...(m.id===2?[]:[c.cue])]){
   assert.equal(field.split('|').filter(Boolean).length,3,field)
  }
  assert(!diagram(c.scene).includes('undefined'))
  if(m.id===2||m.id===14)assert(badge(c.scene).length>110,c.scene)
 }
 for(const q of m.items){
  forms.add(q.type)
  const canon=[m.id,q.type,q.c?.i,q.title,q.value,q.options?.map(o=>[o.c.i,o.yes]).sort()]
  variants.add(JSON.stringify(canon))
  const a=expected(q)
  assert(a.length&&correct(q,a))
  assert(!correct(q,'')&&!correct(q,null))
  if(q.type==='number')assert(correct(q,a.replace('.',',')))
  if(q.type==='many')assert(!correct(q,a.slice(1)))
  record(log,q,true,2,0)
 }
 assert(mastered(m,log))
 assert.equal(due(log,86399999).length,0)
 assert.equal(due(log,86400000).length,m.items.length)
 record(log,m.core[0],false,1,1)
 assert(!mastered(m,log))
 assert.equal(due(log,600001).length,1)
}
assert.equal(variants.size,1500)
for(let i=0;i<120;i++){
 const test=exam()
 assert.equal(new Set(test).size,30)
 assert.equal(test.filter(q=>q.special).length,10)
 assert.equal(test.reduce((s,q)=>s+q.points,0),110)
 const run=weights=>{
  const a=Object.fromEntries(test.map(q=>[q.id,expected(q)]))
  for(const w of weights)delete a[test.find(q=>q.points===w&&a[q.id]).id]
  return score(test,a)
 }
 assert(run([]).pass&&run([4,4,2]).pass)
 assert(!run([4,4,3]).pass&&!run([5,5]).pass)
 assert.equal(score(test,{}).points,110)
}
const mem=new Map([['embraye-v1','[0,14,15,19,20,-1]']])
const store={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}
let a=assessment(store)
assert.deepEqual([...a.guided],[1,15,16,20])
assert.equal(a.solo.size,0)
mem.clear();a=assessment(store)
for(let lesson=1;lesson<=20;lesson++){
 const c={lesson,done:false,error:'',stalls:0}
 a.tutorial(lesson);a.start(c,true)
 assert(!c.independent&&!a.finish(c))
 c.done=true
 assert(a.finish(c)&&!a.solo.has(lesson))
 a.start(c,true);assert(c.independent)
 a.assist(c);a.finish(c);assert(!a.solo.has(lesson))
 a.start(c,true);c.error='failure';assert(!a.finish(c));c.error=''
 if(lesson===1){c.stalls=1;a.check(c,0);assert(c.error&&!a.finish(c));c.stalls=0;c.error='';c.done=true}
 a.start(c,true)
 assert(a.finish(c)&&a.solo.has(lesson))
 a=assessment(store)
 assert.equal(a.solo.size,lesson)
}
console.log('PASS',forms.size,'formats, 1500 exercises, 120 exams, 20 solo validations, saved state and V10 import')
