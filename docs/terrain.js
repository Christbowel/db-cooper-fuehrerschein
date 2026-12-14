import {town} from './darmstadt-data.js'
import {dem,projection} from './topo-data.js'
const [nx,nz,encoded]=dem
const h=new Float32Array(nx*nz)
{
 const b=atob(encoded)
 for(let i=0;i<h.length;i++)h[i]=.02*(b.charCodeAt(2*i)+b.charCodeAt(2*i+1)*256)-40
}
const {sin,cos,max,min}=Math
// Uniform cubic B-spline, so both wheel contact and the slope vary continuously.
function blend(h,i,t){
 const s=1-t
 return (h[i-1]*s*s*s+h[i]*(4-6*t*t+3*t*t*t)+h[i+1]*(4-6*s*s+3*s*s*s)+h[i+2]*t*t*t)/6
}
function interpolated(x,z,h){
 const a=max(1,min(nx-2.001,(x+1248)/8)),b=max(1,min(nz-2.001,(z+4080)/8))
 const i=a|0,j=b|0,p=i*nz+j,t=a-i,s=1-t,d=b-j
 return (blend(h,p-nz,d)*s*s*s+blend(h,p,d)*(4-6*t*t+3*t*t*t)+blend(h,p+nz,d)*(4-6*s*s+3*s*s*s)+blend(h,p+2*nz,d)*t*t*t)/6
}
export function gradient(x,z,a,w=2.2){
 const u=w*sin(a),v=-w*cos(a)
 return (ground(x+u,z+v)-ground(x-u,z-v))/(2*w)
}
export function aerial(x,z){
 const [a,b]=projection
 const f=c=>c[0]+x*(c[1]+x*c[3]+z*c[4])+z*(c[2]+z*c[5])
 return [f(a),f(b)]
}
export function altitude(x,z){return 140+ground(x,z)}
export const orthos=['ortho470700.webp','ortho472700.webp','ortho474700.webp']

// DGM1 records the bare earth under a deck. Interpolate the grade from the
// approaches before fitting a second continuous surface for road traffic.
const terrain=h.slice()
export function soil(x,z){return interpolated(x,z,terrain)}
// The 8 m grid on the hill blends the road and neighbouring garden.
// Fit a gentle crossfall to the Olbrichweg carriageway, keeping the uphill profile.
export function ground(x,z){
 const land=interpolated(x,z,h)
 if(z<1050||z>1204||x<501||x>592)return land
 const u=x-540.5,v=z-1111.2,d=u*.97-v*.249
 if(Math.abs(d)>16)return land
 const f=max(0,min(1,(16-Math.abs(d))/11,(z-1050)/25,(1204-z)/22))
 const centre=interpolated(x-d*.97,z+d*.249,h)
 return land+(centre-land-d*.016)*f*f*(3-2*f)
}
export const viaducts=[]
{
 const pts=town.runs[0],distance=[0]
 for(let j=1;j<pts.length;j++)distance[j]=distance[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1])
 function pt(s){
  const k=distance.findIndex(u=>u>s),r=pts[k-1],q=pts[k],t=(s-distance[k-1])/(distance[k]-distance[k-1])
  return [r[0]+(q[0]-r[0])*t,r[1]+(q[1]-r[1])*t]
 }
 for(let [a,b,width] of [[1690,1810,17],[3180,3302,18],[3328,3412,14]]){
  const low=soil(...pt(a)),high=soil(...pt(b)),bank=[]
  for(let k=a;k<=b;k+=4)bank.push(pt(k))
  viaducts.push([bank,width===17?5.4:5.1])
  const stamps=new Map()
  for(let j=a-30;j<=b+30;j+=2){
   const [x,z]=pt(j),v=low+(high-low)*(j-a)/(b-a)
   const f=max(0,min(1,(j-a+30)/30,(b+30-j)/30))
   for(let i=roundGrid(x,1248)-6;i<=roundGrid(x,1248)+6;i++)for(let k=roundGrid(z,4080)-6;k<=roundGrid(z,4080)+6;k++){
    const d=Math.hypot(i*8-1248-x,k*8-4080-z),key=i*nz+k
    if(d>=width+19||d>=(stamps.get(key)?.d??Infinity))continue
    const t=min(1,(width+19-d)/19)*f
    stamps.set(key,{d,t:t*t*(3-2*t),v})
   }
  }
  for(const [key,{t,v}] of stamps)h[key]=h[key]*(1-t)+v*t
 }
 function roundGrid(v,offset){return Math.round((v+offset)/8)}
}
export {h as roadGrid,nx,nz}
