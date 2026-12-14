import {streetlights} from './avenue.js'
import {bearing} from './cinema.js'
import {ground,gradient} from './terrain.js'
import * as T from './three.js'
import {skies} from './weather.js'
const palettes=[
 [0xfff8f2,0xa1adca,1.78,0xffebce,2.67,0xd7e2e9,.0038],
 [0xffe6d3,0x939dbb,1.64,0xffb765,3.54,0xf5bd90,.00425],
 [0xd6e0ea,0x8995af,1.47,0xd9e4ee,.53,0x9caab9,.006]
]
export function lighting(renderer,scene,camera,ambient,sun){
 const cache=[scene.background],aim=new T.Vector3(),eye=new T.PerspectiveCamera()
 const floor=new T.Plane(new T.Vector3(0,1,0),-.082)
 const liquid={value:0},reflection={value:null},clock={value:0},dusk={value:0}
 const sunDir={value:new T.Vector3()}
 let angle=0,current=-1,area=-1,rt=null,last=-1,registered=new WeakSet
 function surface(m){
  if(registered.has(m))return
  registered.add(m)
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{dbWet:liquid,dbPuddle:reflection,dbClock:clock,dbGold:dusk,dbSunDir:sunDir})
   shader.vertexShader='varying vec4 dbClip;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    dbClip=gl_Position;`)
   shader.fragmentShader=`varying vec4 dbClip;
   uniform sampler2D dbPuddle;
   uniform vec3 dbSunDir;
   uniform float dbWet, dbClock, dbGold;
   float asphaltHash(vec2 q){
    return fract(sin(dot(mod(q,190.0),vec2(12.9898,78.233)))*43758.5453);
   }
   float asphaltNoise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.0-2.0*u);
    return mix(mix(asphaltHash(i),asphaltHash(i+vec2(1.,0.)),u.x),mix(asphaltHash(i+vec2(0.,1.)),asphaltHash(i+vec2(1.,1.)),u.x),u.y);
   }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 st=dbClip.xy/dbClip.w*.5+.5;
    vec2 s=vMapUv;
    float coarse=asphaltNoise(s*vec2(3.2,1.6));
    float speck=texture2D(map,s*2.7).r;
    float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
    // Use the Blender albedo through the scene lighting and wet reflection pass.
    float dbL=dot(outgoingLight,vec3(.2126,.7152,.0722));
    float aggregate=.956+.072*coarse+.09*speck;
    outgoingLight=outgoingLight*aggregate*min(1.0,.22/max(.001,dbL))+vec3(.002,.003,.004);
    if(dbGold>.01){
      vec3 ray=normalize(-vViewPosition);
      vec3 upDir=mat3(viewMatrix)*vec3(0.,1.,0.);
      vec3 sunEye=mat3(viewMatrix)*dbSunDir;
      vec3 r=reflect(ray,upDir);
      float azimuth=dot(normalize(r-upDir*dot(r,upDir)),normalize(sunEye-upDir*dot(sunEye,upDir)));
      float gleam=pow(max(0.,azimuth),64.)*.39+pow(max(0.,azimuth),370.)*.61;
      float bounce=pow(max(dot(r,sunEye),0.),25.);
      float exposed=smoothstep(.017,.108,dbL);
      float grit=smoothstep(.05,.46,speck)*.57+coarse*.43;
      outgoingLight+=vec3(1.,.478,.138)*(.011+gleam*(.087+.36*bounce)*(.28+grit)*(.21+.79*exposed))*sheen;
    }
    if(dbWet>.01){
      float rip=asphaltNoise(s*vec2(49.,96.)+vec2(.0,dbClock*.54));
      vec2 uv=vec2(st.x,1.-st.y);
      uv.y+=.045*(rip-.5)+.095*(speck-.22);
      uv.x+=.018*(speck-.29)+.003*(coarse-.5);
      vec3 mir=texture2D(dbPuddle,clamp(uv,.002,.998)).rgb;
      float puddles=smoothstep(.22,.62,coarse*.7+speck*.62);
      float fresnel=(.115+.28*puddles)*(.3+.70*sheen);
      outgoingLight=mix(outgoingLight*.63,mir,fresnel);
    }
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=> 'blenderRoad10'
  m.needsUpdate=true
 }
 function prepare(c){
  let k=c.weather||0
  if(k===current&&angle===bearing(c)&&area===(c.real?7:c.i))return false
  area=c.real?7:c.i
  current=k;angle=bearing(c)
  if(!cache[k]){
   const t=new T.TextureLoader().load('./'+skies[k]);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;cache[k]=t
  }
  const p=palettes[k];streetlights().set(k)
  scene.background=cache[k];scene.backgroundRotation.y=k===1?angle+1.57:1.38
  scene.backgroundIntensity=k===2?.73:1
  ambient.color.setHex(p[0]);ambient.groundColor.setHex(p[1]);ambient.intensity=p[2]
  sun.color.setHex(p[3]);sun.intensity=p[4]
  scene.fog.color.setHex(p[5]);scene.fog.density=p[6]
  dusk.value=k===1?1:0;liquid.value=0;last=-1
  scene.traverse(n=>{
   for(let m of [].concat(n.material||[])){
    if(m.envMap){m.envMap=cache[k];m.needsUpdate=true}
    if(m.map?.image?.src?.includes('bitume.jpg')||m.userData?.street)surface(m)
   }
  })
  return true
 }
 function shine(c,time,w,h){
  liquid.value=0
  if(current!==2||c.i!==6)return
  clock.value=time
  if(!rt)rt=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
  const width=Math.min(676,Math.round(w*.49)),height=Math.round(width*h/w)
  if(time-last>1/27||last<0||rt.width!==width||rt.height!==height){
   rt.setSize(width,height)
   last=time
   eye.copy(camera)
   const level=c.real?ground(c.x,c.z):0
   floor.normal.set(c.real?-gradient(c.x,c.z,Math.PI/2,8):0,1,c.real?gradient(c.x,c.z,0,8):0).normalize()
   floor.constant=-(floor.normal.x*c.x+floor.normal.y*(level+.085)+floor.normal.z*c.z)
   eye.position.y=2*level-eye.position.y
   eye.rotation.x*=-1;eye.rotation.z*=-1
   eye.projectionMatrix.elements[9]*=-1
   eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
   const planes=renderer.clippingPlanes,sh=renderer.shadowMap.needsUpdate
   renderer.shadowMap.needsUpdate=false
   reflection.value=null
   renderer.clippingPlanes=[floor]
   renderer.setRenderTarget(rt)
   renderer.render(scene,eye)
   renderer.setRenderTarget(null)
   renderer.clippingPlanes=planes;renderer.shadowMap.needsUpdate=sh
  }
  liquid.value=1;reflection.value=rt.texture
 }
 function sunPosition(){
  aim.set(...(current===1?[85*Math.sin(angle),23,-85*Math.cos(angle)]:[-65,58,-33]))
  sunDir.value.copy(aim).normalize()
  sun.position.copy(sun.target.position).add(aim)
 }
 return {prepare,shine,sunPosition}
}
