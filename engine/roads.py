"""Blender 4.3 | reproducible D.B. Cooper road surfaces. Run in factory-startup."""
import bpy, json, struct, base64, subprocess, sys
from pathlib import Path
from math import hypot, sin, cos, ceil, floor, sqrt, pi
from collections import defaultdict
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'docs'
survey=json.loads(subprocess.check_output(['node',str(ROOT/'engine/network.mjs')]))
dem=np.frombuffer(base64.b64decode(survey['grid']),'<f4').reshape(survey['nx'],survey['nz'])
scene=bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene.unit_settings.system='METRIC'
scene.view_settings.view_transform='Standard'
scene.render.image_settings.quality=96
scene.world.color=(.55,.65,.82)

def make_asphalt():
    # Periodic multiscale aggregate. A single UV unit covers a lane by 8.4 m.
    w,h=1024,2048
    rng=np.random.default_rng(41130)
    def noise(u,v):
        field=rng.normal(size=(v,u)).astype('f')
        def weights(n,m):
            t=np.arange(n,dtype='f')*(m/n)
            i=np.floor(t).astype(int); f=t-i
            return i,(i+1)%m,f*f*(3-2*f)
        i,j,x=weights(w,u)
        a,b,y=weights(h,v)
        z=field[:,i]*(1-x)+field[:,j]*x
        return (z[a]*(1-y[:,None])+z[b]*y[:,None]).astype('f')
    u=np.arange(w,dtype='f')[None,:]/w
    v=np.arange(h,dtype='f')[:,None]/h
    grain=noise(1024,2048)
    stone=noise(452,904)
    dust=noise(116,252)
    wear=noise(16,28)
    drift=noise(1,4)*.009
    tracks=np.exp(-((u-.255+drift)/.086)**2)+np.exp(-((u-.745+drift)/.086)**2)
    seam=np.minimum(u,1-u)
    mineral=noise(4,7)*2.9+wear*2.7+noise(44,7)*1.6+noise(79,152)*2
    road=77+mineral+grain*10+stone*11+dust*5+np.maximum(stone-.9,0)**2*6
    road-=tracks*(10+wear*1.6)+np.exp(-seam*35)*8+np.exp(-seam*310)*10
    # Short tar-filled fissures, interrupted every few metres.
    for a,b,c in ((.09,.55,.13),(.884,.14,.08),(.44,.8,.05)):
        dx=np.abs(u-a-.013*noise(1,21)-.003*noise(1,103)-.001*noise(1,478))
        road-=np.exp(-dx*550)*30*np.clip(6-abs(v-b)*6/c,0,1)
    warm=dust*.88+stone*.9
    rgba=np.stack([road-4+warm,road,road+5-warm,0*road+255],axis=2)
    image=bpy.data.images.new('Basalt • 3.6 × 8.4 m',width=w,height=h,alpha=False)
    image.pixels.foreach_set(np.clip(rgba/255,0,1).astype('f').ravel())
    image.filepath_raw=str(OUT/'bitume.jpg')
    image.file_format='JPEG'
    image.save()
    image.pack()
    return image

tex=make_asphalt()
swatches=[('Basalt',0xffffff),('Thermoplast',0xf3f2e9),('Rinne',0x44484b),
          ('Granit',0xb7b6b0),('Bordstein',0x717579),('Fase',0xd1d0c8),('Randlinie',0xe8e8e1),
          ('Gusseisen',0x5e6161),('Schlitze',0x202428),('Rahmen',0x888987)]
materials=[]
for i,(name,col) in enumerate(swatches):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nd=m.node_tree.nodes; link=m.node_tree.links.new
    p=nd.get('Principled BSDF')
    p.inputs['Roughness'].default_value=.79 if i==0 else .58
    m.diffuse_color=tuple((((col >> s)&255)/255)**2.2 for s in (16,8,0))+(1,)
    p.inputs['Base Color'].default_value=m.diffuse_color
    if not i:
        t=nd.new('ShaderNodeTexImage'); t.image=tex;t.location=(-640,280)
        bump=nd.new('ShaderNodeBump');bump.location=(-314,-73)
        bump.inputs['Strength'].default_value=.28
        bump.inputs['Distance'].default_value=.003
        link(t.outputs[0],p.inputs['Base Color']);link(t.outputs[0],bump.inputs['Height'])
        link(bump.outputs['Normal'],p.inputs['Normal'])
    materials.append(m)

