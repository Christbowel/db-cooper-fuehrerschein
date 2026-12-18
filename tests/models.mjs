import fs from 'node:fs'
import assert from 'node:assert'
const dir=new URL('../docs/cars/',import.meta.url)
const shapes=JSON.parse(fs.readFileSync(new URL('shapes.json',dir)))
const names=['hatch','city','sedan','estate','suv','van','sport','super','roadster']
let total=0
for(const name of names){
 assert.ok(shapes[name]&&shapes[name].W>1.6&&shapes[name].W<2&&shapes[name].H>1.1&&shapes[name].H<2.1,name+' dimensions')
 for(const far of [false,true]){
  const buf=fs.readFileSync(new URL(name+(far?'-far':'')+'.glb',dir))
  total+=buf.length
  assert.equal(buf.readUInt32LE(0),0x46546c67,name+' is glb')
  const json=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString())
  const nodes=json.nodes.map(n=>n.name)
  for(const k of ['body','kit','front','rear','wheelFL','wheelFR','wheelRL','wheelRR'])assert.ok(nodes.includes(k),name+' has '+k)
  const mats=json.materials.map(m=>m.name)
  for(const k of ['paint','glass','front','rear','rubber','alloy'])assert.ok(mats.includes(k),name+' has material '+k)
  const rearNode=json.nodes.find(n=>n.name==='rear'),skin=json.meshes[rearNode.mesh??json.nodes[rearNode.children[0]].mesh].primitives[0]
  assert.ok(skin.attributes.TEXCOORD_0!==undefined,name+' rear photo keeps uv')
  const left=json.nodes.find(n=>n.name==='wheelFL'),right=json.nodes.find(n=>n.name==='wheelFR')
  assert.ok(left.translation[0]<0&&right.translation[0]>0&&left.translation[2]<0,name+' wheels placed, front towards -z')
  let tris=0
  for(const n of json.nodes)if(n.mesh!==undefined)for(const p of json.meshes[n.mesh].primitives)tris+=json.accessors[p.indices].count/3
  assert.ok(far?tris<4000:tris<50000,name+(far?' far':'')+' triangle budget '+tris)
 }
}
const street=fs.readFileSync(new URL('street.glb',dir)),sj=JSON.parse(street.subarray(20,20+street.readUInt32LE(12)).toString())
for(const k of ['manhole','gully'])assert.ok(sj.nodes.some(n=>n.name===k),'street has '+k)
const {drainSpots}=await import('../docs/drains.js')
const {nearest}=await import('../docs/geo.js')
assert.ok(drainSpots.manhole.length>800&&drainSpots.gully.length>4000,'drain counts')
for(const [x,z] of drainSpots.gully)assert.ok(nearest(x,z).inside,'gully on the carriageway')
const {frames}=await import('../docs/facades.js')
assert.equal(frames.length,13)
for(const list of frames)for(const [a,b,c,d] of list)assert.ok(0<=a&&a<b&&b<=1&&0<=c&&c<d&&d<=1,'window frame inside its facade tile')
assert.ok(total<2.5e6,'download size '+total)
console.log('PASS 9 Blender car bodies in 2 levels of detail, photo faces with texture coordinates, '+drainSpots.manhole.length+' manholes, '+drainSpots.gully.length+' gullies, '+frames.flat().length+' window surrounds per facade set, '+(total/1e6).toFixed(1)+' MB')
