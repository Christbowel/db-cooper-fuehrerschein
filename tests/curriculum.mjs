import assert from 'node:assert/strict'
import {outline,covered,percentage} from '../docs/curriculum.js'
import {byID} from '../docs/questions.js'
import {furtherSources} from '../docs/sources.js'
const sections=['1:abc','2:abc','3:abcdef','4:abc','5:','6:ab','7:abc','8:abcdefg','9:abcdefg','10:abcd','11:abcdefgh','12:abcdef','B1:abc','B2:abcdefghi']
const expected=sections.flatMap(v=>{
 const [n,letters]=v.split(':')
 return letters?[...letters].map(k=>n+k):[n]
})
assert.deepEqual(outline.map(r=>r.code),expected)
for(const r of outline){
 assert(r.items.length)
 for(const q of r.items){
  assert.equal(q,byID.get(q.id))
  assert.equal(q.type,'one')
  assert(q.c.yes&&q.c.no&&q.c.ref)
  if(q.module>18&&!/^(\d+[a-z]?|A[123]|C)$/.test(q.c.ref))assert(furtherSources[q.c.ref]?.[1].startsWith('https://'),q.c.ref)
 }
 for(const v of [r.topic,r.gap].filter(Boolean))assert.equal(v.split('|').filter(Boolean).length,3)
}
assert.equal(covered.length,60)
assert.equal(percentage,'92.3')
assert.deepEqual(outline.filter(r=>r.gap).map(r=>r.code),['3d','3e','10d','12b','B2h'])
console.log('PASS references to base cases for each of the 53 general and 12 class B topics')