def grid(x,z):
    a=np.clip((x+1248)/8,1,dem.shape[0]-2.001)
    b=np.clip((z+4080)/8,1,dem.shape[1]-2.001)
    i=a.astype(int);j=b.astype(int)
    def weights(t):
        s=1-t
        return [s**3,4-6*t*t+3*t**3,4-6*s*s+3*s**3,t**3]
    wx,wz=weights(a-i),weights(b-j)
    return sum(wx[u]*wz[v]*dem[i+u-1,j+v-1] for u in range(4) for v in range(4))/36

def elevation(world,x,z):
    if world=='t':return 0
    if world=='r':
        k=np.clip((-z-205)/150,0,1)
        return 7*k*k*(3-2*k)
    y=grid(x,z)
    d=(x-540.5)*.97-(z-1111.2)*.249
    idx=(x>501)&(x<592)&(z>1050)&(z<1204)&(abs(d)<16)
    h=d[idx]; a=x[idx]; b=z[idx]
    f=np.clip(np.minimum((16-abs(h))/11,np.minimum((b-1050)/25,(1204-b)/22)),0,1)
    y[idx]+=(grid(a-h*.97,b+h*.249)-y[idx]-h*.016)*f*f*(3-2*f)
    return y

# Strip-builder coordinates: x, z, transverse vector, left and right limits.
def at(p,d,y):
    return p[0]+p[2]*d,p[1]+p[3]*d,y
def blend(p,q,f):
    return tuple(a+(b-a)*f for a,b in zip(p,q))
def face(m,a,b,c,d,s=0,e=0):
    quads.append((m,*a,*b,*c,*d,s/8.4,e/8.4))
def band(p,q,l,r,y,m,lo=None,hi=None,y2=None):
    if lo is None:lo=l
    if hi is None:hi=r
    if y2 is None:y2=y
    face(m,at(p,l,y),at(p,r,y2),at(q,lo,y),at(q,hi,y2))
def stripe(p,q,s,e,d,d2,width,period,ink,unbroken=False):
    first=s if unbroken else floor(s/period)*period
    while first<e:
        a=max(s,first);b=e if unbroken else min(e,first+ink)
        if b>a+.035:
            f=(a-s)/(e-s);g=(b-s)/(e-s)
            l=d+(d2-d)*f; r=d+(d2-d)*g
            band(blend(p,q,f),blend(p,q,g),l-width,l+width,.034,1,r-width,r+width)
        if unbroken:break
        first+=period

def bed(p,q,s,e,n,level=0):
    # Modest crown. Keep tyre contact within 14 mm of the simulation.
    def pt(row,k):
        f=k/n; y=level+.014*(1-abs(2*f-1))
        return at(row,row[4]+(row[5]-row[4])*f,y)
    for k in range(n):
        if n%2 and k==n//2:
            # Split the middle lane at the crown without duplicating tyre tracks.
            face(16,pt(p,k),pt(p,k+.5),pt(q,k),pt(q,k+.5),s,e)
            face(32,pt(p,k+.5),pt(p,k+1),pt(q,k+.5),pt(q,k+1),s,e)
        else:
            face(0,pt(p,k),pt(p,k+1),pt(q,k),pt(q,k+1),s,e)

def edges(p,q,kerb,lines=True,drop=(1,1)):
    for k,sign in ((4,-1),(5,1)):
        d=p[k];e=q[k]
        def rail(l,r,y,y2,m):
            if sign<0:l,r,y,y2=r,l,y2,y
            def lift(y,f):return y if y<.05 else .018+(y-.018)*f
            face(m,at(p,d+sign*l,lift(y,drop[0])),at(p,d+sign*r,lift(y2,drop[0])),
                 at(q,e+sign*l,lift(y,drop[1])),at(q,e+sign*r,lift(y2,drop[1])))
        if lines:rail(-.362,-.225,.023,.023,6)
        if kerb:
            rail(-.142,.007,.012,.012,2)
            rail(.003,.019,-.064,.099,4)
            rail(.019,.052,.099,.131,5)
            rail(.052,.217,.131,.131,3)
            rail(.217,.23,.131,-.073,4)

def norm(x,y):
    n=hypot(x,y) or 1
    return x/n,y/n
def normal(a,b):
    return norm(a[1]-b[1],b[0]-a[0])
