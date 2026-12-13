import * as T from './three.js'
import {read} from './coachwork.js'

// The wheel is a second, transparent 3D pass above the illuminated gauges.
// Its own camera keeps the top of the gauges visible on a portrait screen.
export function steering(canvas,main){
 const cpu=!!main?.software
 if(!main||!cpu&&!main.isWebGLRenderer)return null
 const renderer=cpu?main:new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const size=cpu?420:896
 if(cpu)canvas.width=canvas.height=size
 else renderer.setSize(size,size,false)
 const skin=document.createElement('canvas')
 skin.width=skin.height=864
 const ctx=skin.getContext('2d');ctx.scale(1.44,1.44);ctx.translate(300,300)
 const t=new T.CanvasTexture(skin);t.colorSpace=T.SRGBColorSpace;t.userData.live=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33.8,1,.05,1)
 const group=new T.Group(),shaft=new T.Group()
 camera.position.z=.631
 shaft.add(group);scene.add(shaft)
 const mat=new T.MeshPhongMaterial({map:t,alphaTest:.33,shininess:30,specular:0x25272a,side:T.DoubleSide})
 for(const name of ['rim','spokes','lowerSpoke','boss']){
  const g=read(name).clone(),{position,uv}=g.attributes
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/.374,.5+position.getY(i)/.374)
  group.add(new T.Mesh(g,mat))
 }
 const lamp=new T.DirectionalLight(0xfff4e3,1.44)
 lamp.position.set(-2,3,4)
 scene.add(new T.HemisphereLight(0xf4f7ff,0xb0b9cf,2.77),lamp)
 let previous='',dirty=true
 return {
  skin,ctx,
  update(){t.needsUpdate=true;dirty=true},
  draw(c){
   const angle=Math.round(c.steer*4600)*.1
   const tag=[angle,c.weather,Math.round(c.acc*2)].join()
   if(!dirty&&previous===tag)return
   if(dirty)t.needsUpdate=true
   dirty=false;previous=tag
   shaft.rotation.x=-.158+Math.min(.016,Math.max(-.024,c.acc*.003))
   group.rotation.z=-angle*Math.PI/180
   if(cpu)renderer.overlay(scene,camera,canvas)
   else renderer.render(scene,camera)
  }
 }
}
