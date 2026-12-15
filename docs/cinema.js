import * as T from './three.js'
// A constant heading for a trip, even after turning into another street.
export function bearing(c){
 return c.real?[0,0,0,-.29,-.39,-1.81,-.71,2.85,-.05,2.8][c.startIndex]??-.24:c.i===6&&c.lesson===14?2.99:-.135
}
export const altitude=.176
export const panoramaWidth=4.26
export const skyline=.509+2*altitude/panoramaWidth
export function paintSunset(ctx,img,angle,heading,focal,horizon,width){
 const period=panoramaWidth*focal,dy=horizon-period*skyline*.5
 const a=Math.atan2(Math.sin(angle-heading),Math.cos(angle-heading))
 // The distant, reverse side is a reflected continuation, without a hard seam.
 for(let j=-1;j<=1;j++){
  const cx=width/2+(j*panoramaWidth-a)*focal
  if(cx+period/2<0||cx-period/2>width)continue
  ctx.save();ctx.translate(cx,dy);ctx.scale(j?-1:1,1)
  ctx.drawImage(img,-period*.5,0,period+1,period*.5);ctx.restore()
 }
}
export function cameraLight(renderer,scene,camera){
 const sun=new T.Vector3(),local=new T.Vector3(),projected=new T.Vector3()
 const data={visible:false,x:.5,y:.3,power:0}
 const software=!!renderer.software
 const uniforms={dome:{value:null},az:{value:0}}
 let dome,screen,quad,target,fx,skyCam,disabled=false
 if(!software){
  const m=new T.ShaderMaterial({depthWrite:false,side:T.BackSide,uniforms,
   vertexShader:`varying vec3 ray;
    void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
   fragmentShader:`varying vec3 ray;
    uniform sampler2D dome;
    uniform float az;
    void main(){
     vec3 d=normalize(ray);float a=atan(d.x,-d.z)-az;
     a=atan(sin(a),cos(a));
     float u=1.-abs(1.-mod(.5+a/${panoramaWidth},2.));
     float v=1.-${skyline}+2.*asin(clamp(d.y,-1.,1.))/${panoramaWidth};
     vec3 sky=texture2D(dome,vec2(u,clamp(v,.001,.999))).rgb;
     gl_FragColor=vec4(sky,1.);
     #include <colorspace_fragment>
    }`})
  dome=new T.Mesh(new T.SphereGeometry(10,32,20),m)
  dome.frustumCulled=false;dome.renderOrder=-1000;dome.visible=false;scene.add(dome)
 }
 function setup(){
  target=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace,depthBuffer:true,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),samples:0})
  screen=new T.Scene();skyCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  fx={depthMap:{value:target.depthTexture},blue:{value:0},clipRange:{value:new T.Vector2(camera.near,camera.far)},frame:{value:target.texture},pixel:{value:new T.Vector2()},sunPos:{value:new T.Vector2()},power:{value:0},gold:{value:0},rain:{value:0}}
  // Highlight diffusion in linear light. The four short taps ease contrast
  // on thin edges while keeping signs, paint and the instrument overlay sharp.
  quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   depthTest:false,depthWrite:false,uniforms:fx,
   vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`uniform sampler2D frame,depthMap;
    uniform vec2 clipRange,pixel;
    uniform float blue;
    float metric(vec2 q){
     float d=texture2D(depthMap,q).r;
     return clipRange.x*clipRange.y/(clipRange.y-d*(clipRange.y-clipRange.x));
    }
    float contact(vec2 q){
     float z=metric(q);
     if(z>58.||z<.8)return 1.;
     float ao=0.;
     for(int j=0;j<5;j++){
      float a=float(j)*1.885;
      vec2 v=pixel*vec2(cos(a),sin(a))*clamp(36./z,2.,14.);
      float l=z-metric(q+v), r=z-metric(q-v);
      float rim=smoothstep(.019,.22,l+r)*(1.-smoothstep(.46,1.8,max(l,r)));
      ao+=rim;
     }
     return 1.-.107*ao*(1.-smoothstep(26.,58.,z));
    }
    uniform vec2 sunPos;
    uniform float power,gold,rain;
    varying vec2 coord;
    float luma(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
    vec3 shine(vec2 q){
     vec3 t=texture2D(frame,q).rgb;
     return t*smoothstep(.39,.91,max(t.r,max(t.g,t.b)));
    }
    void main(){
     vec2 q=coord,dd=pixel*.88,ring=vec2(1.,pixel.y/pixel.x);
     vec3 src=texture2D(frame,q).rgb;
     vec3 avg=.25*(texture2D(frame,q+dd).rgb+texture2D(frame,q-dd).rgb+
       texture2D(frame,q+vec2(dd.x,-dd.y)).rgb+texture2D(frame,q+vec2(-dd.x,dd.y)).rgb);
     float contrast=abs(luma(src)-luma(avg));
     src=mix(src,avg,.095+.26*smoothstep(.08,.47,contrast));
     src*=contact(q);
     vec3 bloom=vec3(0.);
     for(int j=0;j<8;j++){
      float t=float(j)*2.39996;
      vec2 off=vec2(cos(t),sin(t))*(.0017+.00175*float(j))*ring;
      bloom+=shine(q+off);
     }
     vec2 d=(q-sunPos)/ring;
     float sunDot=dot(d,d);
     float occlusion=0.;
     if(power>.001){
      for(int j=0;j<5;j++){
       vec2 p=sunPos+vec2(float(j-2)*.005,0.);
       vec3 sky=texture2D(frame,p).rgb;
       occlusion+=smoothstep(.42,.88,sky.r)*.2;
      }
     }
     float haze=power*(.16+.84*occlusion);
     src+=vec3(1.,.51,.165)*haze*(.138/(1.+sunDot*34.)+.088/(1.+sunDot*370.));
     src+=bloom*(.008+gold*.009+blue*.054);
     if(blue>.0){
      float vignette=dot(q-.5,q-.5);
      src*=vec3(1.06,1.115,1.10)*(1.08-vignette*.4);
      src+=vec3(.011,.021,.036)*exp(-9.*abs(q.y-.58))*smoothstep(12.,110.,metric(q));
     }
     float y=luma(src);
     src=mix(vec3(y),src,1.095-.1*rain);
     src*=mix(vec3(1.03,1.02,1.01),vec3(1.078,1.012,.98),gold);
     src+=vec3(.004,.006,.010)*(1.-smoothstep(.0,.19,y));
     src=src/(1.+max(src-vec3(.69),vec3(0.))*.66);
     gl_FragColor=vec4(max(src,vec3(.0)),1.);
     #include <colorspace_fragment>
    }`
  }))
  quad.frustumCulled=false;screen.add(quad)
 }
 function position(c){
  const a=bearing(c),isGold=c.weather===1
  if(dome){
   dome.visible=isGold&&!!scene.background?.image?.width
   uniforms.dome.value=scene.background;uniforms.az.value=a
  }
  sun.set(Math.sin(a),Math.tan(altitude),-Math.cos(a)).normalize()
  camera.updateMatrixWorld()
  local.copy(sun).transformDirection(camera.matrixWorldInverse)
  projected.copy(local).applyMatrix4(camera.projectionMatrix)
  data.x=local.z<-.01?.5+.5*projected.x:.5;data.y=local.z<-.01?.5-.5*projected.y:.5
  data.power=isGold?Math.max(0,-local.z)**5:0
  data.visible=data.power>.05&&data.x>-.2&&data.x<1.2&&data.y>-.2&&data.y<1
  if(software){renderer.azimuth=a;renderer.sunlight=data}
 }
 function draw(c){
  if(software||disabled||!renderer.isWebGLRenderer){renderer.render(scene,camera);return}
  try{
   if(!target)setup()
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   if(!w||!h)return
   if(target.width!==w||target.height!==h)target.setSize(w,h)
   fx.pixel.value.set(1/w,1/h);fx.sunPos.value.set(data.x,1-data.y)
   fx.blue.value=+(c.weather===3);fx.depthMap.value=target.depthTexture
   fx.power.value=data.visible?data.power:0;fx.gold.value=+(c.weather===1);fx.rain.value=+(c.weather===2)
   renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null)
   renderer.render(screen,skyCam)
  }catch(e){
   renderer.setRenderTarget(null);disabled=true
   target?.dispose();console.warn('Rendu direct',e)
   renderer.render(scene,camera)
  }
 }
 return {position,draw,data}
}
