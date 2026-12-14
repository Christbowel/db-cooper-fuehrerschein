// Read-only survey bridge. Blender builds the geometry and all UV coordinates.
import {town,crossings} from '../docs/darmstadt-data.js'
import {roadGrid,nx,nz} from '../docs/terrain.js'
import {lanes,rows,axis,cols,end} from '../docs/stadt.js'
import {TOTAL,road,stops,lots} from '../docs/sim.js'
const survey=(from,to,project)=>Array.from({length:Math.ceil((to-from)/2)+1},(_,i)=>project(Math.min(to,from+2*i)))
const highway=survey(-103,end+104,s=>[s,...Object.values(axis(s)),lanes(s)])
const training=survey(0,TOTAL,s=>[s,...Object.values(road(s))])
console.log(JSON.stringify({roads:town.roads,crossings,grid:Buffer.from(roadGrid.buffer).toString('base64'),nx,nz,rows,cols,end,highway,training,stops,lots}))
