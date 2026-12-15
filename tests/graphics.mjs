import assert from 'node:assert/strict'
import {bays} from '../docs/quartier-data.js'
import {part} from '../docs/quartier.js'
import {moods,skies} from '../docs/weather.js'
import {existsSync} from 'node:fs'
import {translations} from '../docs/translations.js'
assert.equal(skies.length,moods.length)
assert.equal(moods.length,4)
for(const [i,sky] of skies.entries()){
 assert(existsSync(new URL('../docs/'+sky,import.meta.url)))
 assert.equal(translations.get(moods[i]).length,2)
}
for(const name of Object.keys(bays)){
 const geo=part(name),p=geo.attributes.position
 assert(p.count>0&&geo.index.count>2,name)
 assert.equal(geo.index.count%3,0)
 for(const x of geo.index.array)assert(x>=0&&x<p.count,name)
 for(const a of Object.values(geo.attributes)){
  assert.equal(a.count,p.count)
  assert(a.array.every(Number.isFinite))
 }
 geo.computeBoundingSphere()
 assert(geo.boundingSphere.radius>0)
}
console.log('PASS',Object.keys(bays).length,'Blender meshes, bounds, normals, texture coordinates and four sky options')

