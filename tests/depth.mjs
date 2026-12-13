import assert from 'node:assert/strict'
import {parts} from '../docs/mouldings.js'
import {read} from '../docs/coachwork.js'
import {program} from '../docs/triangles.js'
let total=0
for(const key of Object.keys(parts)){
 const g=read(key)
 g.computeBoundingSphere()
 assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius))
 for(let i of g.index.array)assert(i<g.attributes.position.count)
 total+=g.index.count/3
}
const {exports:api}=new WebAssembly.Instance(new WebAssembly.Module(Buffer.from(program,'base64')))
const mem=api.memory,ptr=api.__heap_base.value
mem.grow(1)
const v=new Float32Array(mem.buffer,ptr,33)
const ix=new Uint32Array(mem.buffer,ptr+132,3);ix.set([0,1,2])
const u=new Float32Array(mem.buffer,api.uniforms(),27)
u[0]=u[5]=u[11]=u[22]=u[23]=u[24]=1
function triangle(z,r,g,b){
 for(let [j,x,y] of [[0,-1,-1],[1,1,-1],[2,0,1]])v.set([x,y,z,0,0,r,g,b,0,0,1],11*j)
 api.draw(ptr,3,ptr+132,3,0,0,0,4,1,0)
}
for(let order of [0,1]){
 const pixels=new Uint32Array(mem.buffer,api.begin(80,60,0,0),4800)
 if(order)triangle(2,1,0,0)
 triangle(1,0,1,0)
 if(!order)triangle(2,1,0,0)
 assert.equal(pixels[30*80+40],0xff00ff00)
 assert(!pixels[0])
}
console.log('PASS',Object.keys(parts).length,'Blender parts,',total,'triangles, order-independent occlusion')
