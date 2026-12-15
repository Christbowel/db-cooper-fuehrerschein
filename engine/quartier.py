"""Blender 4.x, in metres. Run from root with blender -b -t 2 -P engine/quartier.py"""
import bpy, math, mathutils, struct, json, base64, os
from math import sin,cos,pi,exp
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
data={}
def obj(key,verts,faces,bevel=0,smooth=False):
    mesh=bpy.data.meshes.new(key)
    mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    mesh.update()
    o=bpy.data.objects.new(key,mesh)
    bpy.context.collection.objects.link(o)
    if bevel:
        b=o.modifiers.new('Tumbled edge','BEVEL')
        b.width=bevel
        b.segments=1
        b.harden_normals=True
        o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    if smooth:
        for p in mesh.polygons:p.use_smooth=True
    data.setdefault(key,[]).append(o)
def box(key,c,d,bevel=0):
    x,y,z=c
    w,h,l=[a*.5 for a in d]
    v=[(x+i*w,y+j*h,z+k*l) for k in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
    obj(key,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],bevel)
# A bay faces +Z. Narrow stone returns, a stepped sill and metalwork
# project in front of the glazing. Reuse at different widths on LoD2 streets.
for x in [-.817,.817]:
    box('stone',(x,0,.065),(.115,2.18,.13))
    box('metal',(x*.918,0,.042),(.043,2.04,.073))
box('stone',(0,1.065,.078),(1.85,.13,.16))
box('sill',(0,-1.051,.15),(1.884,.105,.30),.019)
box('metal',(0,.248,.057),(1.56,.055,.086))
box('metal',(0,-.013,.044),(.049,2.026,.082))
for y in [-.417,.63]:
    for x in [-.363,.363]:
        box('pane',(x,y,.018),(.734,1.21 if y<0 else .761,.018))
# A wrought-iron French balcony and curved metal handrail.
for x in (-.905,.905):
    box('balcony',(x,-.59,.281),(.05,.897,.052))
    box('balcony',(x,-.154,.154),(.043,.047,.31))
for j in range(13):
    x=-.82+j*1.64/12
    box('balcony',(x,-.586,.308),(.021,.734,.021))
for y in [-.949,-.184,-.318]:
    box('balcony',(0,y,.31),(1.874,.033,.036))
box('rail',(0,-.143,.309),(1.925,.062,.073),.017)
# Ribbed copper canopy over the ground floor with an opal light strip.
box('awning',(0,0,.50),(2.93,.107,.998))
box('awning',(0,-.094,.99),(2.928,.236,.071))
for x in [-1.34,1.34]:
    box('awning',(x,-.14,.42),(.039,.23,.8))