def joint(a,b):
    d=max(.70,1+a[0]*b[0]+a[1]*b[1])
    return ((a[0]+b[0])/d,(a[1]+b[1])/d) if d>.701 else a
def width(row):
    return row[6] or max(2.45 if row[2] else 3.34,row[1]*(1.86 if row[4] else 1.55)+.51)
net=defaultdict(list)
routes=[]
for row in survey['roads']:
    pts=[]
    for p in row[5]:
        if not pts or hypot(p[0]-pts[-1][0],p[1]-pts[-1][1])>.099:pts.append(tuple(p))
    if len(pts)<2:continue
    for a,b in zip(pts,pts[1:]):
        net[a].append((b,width(row)));net[b].append((a,width(row)))
    routes.append((pts,row))

def shape(pts,w):
    # Quadratic fillets bounded to 32 cm at the centre, no change to intersections.
    clean=[pts[0]]
    for a,b,c in zip(pts,pts[1:],pts[2:]):
        u=normal(a,b);v=normal(b,c)
        angle=hypot(u[0]-v[0],u[1]-v[1])
        if len(net[b])!=2 or angle<.057 or angle>1.3:clean.append(b);continue
        L=hypot(a[0]-b[0],a[1]-b[1]);R=hypot(c[0]-b[0],c[1]-b[1])
        r=min(.41*L,.41*R,1.27/angle,5)
        if r<w*angle*.59:clean.append(b);continue
        A=blend(b,a,r/L);C=blend(b,c,r/R)
        for t in (0,.33333,.66667,1):clean.append(blend(blend(A,b,t),blend(b,C,t),t))
    clean.append(pts[-1])
    chain=[];gaps=[];length=0.
    for i,b in enumerate(clean):
        if i:length+=hypot(b[0]-clean[i-1][0],b[1]-clean[i-1][1])
        deg=net.get(b,[])
        if len(deg)>=3:gaps.append((length,max(k[1] for k in deg)+1.2))
        a=clean[i-1] if i else None
        c=clean[i+1] if i<len(clean)-1 else None
        if len(deg)==2:
            if not i:a=next((v for v,_ in deg if v!=pts[1]),None)
            if not c:c=next((v for v,_ in deg if v!=pts[-2]),None)
        n=joint(normal(a,b),normal(b,c)) if a and c else normal(a,b) if a else normal(b,c)
        half=sum(k[1] for k in deg)*.5 if len(deg)==2 and i in (0,len(clean)-1) else w
        chain.append((length,(*b,*n,-half,half)))
    for (s,p),(e,q) in zip(chain,chain[1:]):
        # Denser sections near the ramps where the lateral grade changes quickly.
        m=ceil((e-s)/(1.65 if p[1]<-1930 and p[0]<-170 else 3.35))
        cuts={s+(e-s)*i/m for i in range(m+1)}
        for x,r in gaps:
            for t in (x-r,x+r):
                if s+.10<t<e-.10 and all(abs(t-y)>.10 for y in cuts):cuts.add(t)
        cuts=sorted(cuts)
        for a,b in zip(cuts,cuts[1:]):
            assert b>a
            yield a,b,blend(p,q,(a-s)/(e-s)),blend(p,q,(b-s)/(e-s)),any(abs((a+b)*.5-x)<r for x,r in gaps)

def fillets():
    # Build small rounded aprons between adjacent approach edges.
    from math import atan2
    for (x,z),links in net.items():
        if len(links)<3:continue
        ways=sorted((atan2(b-z,a-x),w,hypot(a-x,b-z)) for (a,b),w in links)
        for (u,l,A),(v,r,B) in zip(ways,ways[1:]+ways[:1]):
            theta=(v-u)%(2*pi)
            if not .83<theta<2.53:continue
            a=(r+l*cos(theta))/sin(theta)
            b=(l+r*cos(theta))/sin(theta)
            if min(a,b)<.25 or a>min(A+1,11) or b>min(B+1,11):continue
            t=min(2.15,max(.3,min(A-a,B-b)),.48*min(l,r))
            X=x+cos(u)*a-sin(u)*l; Z=z+sin(u)*a+cos(u)*l
            c=(X,Z,-.004)
            left=(X+cos(u)*t,Z+sin(u)*t,-.004)
            right=(X+cos(v)*t,Z+sin(v)*t,-.004)
            origin=(X-.26*(cos(u)+cos(v)),Z-.26*(sin(u)+sin(v)),-.008)
            def corner(f):
                return blend(blend(left,c,f),blend(c,right,f),f)
            for k in range(5):
                p=corner(k/5);q=corner((k+1)/5)
                face(0,blend(origin,p,.12),p,blend(origin,q,.12),q,k*.29,(k+1)*.29)


