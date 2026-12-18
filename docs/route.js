import {town} from './darmstadt-data.js'
const {hypot,atan2,sin,cos,PI,abs,min,max,round}=Math
const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1)
const wrap=a=>{while(a>PI)a-=2*PI;while(a< -PI)a+=2*PI;return a}
export const nodes=new Map
const streets=new Map
function node(p){const k=key(p);let n=nodes.get(k);if(!n){n={k,x:p[0],z:p[1],out:[],ways:new Set};nodes.set(k,n)}return n}
for(const [name,lanes,one,limit,fast,coords,measured] of town.roads){
 const w=measured||max(one?2.45:3.34,lanes*(fast?1.86:1.55)+.51)
 const off=one?(lanes>1?w*(lanes-1)/lanes:0):lanes>1?w*(lanes-1)/lanes:w*.3
 for(let j=1;j<coords.length;j++){
  const a=node(coords[j-1]),b=node(coords[j]),len=hypot(b.x-a.x,b.z-a.z)
  if(len<.05)continue
  const e={name,limit,fast:!!fast,len,off,w}
  a.out.push({to:b,...e});if(!one)b.out.push({to:a,...e})
  a.ways.add(b.k);b.ways.add(a.k)
  if(!streets.has(name))streets.set(name,[])
  streets.get(name).push(a,b)
 }
}
const reach=new Set
{
 const start=[...nodes.values()].reduce((a,b)=>b.out.length>a.out.length?b:a),stack=[start]
 reach.add(start)
 while(stack.length){const n=stack.pop();for(const e of n.out)if(!reach.has(e.to)){reach.add(e.to);stack.push(e.to)}}
}
export function spot(w){
 if(typeof w==='string'){
  const list=streets.get(w)
  if(!list)throw new Error(w)
  const x=list.reduce((s,n)=>s+n.x,0)/list.length,z=list.reduce((s,n)=>s+n.z,0)/list.length
  return near(x,z,list.filter(n=>n.ways.size===2))||near(x,z,list)
 }
 return near(w[0],w[1])
}
function near(x,z,list=nodes.values()){
 let best=null,d=Infinity
 for(const n of list){const g=hypot(n.x-x,n.z-z);if(g<d&&reach.has(n)&&n.out.length&&[...n.ways].every(k=>nodes.get(k).ways.size<3||hypot(nodes.get(k).x-n.x,nodes.get(k).z-n.z)>25)){d=g;best=n}}
 return best
}
function search(from,to,heading){
 const cost=new Map([[from,0]]),back=new Map,open=[[0,from]]
 while(open.length){
  let j=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[j][0])j=i
  const [c,n]=open[j];open[j]=open[open.length-1];open.pop()
  if(n===to)break
  if(c>cost.get(n))continue
  const prev=back.get(n)
  for(const e of n.out){
   const a=atan2(e.to.x-n.x,n.z-e.to.z),before=prev?atan2(n.x-prev.n.x,prev.n.z-n.z):heading
   const bend=before===undefined?0:abs(wrap(a-before))
   if(bend>2.2)continue
   const t=c+e.len/(max(20,e.limit)/3.6)+(bend>.6&&n.ways.size>2?6:0)+(prev&&prev.e.name!==e.name?2:0)
   if(t<(cost.get(e.to)??Infinity)){cost.set(e.to,t);back.set(e.to,{n,e});open.push([t,e.to])}
  }
 }
 if(!back.has(to)&&from!==to)return null
 const list=[];for(let n=to;n!==from;n=back.get(n).n)list.push(back.get(n))
 return list.reverse()
}
export function plan(points,heading){
 const stops=points.map(spot),legs=[],marks=[]
 for(let i=1;i<stops.length;i++){
  if(i>1)marks.push(legs.reduce((t,l)=>t+l.e.len,0))
  const last=legs.at(-1),leg=search(stops[i-1],stops[i],last?atan2(last.e.to.x-last.n.x,last.n.z-last.e.to.z):heading)
  if(!leg)return null
  legs.push(...leg)
 }
 const out=build(stops[0],legs)
 out.marks=marks
 return out
}
export function replan(c,route,done){
 const from=aheadNode(c)
 if(!from)return null
 const {pts}=route
 for(let j=0;j<pts.length;j++){
  if(pts[j].s<done+60&&j<pts.length-1)continue
  const leg=search(from,pts[j].node,c.a)
  if(!leg)continue
  const head=build(from,leg),shift=head.len-pts[j].s
  for(const p of pts.slice(j+1))head.pts.push({...p,s:p.s+shift})
  const out=build(head.pts[0].node,[])
  Object.assign(out,{pts:head.pts,len:pts.at(-1).s+shift,end:route.end,marks:(route.marks||[]).filter(m=>m>done).map(m=>m+shift),turns:[...head.turns,...route.turns.filter(t=>t.s>pts[j].s+1).map(t=>({...t,s:t.s+shift}))]})
  return out
 }
 return null
}
function aheadNode(c){
 let best=null,score=Infinity
 for(const n of nodes.values()){
  if(!reach.has(n)||!n.out.length)continue
  const dx=n.x-c.x,dz=n.z-c.z,d=hypot(dx,dz)
  if(d>90)continue
  const f=d?(dx*sin(c.a)-dz*cos(c.a))/d:1
  const s=d*(f>.3?1:4)
  if(s<score){score=s;best=n}
 }
 return best
}
function build(start,legs){
 const pts=[{x:start.x,z:start.z,s:0,node:start,name:legs[0]?.e.name,limit:legs[0]?.e.limit,off:legs[0]?.e.off||0}]
 let s=0
 for(const {e} of legs){
  s+=e.len
  pts.push({x:e.to.x,z:e.to.z,s,node:e.to,name:e.name,limit:e.limit,off:e.off,fast:e.fast})
 }
 for(let i=0;i<pts.length;i++){
  const p=pts[i],q=pts[min(i+1,pts.length-1)],o=pts[max(i-1,0)]
  p.a=i<pts.length-1?atan2(q.x-p.x,p.z-q.z):atan2(p.x-o.x,o.z-p.z)
 }
 const turns=[]
 const along=(i,dist,dir)=>{let j=i;while(j+dir>=0&&j+dir<pts.length&&abs(pts[j].s-pts[i].s)<dist)j+=dir;return pts[j]}
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i]
  if(p.node.ways.size<3)continue
  const a=along(i,14,-1),b=along(i,14,1)
  const before=atan2(p.x-a.x,a.z-p.z),after=atan2(b.x-p.x,p.z-b.z),delta=wrap(after-before)
  const next=pts[i+1].name
  if(abs(delta)>.75)turns.push({s:p.s,i,dir:delta>0?1:-1,name:next,sharp:abs(delta)})
  else if(next!==p.name&&p.name)turns.push({s:p.s,i,dir:0,name:next})
 }
 const merged=[]
 for(const t of turns){const last=merged.at(-1);if(last&&t.s-last.s<18&&t.dir===last.dir&&t.dir)continue;merged.push(t)}
 const end=pts.at(-1).node
 return {pts,turns:merged,len:s,end}
}
export function locate(route,c,hint=0){
 const {pts}=route,from=route.last??0
 let best={d:Infinity,s:from,i:hint}
 for(let i=max(1,hint-6);i<min(pts.length,hint+60);i++){
  const p=pts[i-1],q=pts[i],dx=q.x-p.x,dz=q.z-p.z,L=dx*dx+dz*dz
  if(p.s>from+45)break
  let t=L?((c.x-p.x)*dx+(c.z-p.z)*dz)/L:0;t=max(0,min(1,t))
  const x=p.x+dx*t,z=p.z+dz*t,d=hypot(c.x-x,c.z-z)
  if(d<best.d-.01)best={d,s:p.s+(q.s-p.s)*t,i:i-1,a:atan2(dx,-dz),side:(c.x-x)*cos(atan2(dx,-dz))+(c.z-z)*sin(atan2(dx,-dz))}
 }
 if(best.d<24)route.last=best.s
 return best
}
export function point(route,s,lane=true){
 const {pts}=route
 s=max(0,min(route.len,s))
 let lo=0,hi=pts.length-1
 while(lo+1<hi){const j=(lo+hi)>>1;if(pts[j].s>s)hi=j;else lo=j}
 const p=pts[lo],q=pts[hi],t=q.s>p.s?(s-p.s)/(q.s-p.s):0,a=atan2(q.x-p.x,p.z-q.z),off=lane?q.off:0
 return {x:p.x+(q.x-p.x)*t+cos(a)*off,z:p.z+(q.z-p.z)*t+sin(a)*off,a,limit:q.limit,name:q.name,fast:q.fast}
}
export function upcoming(route,s){return route.turns.find(t=>t.s>s-6)}
export function metres(d){return d<1000?round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km'}
export function direction(t){return t.dir>0?'à droite':t.dir<0?'à gauche':'tout droit'}