box('ribbon',(0,-.221,.971),(2.865,.033,.068))
# Cast iron road cover with an inset double rim and rows of slots.
def cylinder(key,r,y,depth,n=32):
    v=[(r*cos(t*2*pi/n),y+dy,r*sin(t*2*pi/n)) for dy in (0,depth) for t in range(n)]
    obj(key,v,[tuple(range(n)),tuple(reversed(range(n,n*2)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
for k,r,y,d in [('collar',.369,0,.006),('groove',.34,.005,.004),('cover',.307,.008,.003)]:cylinder(k,r,y,d)
for j in range(-4,5):
    for i in range(-4,5):
        if i*i+j*j<=18:box('slots',(.061*i,.012,.061*j),(.041,.002,.013))
# Body details. The profile of the tyre, brake rotors and multispoke alloy
# are separate, allowing wheel rotation with steering.
def revolve(name,profile,n=48):
    v=[(x,r*cos(i*2*pi/n),r*sin(i*2*pi/n)) for x,r in profile for i in range(n)]
    f=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
    obj(name,v,f,0,True)
revolve('tyre',[(-.106,.201),(-.114,.284),(-.104,.325),(-.079,.342),(-.052,.343),(-.049,.337),(-.042,.337),(-.039,.343),(-.01,.343),(-.007,.337),(0,.337),(.003,.343),(.043,.343),(.046,.337),(.053,.337),(.056,.343),(.082,.34),(.105,.326),(.119,.287),(.121,.237),(.119,.214),(.092,.205)],56)
revolve('rim',[(.073,.182),(.118,.201),(.125,.207),(.118,.218),(.097,.219),(-.08,.215)])
revolve('disc',[(.061,0),(.061,.177),(.069,.177),(.069,.061),(.105,.061),(.108,0)],36)
revolve('hub',[(.097,.049),(.125,.055),(.13,.049),(.13,0)],28)
for j in range(10):
    t=j*pi/5
    def vertex(q,r,x):
        return (x,r*cos(t)-q*sin(t),r*sin(t)+q*cos(t))
    v=[vertex(q*a+shift,r,x+z) for z in (-.015,0) for r,x,a,shift in [(.044,.11,.015,0),(.16,.126,.009,.021),(.213,.118,.016,.027)] for q in (-1,1)]
    f=[(0,1,3,2),(2,3,5,4),(7,6,8,9),(9,8,10,11),(0,2,8,6),(2,4,10,8),(3,1,7,9),(5,3,9,11)]
    obj('spokes',v,f)
# Procedural cylindrical cloud layers sampled into a seamless panorama.
import numpy as np
rng=np.random.default_rng(864)
w,h=2048,1024
u=np.arange(w)[None,:]/w
v=np.arange(h)[:,None]/h
theta=2*pi*u
slope=np.maximum(.015,np.tan(np.minimum(1.54,pi*(v-.5))))
def noise(x,z):
    a=rng.standard_normal((256,256))
    i=np.floor(x).astype(int);j=np.floor(z).astype(int)
    dx=x-i;dz=z-j
    dx=dx*dx*(3-2*dx);dz=dz*dz*(3-2*dz)
    def row(q):return a[q%256,i%256]*(1-dx)+a[q%256,(i+1)%256]*dx
    return row(j)*(1-dz)+row(j+1)*dz
x=np.cos(theta)/(slope+.084)
z=np.sin(theta)/(slope+.084)
fbm=sum(noise(x*.81*2**i,z*1.16*2**i)*.57**i for i in range(8))
band=np.clip((v-.498)*22,0,1)
a=np.exp(-np.maximum(v-.5,0)*12)
b=np.exp(-np.maximum(v-.5,0)*43)
light=(.5+.5*np.cos(theta-3.85))**6
cloud=np.clip(.53+fbm*.43,0,1)
tone=1-.57*cloud*band
def channel(top,blue,peach,ground):
    sky=top+blue*a*tone+peach*light*b*(1-.5*band*cloud)+fbm*band*a*4
    return np.where(v>=.49,sky,ground)
rgba=np.stack([channel(6,87,135,13),channel(14,120,68,21),channel(36,131,10,28),np.full(x.shape,255)],axis=2)
sky=bpy.data.images.new('Blaue Stunde',width=w,height=h,alpha=False)
sky.pixels.foreach_set(np.clip(rgba/255,0,1).astype('f').ravel())
sky.filepath_raw=os.path.join(os.path.dirname(os.path.dirname(os.path.realpath(__file__))),'docs','blau.jpg')
sky.file_format='JPEG'
sky.save()

# Compact position and loop normals. Split only where normal continuity breaks.
bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get()
output={}
for key,objects in data.items():
    vertices={};ix=[]
    for o in objects:
        mesh=o.evaluated_get(dg).data
        mesh.calc_loop_triangles()
        for tri in mesh.loop_triangles:
            for j in tri.loops:
                x,y,z=mesh.vertices[mesh.loops[j].vertex_index].co
                u,v,w=mesh.corner_normals[j].vector
                rec=tuple(round(q*10000) for q in (x,z,-y))+tuple(round(q*32767) for q in (u,w,-v))
                ix.append(vertices.setdefault(rec,len(vertices)))
    buf=b''.join(struct.pack('<6h',*v) for v in vertices)+struct.pack('<%dH'%len(ix),*ix)
    output[key]=[len(vertices),base64.b64encode(buf).decode()]
    print(key,len(vertices),'vertices',len(ix)//3,'triangles')
root=os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
with open(os.path.join(root,'docs','quartier-data.js'),'w') as f:
    f.write('// Meshes generated in Blender by engine/quartier.py\nexport const bays='+json.dumps(output,separators=(',',':'))+'\n')