def drain(p,q,s,e):
    if e-s<.76:return
    def box(a,b,l,r,y,m):
        u=blend(p,q,.5+a/(e-s));v=blend(p,q,.5+b/(e-s))
        band(u,v,u[5]-r,u[5]-l,y,m,v[5]-r,v[5]-l)
    box(-.303,.303,.012,.20,.017,9)
    box(-.277,.277,.026,.186,.021,7)
    for k in range(7):
        a=-.24+.074*k
        box(a,a+.038,.046,.169,.025,8)

def darmstadt():
    fillets()
    for pts,row in routes:
        _,n,one,limit,fast,*_=row
        sections=list(shape(pts,width(row)))
        for i,(s,e,p,q,junction) in enumerate(sections):
            bed(p,q,s,e,n)
            if junction:continue
            ramp=(0 if i>0 and sections[i-1][4] else 1,0 if i+1<len(sections) and sections[i+1][4] else 1)
            edges(p,q,not fast,n>=2 or fast,ramp)
            if not fast and p[1]>-1500 and e%39<e-s and min(ramp):drain(p,q,s,e)
            for k in range(1,n):
                f=k/n*2-1
                stripe(p,q,s,e,p[5]*f,q[5]*f,.078 if fast else .066,12 if fast else 6,6 if fast else 3)
    for x,z,a,w,zebra in survey['crossings']:
        def pt(s):return (x+s*sin(a),z-s*cos(a),cos(a),sin(a))
        d=-w+(.3 if zebra else .18)
        while d<w-(.48 if zebra else .20):
            if zebra:band(pt(-1.72),pt(1.72),d,d+.48,.052,1)
            else:
                for s in (-1.52,1.52):band(pt(s-.095),pt(s+.095),d,min(d+.51,w-.12),.052,1)
            d+=.98 if zebra else .92

def school():
    rows,cols,end=map(survey.get,['rows','cols','end'])
    def project(o):
        _,x,z,a,l=o
        return x,z,cos(a),sin(a),-l['width'],l['width']+l['extra']
    for A,B in zip(survey['highway'],survey['highway'][1:]):
        s,e=A[0],B[0];p,q=project(A),project(B)
        side=min(s+1,end-s-1)
        bed(p,q,s,e,2 if side<708 else 4)
        if min(abs(side-y) for y in rows)<8:continue
        edges(p,q,side<556)
        if A[4]['u']<.16:stripe(p,q,s,e,0,0,.071,6,3)
        if A[4]['u']>.65:
            for f in (-1,1):stripe(p,q,s,e,4.44*f,4.44*f,.078,12,6)
        if A[4]['extra']>.35:stripe(p,q,s,e,-p[4]-.42,-q[4]-.42,.11,4.5,2.25)
    for horiz,axes,intersections in ((True,rows,cols),(False,[-200,240],rows)):
        for t in axes:
            def at_s(s):return (s,-t,0,1,-4.35,4.35) if horiz else (t,-s,1,0,-4.15,4.15)
            for s in (range(-204,484,4) if horiz else range(-104,512,4)):
                p,q=at_s(s),at_s(s+4)
                bed(p,q,s,s+4,2,-.006 if horiz else 0)
                if min(abs(s+2-i) for i in intersections)>8:
                    stripe(p,q,s,s+4,0,0,.068,6,3);edges(p,q,True)
def riviera():
    def project(o):
        s,x,z,a=o
        return x,z,cos(a),sin(a),-4.3,4.3
    for A,B in zip(survey['training'],survey['training'][1:]):
        s,e=A[0],B[0];p,q=project(A),project(B)
        bed(p,q,s,e,2,-.004)
        if min(abs(s+1-y) for y in survey['stops'])>5:stripe(p,q,s,e,0,0,.07,6,3)


