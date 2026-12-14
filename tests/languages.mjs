import assert from 'node:assert/strict'
import {tr,setLanguage,installLanguages} from '../docs/language.js'
import {catalog,stages} from '../docs/course.js'
import {guides,inputs,starts} from '../docs/lessons.js'
import {places} from '../docs/stadt.js'
import {moods} from '../docs/weather.js'
import {translations} from '../docs/translations.js'

const rows=[...catalog.flatMap(o=>[o.name,o.task]),...stages,...guides.flat().flatMap(g=>g.slice(0,2)),
 ...Object.values(inputs).map(o=>o[1]),...starts,...places.map(o=>o.desc),...moods]
for(const source of rows)assert.ok(translations.has(source),source)
for(const lang of ['fr','en','de']){
 setLanguage(lang)
 for(const original of rows){
  const out=tr(original)
  assert.ok(out?.length>0)
  assert.equal(out===original,lang==='fr',original)
 }
}
setLanguage('en')
assert.equal(tr('Feu rouge à 29 m'),'Red light in 29 m')
assert.equal(tr('Cette voiture a seulement 5 vitesses.'),'This car only has 5 gears.')
setLanguage('de')
assert.equal(tr('LEÇON 01 / 15'),'FAHRSTUNDE 01 / 15')
assert.equal(tr('Moteur calé · Contact maintenu'),'Motor abgewürgt · Zündung an')
assert.equal(tr('ÉTAPE 2 / 4'),'SCHRITT 2 / 4')
assert.equal(tr('Maintiens '),'Halte ')
assert.equal(setLanguage('es'),'fr')
const memory=new Map()
Object.defineProperty(globalThis,'navigator',{value:{language:'fr-FR'},configurable:true})
global.document={documentElement:{}}
global.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
const select={value:'de',options:['fr','en','de'].map(value=>({value}))}
installLanguages(select,[])
assert.equal(document.documentElement.lang,'fr')
select.onchange()
assert.equal(document.documentElement.lang,'de')
setLanguage('fr')
installLanguages(select,[])
assert.equal(document.documentElement.lang,'de')
global.localStorage={getItem(){throw Error()},setItem(){throw Error()}}
installLanguages(select,[])
assert.equal(document.documentElement.lang,'fr')
select.onchange()
assert.equal(document.documentElement.lang,'de')
console.log('PASS three languages, saved choice, no storage,',rows.length,'localised teaching and control strings')
