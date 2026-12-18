import assert from 'node:assert/strict'
import {chapters,items,byId,answerKey,isRight,remember,solid,known,mock,grade,readiness,seeded,basic,session} from '../docs/chapters.js'
import {solve,junctions,picture} from '../docs/junction.js'

assert.equal(chapters.length,14)
const three=s=>typeof s==='string'&&s.split('|').length===3&&s.split('|').every(x=>x.trim())
for(const c of chapters){
 assert.ok(three(c.title),c.id)
 assert.ok(c.goals.length>=2&&c.goals.every(three),c.id)
 for(const s of c.sections){
  assert.ok(three(s.title))
  assert.ok(s.text.length&&s.text.every(x=>three(x.s)),s.title)
 }
}
assert.equal(new Set(items.map(q=>q.id)).size,items.length)
for(const q of items){
 assert.ok(three(q.stem),q.id)
 assert.ok([2,3,4,5].includes(q.points),q.id)
 assert.match(q.ref,/^[12]\.\d/,q.id)
 if(q.type==='number'){
  assert.ok(Number.isFinite(q.result),q.id)
  assert.ok(isRight(q,String(q.result).replace('.',',')),q.id)
  assert.ok(!isRight(q,String(q.result+1)),q.id)
 }else{
  assert.ok(q.options.length>=2&&q.options.length<=3,q.id)
  assert.ok(q.options.every(o=>three(o.s)),q.id)
  assert.ok(q.options.some(o=>o.yes),q.id)
  assert.equal(new Set(q.options.map(o=>o.s)).size,q.options.length,q.id)
  assert.ok(isRight(q,answerKey(q)),q.id)
  if(answerKey(q).length>1)assert.ok(!isRight(q,answerKey(q)[0]),q.id)
 }
 if(q.why)assert.ok(three(q.why),q.id)
}
const written=items.filter(q=>!q.junction&&!/\.[dt]\d/.test(q.id))

const car=(arm,turn)=>({arm,turn})
assert.deepEqual(solve([car(0,1),car(1,1)],[]).order,[[1],[0]])
assert.deepEqual(solve([car(0,1),car(3,1)],[]).order,[[0],[1]])
assert.deepEqual(solve([car(0,2),car(2,1)],[]).order,[[1],[0]])
assert.deepEqual(solve([car(0,2),car(2,2)],[]).order,[[0,1]])
assert.deepEqual(solve([car(0,1),car(1,1)],[1,3]).order,[[1],[0]])
assert.deepEqual(solve([car(0,1),car(3,1)],[0,2]).order,[[0],[1]])
assert.deepEqual(solve([car(0,2),car(2,0)],[0,2]).order,[[1],[0]])
assert.equal(solve([car(0,1),car(1,1),car(2,1),car(3,1)],[]).order,null)
assert.equal(junctions.length,120)
for(const j of junctions){
 assert.ok(j.order)
 assert.ok(picture(j).startsWith('<svg'))
 assert.equal(j.cars.length-1+(j.cars.length<4?1:0)>=j.options.length,true)
}

for(let s=1;s<=40;s++){
 const exam=mock(seeded(s)),pts=exam.reduce((n,q)=>n+q.points,0)
 assert.equal(exam.length,30)
 assert.equal(new Set(exam).size,30)
 assert.equal(exam.filter(basic).length,20)
 assert.ok(pts>=100&&pts<=120,pts)
}
const exam=mock(seeded(9)),all={}
for(const q of exam)all[q.id]=answerKey(q)
assert.equal(grade(exam,all).pass,true)
const fives=exam.filter(q=>q.points===5)
const two={...all};for(const q of fives.slice(0,2))delete two[q.id]
if(fives.length>=2)assert.equal(grade(exam,two).pass,false)

const log={},q=items[0],day=86400000
let now=Date.UTC(2026,0,1)
remember(log,q,true,now);assert.ok(known(log,q)&&!solid(log,q))
remember(log,q,true,now+60000);assert.equal(log[q.id].l,1)
remember(log,q,true,now+=day);remember(log,q,true,now+=3*day);assert.ok(solid(log,q))
remember(log,q,false,now+=day);assert.ok(!known(log,q)&&log[q.id].l===0)
assert.equal(readiness({},[]).ready,false)
const full={};for(const x of items)full[x.id]={l:5,ok:true,due:Infinity}
assert.equal(readiness(full,Array(5).fill({pass:true})).ready,true)
assert.equal(readiness(full,[{pass:false},...Array(4).fill({pass:true})]).ready,false)
assert.ok(session({},chapters[0]).length>=5)

console.log('PASS 14 lessons,',chapters.reduce((n,c)=>n+c.sections.length,0),'sections,',written.length,'written questions,',items.length,'with generated priority, distance and trailer items; real exam layout and spaced mastery')
