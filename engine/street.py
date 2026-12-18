"""Blender 4.x or the bpy module, in metres. Run from root with blender -b -P engine/street.py"""
import bpy, bmesh, os, subprocess
from math import sin, cos, pi

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
path = os.path.join(root, 'docs', 'cars', 'street.glb')
bpy.ops.wm.read_factory_settings(use_empty=True)
mats = {}
for name, col, metal, rough in [('iron', (.07, .068, .066), .55, .5), ('hole', (.004, .004, .004), 0, 1), ('frame', (.16, .155, .15), .2, .75)]:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    mats[name] = m


def part(name):
    bm = bmesh.new()
    return name, bm, []


def box(bm, tags, c, s, mat, bevel=0):
    geo = bmesh.ops.create_cube(bm, size=1)
    vs = geo['verts']
    for v in vs:
        v.co.x = c[0] + v.co.x * s[0]
        v.co.y = c[1] + v.co.y * s[1]
        v.co.z = c[2] + v.co.z * s[2]
    faces = list({f for v in vs for f in v.link_faces})
    if bevel:
        edges = list({e for f in faces for e in f.edges})
        res = bmesh.ops.bevel(bm, geom=edges, offset=bevel, segments=1, affect='EDGES', profile=.5)
        faces = list({f for f in faces if f.is_valid} | set(res['faces']))
    for f in faces:
        tags.append((f, mat))


def ring(bm, tags, r0, r1, z0, z1, mat, n=40):
    verts = []
    for r, z in [(r0, z0), (r0, z1), (r1, z1), (r1, z0)]:
        verts.append([bm.verts.new((cos(2 * pi * i / n) * r, sin(2 * pi * i / n) * r, z)) for i in range(n)])
    for k in range(4):
        a, b = verts[k], verts[(k + 1) % 4]
        for i in range(n):
            j = (i + 1) % n
            tags.append((bm.faces.new((a[i], a[j], b[j], b[i])), mat))


def disc(bm, tags, r, z, mat, n=40):
    c = bm.verts.new((0, 0, z))
    vs = [bm.verts.new((cos(2 * pi * i / n) * r, sin(2 * pi * i / n) * r, z)) for i in range(n)]
    for i in range(n):
        tags.append((bm.faces.new((c, vs[i], vs[(i + 1) % n])), mat))


def finish(name, bm, tags):
    mesh = bpy.data.meshes.new(name)
    order = []
    for f, m in tags:
        if f.is_valid and m not in order:
            order.append(m)
    for f, m in tags:
        if f.is_valid:
            f.material_index = order.index(m)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = False
    bm.to_mesh(mesh)
    bm.free()
    for m in order:
        mesh.materials.append(mats[m])
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)


name, bm, tags = part('manhole')
ring(bm, tags, .315, .4, -.02, .012, 'frame', 48)
disc(bm, tags, .315, .006, 'iron', 48)
ring(bm, tags, .3, .315, -.02, .006, 'hole', 48)
for r, n in [(.07, 6), (.13, 12), (.19, 18), (.25, 24)]:
    for i in range(n):
        a = 2 * pi * (i + .5 * (n % 12 == 0)) / n
        box(bm, tags, (cos(a) * r, sin(a) * r, .011), (.032, .032, .01), 'iron', .004)
ring(bm, tags, .282, .296, .006, .014, 'iron', 48)
for i in range(2):
    box(bm, tags, ((i - .5) * .12, 0, .009), (.045, .018, .006), 'hole')
finish(name, bm, tags)

name, bm, tags = part('gully')
box(bm, tags, (0, 0, -.004), (.6, .5, .032), 'frame', .006)
box(bm, tags, (0, 0, .001), (.47, .39, .03), 'hole')
for k in range(9):
    y = -.17 + k * .0425
    box(bm, tags, (0, y, .011), (.47, .02, .012), 'iron', .003)
for x in (-.235, .235):
    box(bm, tags, (x, 0, .011), (.03, .4, .012), 'iron', .003)
box(bm, tags, (0, 0, .012), (.03, .4, .012), 'iron', .003)
finish(name, bm, tags)

for o in bpy.data.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
pack = os.environ.get('GLTFPACK')
if pack:
    subprocess.run(pack.split() + ['-i', path, '-o', path, '-cc', '-kn', '-km'], check=True)
print('built street', os.path.getsize(path))
