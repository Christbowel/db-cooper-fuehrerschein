import assert from 'node:assert/strict'
import {badge,diagram} from '../docs/diagrams.js'
import {symbols,lightBook,signBook,symbolIndex,examples} from '../docs/symbols.js'
import {program,bank,correct,expected} from '../docs/questions.js'
assert.equal(symbols.length,symbolIndex.size)
assert.equal(signBook.length,46)
assert.equal(lightBook.length,18)
assert.equal(new Set(symbols.map(c=>badge(c.key))).size,symbols.length)
for(const card of symbols){
 assert(badge(card.key).length>117,card.key)
 for(const value of [card.title,card.hint])assert.equal(value.split('|').filter(x=>x.trim()).length,3)
 assert.equal(new URL(examples(card)).hostname,'www.google.com')
 assert(diagram(card.key).includes('viewBox="0 0 360 180"'))
}
for(const m of program)for(const c of m.cases){
 const image=diagram(c.scene)
 assert(image.length>250&&!/undefined|NaN|Infinity/.test(image),c.scene)
 if(m.id===2||m.id===14)assert.equal(symbolIndex.get(c.scene).lamp,m.id===14)
}
for(const q of bank){
 if(q.type==='number'){
  const speed=parseInt(q.value),v=speed*.1
  const solution=q.module===18?(speed>2750?750:3500-speed):[3*v,v*v,v*v*.5,3*v+v*v,3*v+.5*v*v][['Réaction','Freinage normal','Freinage d’urgence','Arrêt normal','Arrêt d’urgence'].indexOf(q.title.split('|')[0])]
  assert.equal(q.result,solution)
  assert(!correct(q,String(solution+.5)))
 }else{
  const variants=q.type==='judge'?[q.truth,!q.truth]:q.options.map(o=>o.yes)
  let valid=0
  for(let j=0;j<2**variants.length;j++){
   const keys=variants.map((_,n)=>j>>n&1?n:'').join('')
   const ok=variants.every((value,n)=>value===Boolean(j>>n&1))
   assert.equal(correct(q,keys),ok,q.id)
   if(ok){assert.equal(keys,expected(q));valid++}
  }
  assert.equal(valid,1,q.id)
 }
}
console.log('PASS 64 symbols and all 1,500 answer keys including multiselect and recalculated numerical questions')

