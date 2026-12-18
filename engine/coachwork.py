"""Blender 4.x, in metres. Run from root with blender -b -t 2 -P engine/coachwork.py"""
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
        b.segments=1 if key=='timber' else 3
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
def sweep(key,points,rx,ry,n=10):
    v=[];f=[]
    for j,p in enumerate(points):
        tangent=(Vector(points[min(len(points)-1,j+1)])-Vector(points[max(0,j-1)])).normalized()
        u=tangent.cross(Vector((0,0,1))).normalized()
        if u.length<.05:u=Vector((1,0,0))
        b=tangent.cross(u)
        for i in range(n):
            a=2*pi*i/n
            v.append(Vector(p)+u*rx*cos(a)+b*ry*sin(a))
            if j:
                r=(j-1)*n+i;s=(j-1)*n+(i+1)%n
                f.append((r,s,s+n,r+n))
    f+=[tuple(reversed(range(n))),tuple(range(len(v)-n,len(v)))]
    obj(key,v,f,0,True)
def sheet(key,fn,w,h):
    v=[fn(2*i/w-1,j/h) for j in range(h+1) for i in range(w+1)]
    f=[]
    for j in range(h):
        for i in range(w):
            a=j*(w+1)+i
            f.append((a,a+1,a+w+2,a+w+1))
    obj(key,v,f,0,True)
# Body stampings. Ridges are built into the panel, so their reflections shift.
def panel(s,t):
    shoulder=exp(-((abs(s)-(.74-.19*t))/.049)**2)
    crown=.017*(1-s*s)+.018*shoulder-.071*s**12
    return (.294+s*(.907-.067*t),-.335-.144*t**2+crown,-.83-1.42*t+.137*t**5*s**4)
sheet('bonnet',panel,68,16)
for f in [-1,1]:
    sweep('gap',[panel(f*(.82-.16*t/20),t/20) for t in range(21)],.0026,.0023,6)
    # A-pillars with a black rubber seal, a sewn lining and a narrow welt.
    def column(t):
        return (.239+f*(.618+.138*t),.417-.83*t,-.28-.624*t-.045*sin(t*pi))
    path=[column(j/10) for j in range(11)]
    sweep('gasket',path,.064,.043,12)
    sweep('lining',[(x+.016*f,y,z+.016) for x,y,z in path],.056,.045,12)
    sweep('piping',[(x-.016*f,y,z+.052) for x,y,z in path],.0021,.0021,5)
    sweep('door',[(.22+.84*f,-.243,-.90),(.18+.82*f,-.202,-.51),(.135+.801*f,-.197,.02)],.059,.063)
    # Sculpted mirror outer shell, inner black bezel and recessed glass.
    x0=.006+f*.820
    def shell(key,rings):
        v=[];faces=[];n=40
        for j,(sx,sy,z) in enumerate(rings):
            for i in range(n):
                a=2*pi*i/n
                d=math.copysign(abs(cos(a))**.61,cos(a))
                e=math.copysign(abs(sin(a))**.64,sin(a))
                v.append((x0+f*sx*d,-.132+sy*e+.012*d,z+.038*d))
                if j:
                    q=j*n+i;b=j*n+(i+1)%n
                    faces.append((q-n,b-n,b,q))
        obj(key,v,faces,0,True)
    shell('mirrorPaint',[(.01,.01,-1.03),(.114,.067,-.976),(.145,.091,-.918),(.143,.086,-.899)])
    shell('rubber',[(.144,.087,-.901),(.14,.085,-.889),(.132,.076,-.891),(.127,.074,-.9)])
    shell('leftGlass' if f<0 else 'rightGlass',[(.127,.074,-.9),(.093,.052,-.894),(0,0,-.886)])
    sweep('rubber',[(x0,-.2,-.935), (x0-.05*f,-.228,-.887),(x0-.118*f,-.228,-.832)],.02,.022)
# Cowl, defroster louvres and parked windscreen wipers.
sheet('dash',lambda s,t:(.2+.887*s,-.279+.006*(1-s*s)-.021*t,-.365-.839*t+.064*s*s),24,8)
for i in [-1,1]:
    box('gasket',(.21+i*.37,-.287,-.78),(.505,.018,.065),.008)
    for j in range(3):box('lining',(.21+i*.37,-.277,-.8+j*.018),(.476,.004,.004))
    x=.21+.412*i
    sweep('rubber',[(x+.69*s,-.255+.022*(1-s*s)+.009*s,-.955+.041*s*s) for s in [j*.05 for j in range(-10,11)]],.008,.009)
    sweep('gasket',[(x-.22,-.33,-.91),(x-.09,-.269,-.934),(x+.034,-.255,-.949)],.009,.008)
