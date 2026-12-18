import assert from 'node:assert/strict'
import {paths,rooms,roomByID,ranks,allQuestions,check,mask} from '../docs/rooms.js'
const three=s=>assert.equal(String(s).split('|').length,3,s)
const qs=allQuestions()
assert.equal(new Set(qs.map(q=>q.id)).size,qs.length)
assert.deepEqual(paths.flatMap(p=>p.rooms).sort(),rooms.map(r=>r.id).sort())
for(const p of paths){three(p.title);three(p.lead);for(const id of p.rooms)assert(roomByID.get(id))}
for(const [,name] of ranks)three(name)
assert(ranks.every((r,i)=>!i||r[0]>ranks[i-1][0]))
for(const r of rooms){
 for(const s of [r.title,...r.goals,r.case.title,...r.case.story,...r.case.ask,...r.case.note])three(s)
 assert(r.reading.length&&r.reading.every(([a,b])=>a&&/^https:\/\//.test(b)))
 assert(r.terms.length>=3&&r.terms.every(([de,tr])=>de&&tr.split('|').length===2))
 assert(r.case.ask.length===r.case.note.length,r.id)
 for(const k of r.tasks){
  for(const s of [k.title,...k.body,...(k.tip?[k.tip]:[])])three(s)
  assert(k.qs.length>=1)
 }
}
for(const q of qs){
 three(q.q);three(q.h);if(q.f)three(q.f);if(q.u&&q.u.includes('|'))three(q.u)
 assert(check(q,q.a[0]),q.id)
 for(const form of (q.f||q.a[0]).split('|'))assert(check(q,form),q.id+' '+form)
 if(q.n!==undefined){
  assert(check(q,q.a[0].replace('.',',')+' '+(q.u||'').split('|')[0]),q.id)
  assert(!check(q,String(Number(q.a[0])+q.n+1)),q.id)
 }else assert(!check(q,'xyz'),q.id)
 assert(!check(q,'')&&!check(q,'   ')&&!check(q,null),q.id)
 assert(!/[A-Za-z0-9]/.test(mask(q.f||q.a[0])),q.id)
}
assert(check(qs.find(q=>q.id==='vorfahrt.0.0'),'Le Policier'))
assert(check(qs.find(q=>q.id==='vorfahrt.0.2'),'Rechts-vor-Links'))
assert(check(qs.find(q=>q.id==='autobahn.1.1'),'1+2'))
assert(!check(qs.find(q=>q.id==='autobahn.1.1'),'2 et 3'))
assert(check(qs.find(q=>q.id==='autobahn.1.2'),'Reissverschlussverfahren'))
assert(check(qs.find(q=>q.id==='promille.0.1'),'0,5 ‰'))
assert(!check(qs.find(q=>q.id==='promille.0.1'),'0,8'))
console.log('PASS',paths.length,'paths,',rooms.length,'rooms,',rooms.reduce((n,r)=>n+r.tasks.length,0),'tasks,',qs.length,'typed answers and',rooms.length,'case studies in three languages')