def bake(world,label):
    data=np.array(quads,dtype='f')
    quads.clear()
    coords=data[:,1:13].copy().reshape((-1,4,3))
    x,z,y=coords.reshape(-1,3).T
    y+=elevation(world,x,z);z*=-1
    n=len(coords)
    geo=bpy.data.meshes.new(label)
    geo.vertices.add(4*n);geo.vertices.foreach_set('co',coords.ravel())
    geo.loops.add(4*n)
    geo.loops.foreach_set('vertex_index',(np.arange(4*n,dtype=np.int32).reshape(-1,4)[:,[0,1,3,2]]).ravel())
    geo.polygons.add(n)
    geo.polygons.foreach_set('loop_start',np.arange(0,n*4,4,dtype=np.int32))
    for m in materials:geo.materials.append(m)
    geo.polygons.foreach_set('material_index',data[:,0].astype(np.int32)&15)
    uv=np.empty((n,4,2),dtype='f')
    uv[:,:,0]=[0,1,1,0];uv[:,:,1]=data[:,[13,13,14,14]]
    uv[data[:,0]==16,:,0]=[0,.5,.5,0]
    uv[data[:,0]==32,:,0]=[.5,1,1,.5]
    geo.uv_layers.new(name='LaneUV',do_init=False).data.foreach_set('uv',uv.ravel())
    geo.update(calc_edges=True)
    obj=bpy.data.objects.new(label,geo)
    scene.collection.objects.link(obj)
    obj['length_unit']='m'
    obj['axis']='X east of road local origin, Y = -Z in browser'
    bpy.context.view_layer.objects.active=obj
    # Export back from Blender mesh attributes. Each quad is local to a 142 m tile.
    geo.vertices.foreach_get('co',coords.ravel())
    geo.uv_layers.active.data.foreach_get('uv',uv.ravel())
    tags=np.empty(n,dtype='i');geo.polygons.foreach_get('material_index',tags)
    tags[uv[:,1,0]==.5]|=16
    tags[uv[:,0,0]==.5]|=32
    coords[:,:,1]*=-1
    tiles=np.floor(coords[:,:,:2].mean(axis=1)/142).astype(int)
    coords[:,:,:2]-=tiles[:,None,:]*142+71
    keys=tiles[:,0]*10000+tiles[:,1]
    # Reuse vertices between adjacent quads. Each tile has its own metre datum.
    packed=np.rint(coords*[100,100,1000]).astype(np.int32)
    assert np.isfinite(coords).all() and abs(packed[:,:,:2]).max()<32767
    start=uv[:,0,1]
    texcoords=np.rint(np.stack((start%1,uv[:,2,1]-start),axis=1)*32768)
    assert texcoords.min()>=0 and texcoords.max()<65536
    texcoords=texcoords.astype('<u2')
    order=np.argsort(keys,kind='stable')
    result={}
    for ix in np.split(order,np.where(np.diff(keys[order]))[0]+1):
        block=packed[ix].reshape(-1,3)
        datum=round((int(block[:,2].max())+int(block[:,2].min()))/2000)
        block[:,2]-=datum*1000
        assert np.max(abs(block[:,2]))<32768
        xyz,inverse=np.unique(block,return_inverse=True,axis=0)
        assert len(xyz)<65536 and len(ix)<65536
        surface=(tags[ix]&15)==0
        header=struct.pack('<hHH',datum,len(xyz),len(ix))
        payload=(header+xyz.astype('<i2').tobytes()+inverse.astype('<u2').tobytes()+
                 tags[ix].astype('u1').tobytes()+texcoords[ix[surface]].tobytes())
        result[str(keys[ix[0]])]=base64.b64encode(payload).decode()
    print(label,n,'quads',len(result),'tiles',flush=True)
    return result

result={'colors':[c for name,c in swatches]}
for k,name,build in [('d','Darmstadt',darmstadt),('t','Fahrschule · A5',school),('r','Riviera',riviera)]:
    quads=[]
    build()
    result[k]=bake(k,name)
    bpy.context.view_layer.objects.active.hide_viewport=(k!='d')
    bpy.context.view_layer.objects.active.hide_render=(k!='d')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        region=area.spaces.active.region_3d
        region.view_location=(546,-1126,14)
        region.view_distance=139
        area.spaces.active.clip_end=16000
        area.spaces.active.shading.color_type='TEXTURE'
target=ROOT.parent/'DB-Cooper-v10-Routes.blend'
if '--' in sys.argv: target=Path(sys.argv[sys.argv.index('--')+1]).resolve()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
(OUT/'roadnet.js').write_text('// Blender export. Regenerate with engine/roads.py\nexport const pavement='+json.dumps(result,separators=(',',':'))+'\n')