# Bevelled, slatted street benches and reflective bollards. Local Y is up.
for j in range(5):box('timber',(0,.473,.216-.108*j),(1.72,.052,.095),.008)
for j in range(3):box('timber',(0,.63+j*.117,-.24-.02*j),(1.72,.1,.049),.007)
for i in [-1,1]:
    sweep('frame',[(.623*i,.01,.222),(.623*i,.425,.17),(.623*i,.425,-.15),(.623*i,.01,-.207)],.029,.026,8)
    sweep('frame',[(.623*i,.415,-.239),(.623*i,.89,-.319)],.028,.024,8)
for key,h1,h2,d in [('steel',0,.76,.059),('band',.62,.688,.061),('cap',.76,.779,.056)]:
    sweep(key,[(0,h1,0),(0,h2,0)],d,d,12)
# Street and cabin details. Lathe sections defined from foot to crown.
def lathe(key,rows,n=10):
    v=[];f=[]
    for j,(y,x,z,w,d) in enumerate(rows):
        for i in range(n):
            a=2*pi*i/n
            v.append((x+w*cos(a),y,z+d*sin(a)))
            if j:
                p=j*n+i;q=j*n+(i+1)%n
                f.append((p-n,p,q,q-n))
    f+=[tuple(range(n)),tuple(reversed(range(len(v)-n,len(v))))]
    obj(key,v,f,0,True)
def ring(key,c,r,b,n,m):
    v=[];f=[]
    for j in range(n):
        for k in range(m):
            a=2*pi*j/n;t=2*pi*k/m
            v.append((c[0]+(r+b*cos(t))*cos(a),c[1]+(r+b*cos(t))*sin(a),c[2]+b*sin(t)))
            i=j*m+k;p=j*m+(k+1)%m
            f.append((i,(i+m)%(m*n),(p+m)%(m*n),p))
    obj(key,v,f,0,True)
ring('rim',(0,0,0),.166,.0206,96,12)
# Curved spokes and airbag boss inset, common fit for the 12 trim skins.
sheet('spokes',lambda x,t:(x*.166,(t-.5)*.136-.018*x*x,.009+.019*exp(-5*x*x)),28,6)
sheet('lowerSpoke',lambda x,t:(x*.075,-.166+.14*t,.012+.011*t),8,12)
sheet('boss',lambda x,t:(x*.088,.077-.168*t,.031-.014*(x**2+(t*2-1)**2)),14,14)
lathe('bole',[(-.045,0,0,.026,.027),(.035,0,0,.019,.019),(.27,.005,.006,.014,.014),(.58,-.021,.001,.005,.005)],7)
for a in [0,2.1,4.2]:
    sweep('bole',[(0,.26,0),(.07*cos(a),.385,.07*sin(a)),(.19*cos(a),.562,.19*sin(a))],.009,.008,4)
# Irregular three-dimensional crown with separate lobes.
for j,(x,z,y,w,h) in enumerate([(0,0,.66,.292,.355),(-.132,.119,.552,.21,.23),(.13,-.11,.56,.219,.246)]):
    rows=[]
    for q,r in [(-.98,.12),(-.62,.8),(.12,1),(.72,.74),(.99,.16)]:
        rows.append((y+h*q,x+.03*sin(j+q*7),z+.033*cos(j+q*5),w*r,w*r*.97))
    lathe('leaves',rows,8)
# Pedestrian bodies in two poses. All limbs have solid cross-sections.
for step in [0,1]:
    def body(key,rows,n=8):lathe(key+str(step),rows,n)
    body('coat',[(.785,0,0,.19,.139),(.93,0,0,.168,.126),(1.15,0,-.017,.157,.115),(1.346,0,0,.207,.134),(1.437,0,.012,.208,.108),(1.487,0,.015,.083,.086)],10)
    body('neck',[(1.42,0,.01,.069,.064),(1.536,0,.034,.057,.061)])
    body('face',[(1.497,0,.083,.043,.039),(1.56,0,.046,.082,.099),(1.66,0,.037,.091,.102),(1.733,0,.02,.08,.096),(1.769,0,.03,.044,.054)],10)
    body('hair',[(1.563,0,-.023,.085,.057),(1.673,0,.006,.104,.12),(1.739,0,.018,.087,.118),(1.784,0,.022,.041,.061)])
    for side in (-1,1):
        a=side*step*.152
        x=side*.095
        body('jeans',[(.097,x*1.12,a,.067,.067),(.328,x,a*.74,.077,.083),(.467,x,.043+a*.6,.071,.081),(.635,x,a*.34,.083,.091),(.93,x*.84,0,.096,.117)])
        body('shoe',[(.008,x*1.15,a+.05,.072,.135),(.048,x*1.15,a+.058,.075,.143),(.097,x*1.15,a+.037,.061,.099),(.157,x*1.12,a,.064,.074)])
        x=side*.235
        body('coat',[(.892,x*.913,.081-a,.055,.052),(1.141,x*1.065,-.043-a*.6,.062,.063),(1.356,x*.861,-.017,.074,.08),(1.436,x*.717,.006,.054,.072)])
        body('hand',[(.769,x*.875,.113-a,.027,.035),(.85,x*.896,.094-a,.04,.05),(.924,x*.91,.073-a,.032,.037)],6)
        body('eyes',[(1.619,side*.038,.13,.024,.01),(1.632,side*.038,.131,.026,.009)],6)
    if step==1:
        body('bag',[(.953,0,-.155,.124,.082),(1.12,0,-.183,.154,.107),(1.38,0,-.14,.136,.083),(1.43,0,-.102,.085,.046)])
# Public transport and street furniture.
for key,y0,y1,r in [('bin',.06,1.021,.226),('collar',.857,.992,.23),('lid',1.014,1.073,.241),('advert',.03,2.49,.555),('plinth',0,.19,.594),('canopy',2.45,2.54,.644)]:
    lathe(key,[(y0,0,0,r,r),(y1,0,0,r,r)],16 if y1<2 else 28)
lathe('top',[(2.54,0,0,.648,.648),(2.817,0,0,.048,.048)],24)
for x in [-.52,.52]:
    ring('tyres',(x,.349,0),.321,.022,30,6)
    for j in range(6):
        a=j*pi/6
        sweep('spokesBike',[(x-.31*cos(a),.349-.31*sin(a),0),(x+.31*cos(a),.349+.31*sin(a),0)],.004,.004,3)
for pts in [[(-.52,.349),(-.154,.712),(-.061,.341),(-.52,.349)],[(-.154,.712),(.298,.726),(-.061,.341)],[(.52,.349),(.298,.726),(.272,.971)],[(-.154,.712),(-.197,.893)]]:
    sweep('bike',[(x,y,.024) for x,y in pts],.018,.017,6)
sweep('bike',[(.31,.995,-.224),(.272,.971,0),(.31,.995,.224)],.018,.019,6)
box('saddle',(-.195,.91,0),(.21,.055,.128),.015)
box('planter',(0,.344,0),(1.28,.678,.568),.026)
for x in [-.407,0,.415]:
    lathe('herbs',[(.586,x,0,.103,.155),(.843,x,.033,.316,.25),(1.17-.3*x,x,0,.165,.141),(1.33-.3*x,x,0,.044,.079)],7)


# Bus shelter, bollards and bike stands for the school district.
for x in [-1.75,1.75]:
    for z in [-.62,.62]:
        box('shelterSteel',(x,1.16,z),(.07,2.32,.07))
box('shelterSteel',(0,1.16,.62),(.06,2.32,.06))
box('shelterSteel',(0,2.27,.62),(3.56,.08,.07))
box('shelterRoof',(0,2.38,.02),(3.86,.1,1.62),.02)
box('shelterGlass',(0,1.22,.62),(3.44,1.96,.02))
for x in [-1.75,1.75]:
    box('shelterGlass',(x,1.22,0),(.02,1.96,1.16))
box('shelterBench',(.35,.47,.4),(1.9,.05,.36),.012)
for x in [-.45,1.15]:
    box('shelterSteel',(x,.23,.48),(.05,.46,.05))
lathe('bollard',[(0,0,0,.078,.078),(.82,0,0,.078,.078),(.9,0,0,.062,.062),(.94,0,0,.03,.03)],12)
lathe('bollardBand',[(.66,0,0,.081,.081),(.76,0,0,.081,.081)],12)
sweep('stand',[(0,0,-.38),(0,.58,-.38),(0,.71,-.3),(0,.76,0),(0,.71,.3),(0,.58,.38),(0,0,.38)],.024,.024,8)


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
with open(os.path.join(root,'docs','mouldings.js'),'w') as f:
    f.write('// Meshes generated in Blender by engine/coachwork.py\nexport const parts='+json.dumps(output,separators=(',',':'))+'\n')
