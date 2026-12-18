"""Blender 4.x or the bpy module, in metres. Run from root with blender -b -P engine/cars.py"""
import bpy, bmesh, json, math, os, subprocess, sys
from math import sin, cos, pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(root, 'docs', 'cars')
os.makedirs(out, exist_ok=True)

shades = {
    'paint': ((.8, .8, .8), .55, .3),
    'glass': ((.02, .025, .03), 0, .04),
    'trim': ((.018, .019, .02), 0, .62),
    'gap': ((.004, .004, .004), 0, .9),
    'liner': ((.012, .012, .012), 0, .95),
    'rubber': ((.035, .035, .036), 0, .85),
    'alloy': ((.62, .63, .65), .95, .3),
    'disc': ((.22, .22, .23), .9, .45),
    'caliper': ((.08, .08, .09), .3, .5),
    'chrome': ((.85, .86, .88), 1, .1),
    'head': ((.3, .32, .34), .85, .12),
    'lamp': ((.95, .95, .92), 1, .18),
    'tail': ((.22, .015, .02), 0, .12),
    'brake': ((.75, .04, .03), 0, .2),
    'drl': ((.92, .94, .95), 0, .2),
    'trim2': ((.05, .052, .055), .3, .4),
    'amber': ((.85, .35, .03), 0, .2),
    'plate': ((1, 1, 1), 0, .5),
    'cabin': ((.035, .035, .038), 0, .8),
    'front': ((1, 1, 1), 0, .4),
    'rear': ((1, 1, 1), 0, .4),
}


def smooth(points):
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    n = len(points)
    d = [(ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) for i in range(n - 1)]
    m = [d[0]] + [0 if d[i - 1] * d[i] <= 0 else (d[i - 1] + d[i]) / 2 for i in range(1, n - 1)] + [d[-1]]
    for i in range(n - 1):
        if d[i] == 0:
            m[i] = m[i + 1] = 0
        else:
            a, b = m[i] / d[i], m[i + 1] / d[i]
            s = a * a + b * b
            if s > 9:
                t = 3 / math.sqrt(s)
                m[i], m[i + 1] = t * a * d[i], t * b * d[i]

    def f(x):
        if x <= xs[0]:
            return ys[0]
        if x >= xs[-1]:
            return ys[-1]
        i = max(k for k in range(n - 1) if xs[k] <= x)
        h = xs[i + 1] - xs[i]
        t = (x - xs[i]) / h
        return (2 * t**3 - 3 * t * t + 1) * ys[i] + (t**3 - 2 * t * t + t) * h * m[i] + (-2 * t**3 + 3 * t * t) * ys[i + 1] + (t**3 - t * t) * h * m[i + 1]
    return f


def rounded(corners, r, n=5):
    res = []
    k = len(corners)
    for i in range(k):
        p, a, b = Vector(corners[i]), Vector(corners[i - 1]), Vector(corners[(i + 1) % k])
        rr = r[i] if isinstance(r, (list, tuple)) else r
        rr = min(rr, (a - p).length * .45, (b - p).length * .45)
        s0, s1 = p + (a - p).normalized() * rr, p + (b - p).normalized() * rr
        for j in range(n + 1):
            t = j / n
            res.append(tuple(s0 * (1 - t) ** 2 + p * 2 * t * (1 - t) + s1 * t * t))
    return res


def chaikin(pts, k=3):
    for _ in range(k):
        q = []
        for i in range(len(pts)):
            a, b = Vector(pts[i]), Vector(pts[(i + 1) % len(pts)])
            q += [a.lerp(b, .25), a.lerp(b, .75)]
        pts = [tuple(p) for p in q]
    return pts


def resample(pts, n):
    v = [Vector(p) for p in pts]
    L = [0]
    for i in range(1, len(v)):
        L.append(L[-1] + (v[i] - v[i - 1]).length)
    res = []
    for j in range(n):
        s = L[-1] * j / (n - 1)
        i = min(max(k for k in range(len(L)) if L[k] <= s + 1e-9), len(v) - 2)
        t = (s - L[i]) / max(L[i + 1] - L[i], 1e-9)
        res.append(v[i].lerp(v[i + 1], t))
    return res


def catmull(pts, per=4):
    res = []
    for i in range(len(pts) - 1):
        p0, p1, p2, p3 = [Vector(pts[max(0, min(len(pts) - 1, j))]) for j in (i - 1, i, i + 1, i + 2)]
        for k in range(per):
            t = k / per
            res.append(.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t**3))
    res.append(Vector(pts[-1]))
    return res


class Car:
    def __init__(self, spec, lod):
        self.s = spec
        self.lod = lod
        self.parts = {}
        self.cur = 'body'
        self.L = spec['L']
        for key in ('top', 'belt', 'bottom', 'w', 'wt'):
            setattr(self, key, smooth(spec[key]))

    def y(self, d):
        return self.L / 2 - d

    def part(self):
        return self.parts.setdefault(self.cur, {'verts': [], 'faces': [], 'mats': [], 'uvs': []})

    verts = property(lambda self: self.part()['verts'], lambda self, v: self.part().__setitem__('verts', v))
    faces = property(lambda self: self.part()['faces'], lambda self, v: self.part().__setitem__('faces', v))
    mats = property(lambda self: self.part()['mats'], lambda self, v: self.part().__setitem__('mats', v))
    uvs = property(lambda self: self.part()['uvs'], lambda self, v: self.part().__setitem__('uvs', v))

    def skins(self):
        body = self.parts['body']
        verts = [Vector(v) for v in body['verts']]
        normals = [Vector() for _ in verts]
        chosen = {'front': [], 'rear': []}
        for f, m in zip(body['faces'][:self.shell], body['mats'][:self.shell]):
            a, b, c = verts[f[0]], verts[f[1]], verts[f[2]]
            n = (b - a).cross(c - a)
            if n.length < 1e-12:
                continue
            for i in f:
                normals[i] += n
            n = n.normalized()
            ctr = sum((verts[i] for i in f), Vector()) / len(f)
            if m != 'paint':
                continue
            if n.y > .55 and ctr.y > self.L * .15:
                chosen['front'].append(f)
            if n.y < -.55 and ctr.y < -self.L * .15:
                chosen['rear'].append(f)
        for key, faces in chosen.items():
            self.cur = key
            used = sorted({i for f in faces for i in f})
            index = {v: k for k, v in enumerate(used)}
            out = [verts[i] + normals[i].normalized() * .012 for i in used]
            self.add(out, [tuple(index[i] for i in f) for f in faces], key, [(verts[i].x, 1 - verts[i].z) for i in used])
        self.cur = 'body'

    def add(self, verts, faces, mat, uv=None):
        o = len(self.verts)
        self.verts += [tuple(v) for v in verts]
        self.uvs += uv or [(0, 0)] * len(verts)
        for f in faces:
            self.faces.append(tuple(i + o for i in f))
            self.mats.append(mat)

    def section(self, d, n):
        zb, zt, w, wt = self.bottom(d), self.top(d), self.w(d), self.wt(d)
        zs = min(self.belt(d), zt - .03)
        c = max(0, min(1, (zt - zs - .06) / .3))
        wt = min(wt, w - .05)
        h = zs - zb
        lower = [(0, zb), (w - .16, zb), (w - .06, zb + .025), (w - .018, zb + .08)]
        side = [(w - .018, zb + .08), (w - .004, zb + .3 * h), (w, zs - .2), (w - .002, zs - .18)]
        upper = [(w - .002, zs - .18), (w - .014, zs - .07), (w - .03, zs - .012), (w - .045, zs)]
        glass = [(w - .045, zs), (w - .07 - .02 * c, zs + .02), (wt + .03 * (1 - c), zt - .07 * c - .022), (wt * .55, zt - .014), (0, zt)]
        pts = []
        for part in (lower, side, upper, glass):
            seg = catmull(part, 6)
            pts += seg if not pts else seg[1:]
        half = resample(pts, n)
        return [Vector((p[0], self.y(d), p[1])) for p in half]

    def body(self):
        N, M = (120, 40) if self.lod == 0 else (30, 12)
        L = self.L
        ds = [L * (.5 - .5 * cos(pi * i / (N - 1))) for i in range(N)]
        rings = []
        for d in ds:
            half = self.section(d, M)
            ring = half + [Vector((-p.x, p.y, p.z)) for p in reversed(half[1:-1])]
            rings.append(ring)
        R = len(rings[0])
        verts = [v for r in rings for v in r]
        faces = []
        for j in range(N - 1):
            for i in range(R):
                a, b = j * R + i, j * R + (i + 1) % R
                faces.append((a, b, b + R, a + R))
        faces.append(tuple(range(R)))
        faces.append(tuple(reversed(range((N - 1) * R, N * R))))
        mesh = bpy.data.meshes.new('shell')
        mesh.from_pydata([tuple(v) for v in verts], [], faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(mesh)
        bm.free()
        shell = bpy.data.objects.new('shell', mesh)
        bpy.context.collection.objects.link(shell)
        s = self.s
        cutters = []
        self.axles = [s['fo'], s['fo'] + s['wb']]
        for d in self.axles:
            for side in (-1, 1):
                w = self.w(d)
                bpy.ops.mesh.primitive_cylinder_add(vertices=40 if self.lod == 0 else 12, radius=s['R'] + .045, depth=.62,
                                                    location=(side * (w + .0), self.y(d), s['R'] + .012), rotation=(0, pi / 2, 0))
                cutters.append(bpy.context.object)
        for c in cutters:
            m = shell.modifiers.new('arch', 'BOOLEAN')
            m.operation = 'DIFFERENCE'
            m.solver = 'EXACT'
            m.object = c
        dg = bpy.context.evaluated_depsgraph_get()
        ev = shell.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev)
        for c in cutters:
            bpy.data.objects.remove(c)
        bpy.data.objects.remove(shell)
        verts = [tuple(v.co) for v in me.vertices]
        o = len(self.verts)
        self.verts += verts
        self.uvs += [(0, 0)] * len(verts)
        for p in me.polygons:
            ctr = p.center
            mat = 'paint'
            for d in self.axles:
                r = math.hypot(ctr.y - self.y(d), ctr.z - s['R'] - .012)
                if r < s['R'] + .052 and abs(ctr.x) < self.w(d) - .004:
                    mat = 'liner'
            if ctr.z < self.bottom(self.L / 2 - ctr.y) + .012 and p.normal.z < -.7:
                mat = 'liner'
            self.faces.append(tuple(i + o for i in p.vertices))
            self.mats.append(mat)
        self.shell = len(self.faces)
        self.bvh = BVHTree.FromPolygons(verts, [tuple(p.vertices) for p in me.polygons])
        bpy.data.meshes.remove(me)

    def hit(self, origin, direction):
        loc, normal, i, dist = self.bvh.ray_cast(origin, direction, 6)
        return loc, normal

    def decal(self, outline, O, U, V, N, lift, mat, res=None, uv=None, mirror=True):
        res = res or (.06 if self.lod == 0 else .2)
        O, U, V, N = Vector(O), Vector(U).normalized(), Vector(V).normalized(), Vector(N).normalized()
        n = len(outline)
        pts = [Vector(p) for p in outline]
        xs = [p.x for p in pts]
        ys = [p.y for p in pts]
        inner = []
        x = min(xs) + res / 2
        while x < max(xs):
            y = min(ys) + res / 2
            while y < max(ys):
                q = Vector((x, y))
                inside = False
                for i in range(n):
                    a, b = pts[i], pts[(i + 1) % n]
                    if (a.y > y) != (b.y > y) and x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x:
                        inside = not inside
                if inside and min((q - pts[i]).length for i in range(n)) > res * .45:
                    inner.append(q)
                y += res
            x += res
        vs, es, fs, *_ = delaunay_2d_cdt(pts + inner, [(i, (i + 1) % n) for i in range(n)], [list(range(n))], 1, 1e-6)
        span = (max(xs) - min(xs), max(ys) - min(ys))
        for side in ((1, -1) if mirror else (1,)):
            flip = Vector((side, 1, 1))
            o2 = Vector((O.x * side, O.y, O.z))
            u2 = Vector((U.x * side, U.y, U.z))
            n2 = Vector((N.x * side, N.y, N.z))
            v2 = Vector((V.x * side, V.y, V.z))
            out = []
            for p in vs:
                start = o2 + u2 * p.x + v2 * p.y + n2 * 1.5
                loc, normal = self.hit(start, -n2)
                if loc is None:
                    loc, normal = o2 + u2 * p.x + v2 * p.y, n2
                if normal.dot(n2) < 0:
                    normal = -normal
                out.append(loc + normal * lift)
            faces = [tuple(f) if (side > 0) == (U.cross(V).dot(N) > 0) else tuple(reversed(f)) for f in fs]
            fixed = []
            for f in faces:
                a, b, c = [out[i] for i in f[:3]]
                if (b - a).cross(c - a).dot(n2) < 0:
                    f = tuple(reversed(f))
                fixed.append(f)
            coords = [((p.x - min(xs)) / span[0], (p.y - min(ys)) / span[1]) for p in vs] if uv else None
            if coords and side < 0:
                coords = [(1 - a, b) for a, b in coords]
            self.add(out, fixed, mat, coords)

    def strip(self, line, O, U, V, N, width, lift, mat, mirror=True):
        pts = [Vector(p) for p in line]
        left, right = [], []
        for i, p in enumerate(pts):
            t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
            nrm = Vector((-t.y, t.x)) * width / 2
            left.append(p + nrm)
            right.append(p - nrm)
        outline = left + list(reversed(right))
        self.decal(outline, O, U, V, N, lift, mat, res=1, mirror=mirror)

    def offset(self, pts, k):
        c = sum((Vector(p) for p in pts), Vector((0, 0))) / len(pts)
        res = []
        n = len(pts)
        for i in range(n):
            a, b = Vector(pts[i - 1]), Vector(pts[(i + 1) % n])
            t = (b - a).normalized()
            nrm = Vector((t.y, -t.x))
            if nrm.dot(Vector(pts[i]) - c) < 0:
                nrm = -nrm
            res.append(tuple(Vector(pts[i]) + nrm * k))
        return res

    def roofside(self, d):
        zt, zs = self.top(d), min(self.belt(d), self.top(d) - .03)
        c = max(0, min(1, (zt - zs - .06) / .3))
        return zt - .07 * c - .022

    def glazing(self):
        s = self.s
        frames = []
        for d0, d1, t0, t1 in s['windows']:
            bot = lambda d: min(self.belt(d), self.top(d) - .03) + .035
            top = lambda d: self.roofside(d) - .045
            poly = [(d0, bot(d0))]
            for k in range(1, 12):
                d = d0 + (d1 - d0) * k / 12
                poly.append((d, bot(d)))
            poly.append((d1, bot(d1)))
            for k in range(13):
                d = t1 + (t0 - t1) * k / 12
                poly.append((d, top(d)))
            poly = chaikin(poly, 1 if self.lod else 2)
            frames.append(poly)
        for poly in frames:
            side = [(-p[0], p[1]) for p in poly]
            O = (0, self.L / 2, 0)
            if self.lod == 0:
                self.decal(self.offset(side, .028), O, (0, 1, 0), (0, 0, 1), (1, 0, 0), .004, 'trim')
            self.decal(side, O, (0, 1, 0), (0, 0, 1), (1, 0, 0), .007, 'glass')
        for a, b, margin in ((s['cowl'], s['roofFront'], .05), (s['roofEnd'], s['deck'], .05)):
            if b - a < .1:
                continue
            A = Vector((0, self.y(a + .03), self.top(a + .03)))
            B = Vector((0, self.y(b - .03), self.top(b - .03)))
            V = (B - A).normalized()
            Nn = Vector((1, 0, 0)).cross(V)
            if Nn.z < 0:
                Nn = -Nn
            length = (B - A).length
            def half(v):
                d = a + .03 + (b - a - .06) * v / length
                return self.wt(d) - margin - .02 + .03 * (1 - max(0, min(1, (self.top(d) - self.belt(d) - .06) / .3)))
            right = [(half(length * k / 10), length * k / 10) for k in range(11)]
            poly = right + [(-x, v) for x, v in reversed(right)]
            poly = chaikin(poly, 2 if self.lod == 0 else 1)
            if self.lod == 0:
                self.decal(self.offset(poly, .03), A, (1, 0, 0), V, Nn, .004, 'trim', mirror=False)
            self.decal(poly, A, (1, 0, 0), V, Nn, .007, 'glass', mirror=False)
        if s.get('rearGlass'):
            z0, z1, hw = s['rearGlass']
            poly = chaikin([(-hw, z0), (hw, z0), (hw, z1), (-hw, z1)], 3)
            O = (0, -self.L / 2, 0)
            self.decal(self.offset(poly, .03), O, (-1, 0, 0), (0, 0, 1), (0, -1, 0), .004, 'trim', mirror=False)
            self.decal(poly, O, (-1, 0, 0), (0, 0, 1), (0, -1, 0), .007, 'glass', mirror=False)

    def lights(self):
        s = self.s
        L = self.L
        n = 4 if self.lod == 0 else 1
        self.cur = 'kit'
        up = (0, 0, 1)
        hd = s['head']
        k = .45
        O = (hd['x'], L / 2, hd['z'])
        U, N = Vector((1, -k, 0)), Vector((k, 1, 0))
        if hd.get('round'):
            r = hd['r']
            ring = [(cos(a) * r, sin(a) * r * 1.08) for a in [2 * pi * i / 28 for i in range(28)]]
            self.decal(self.offset(ring, .014), O, U, up, N, .003, 'trim')
            self.decal(ring, O, U, up, N, .006, 'head')
            self.decal([(x * .45, y * .45) for x, y in ring], O, U, up, N, .008, 'lamp')
            self.decal([(x * .9, y * .18 - r * .55) for x, y in ring], O, U, up, N, .008, 'drl')
        else:
            w, h, sl = hd['w'], hd['h'], hd.get('slant', .03)
            poly = rounded([(-w / 2, -h / 2 + sl), (w / 2, -h / 2), (w / 2 + .03, h / 2), (-w / 2 + .01, h / 2)], [.015, .04, .03, .015], n)
            self.decal(self.offset(poly, .012), O, U, up, N, .003, 'trim')
            self.decal(poly, O, U, up, N, .006, 'head')
            if self.lod == 0:
                for cx in (-w * .2, w * .18):
                    self.decal([(cx + cos(a) * h * .3, sin(a) * h * .3 + .006) for a in [2 * pi * i / 18 for i in range(18)]], O, U, up, N, .008, 'lamp')
            drl = rounded([(-w / 2 + .025, -h / 2 + sl + .012), (w / 2 - .02, -h / 2 + .012), (w / 2 - .015, -h / 2 + .03), (-w / 2 + .025, -h / 2 + sl + .03)], .008, n)
            self.decal(drl, O, U, up, N, .008, 'drl')
        F = (0, L / 2, 0)
        X, Y = (1, 0, 0), (0, 1, 0)
        g = s['grille']
        poly = rounded([(-g['w'] / 2, g['z0']), (g['w'] / 2, g['z0']), (g['w'] / 2 + .03, g['z1']), (-g['w'] / 2 - .03, g['z1'])], .025, n)
        self.decal(poly, F, X, up, Y, .004, 'trim', mirror=False)
        if self.lod == 0:
            rows = max(1, int((g['z1'] - g['z0']) / .035))
            for j in range(1, rows + 1):
                z = g['z0'] + (g['z1'] - g['z0']) * j / (rows + 1)
                self.strip([(-g['w'] / 2 + .03, z), (g['w'] / 2 - .03, z)], F, X, up, Y, .006, .007, 'chrome' if j == rows else 'trim2', mirror=False)
            self.decal([(cos(a) * .05, sin(a) * .05) for a in [2 * pi * i / 24 for i in range(24)]], (0, L / 2, (g['z0'] + g['z1']) / 2), X, up, Y, .011, 'chrome', mirror=False)
        i = s['intake']
        poly = rounded([(-i['w'] / 2, i['z0']), (i['w'] / 2, i['z0']), (i['w'] / 2 + .06, i['z1']), (-i['w'] / 2 - .06, i['z1'])], [.04, .04, .06, .06], n)
        self.decal(poly, F, X, up, Y, .004, 'trim', mirror=False)
        if self.lod == 0:
            fx, fz = i['w'] / 2 + .08, i['z0'] + .07
            self.decal(rounded([(fx - .08, fz - .025), (fx + .05, fz - .025), (fx + .05, fz + .025), (fx - .08, fz + .025)], .02, 3), F, X, up, Y, .005, 'trim2')
            self.decal(rounded([(fx - .06, fz - .015), (fx + .03, fz - .015), (fx + .03, fz + .015), (fx - .06, fz + .015)], .012, 3), F, X, up, Y, .007, 'drl')
        plate = [(-.26, -.057), (.26, -.057), (.26, .057), (-.26, .057)]
        self.decal(self.offset(plate, .008), (0, L / 2, s['plateFront']), X, up, Y, .006, 'trim', res=.2, mirror=False)
        self.decal(plate, (0, L / 2, s['plateFront']), X, up, Y, .009, 'plate', res=.2, uv=True, mirror=False)
        self.cur = 'body'

    def sides(self):
        s = self.s
        fo, wb, R = s['fo'], s['wb'], s['R']
        O = (0, self.L / 2, 0)
        U, V, N = (0, 1, 0), (0, 0, 1), (1, 0, 0)
        flip = lambda pts: [(-d, z) for d, z in pts]
        zb = lambda d: self.bottom(d)
        zs = lambda d: min(self.belt(d), self.top(d) - .03)
        sill = [(fo + R + .1, zb(fo + R) + .09), (fo + wb - R - .1, zb(fo + wb - R) + .09)]
        clad = chaikin([(sill[0][0], zb(sill[0][0]) + .01), (sill[1][0], zb(sill[1][0]) + .01), (sill[1][0], sill[1][1]), (sill[0][0], sill[0][1])], 2)
        self.decal(flip(clad), O, U, V, N, .003, 'trim')
        if s.get('clad'):
            for d in self.axles:
                arc = [(d + cos(a) * (R + .1), R + .012 + sin(a) * (R + .1)) for a in [pi * i / 20 for i in range(21)]]
                arc2 = [(d + cos(a) * (R + .045), R + .012 + sin(a) * (R + .045)) for a in [pi * i / 20 for i in range(20, -1, -1)]]
                self.decal(flip(arc + arc2), O, U, V, N, .004, 'trim', res=.05)
        if self.lod:
            return
        cuts = s['doors']
        for d in cuts:
            line = [(d - .02, zs(d) - .03), (d, (zs(d) + zb(d)) / 2), (d + .01, zb(d) + .1)]
            self.strip(flip(catmull(line, 4)), O, U, V, N, .005, .002, 'gap')
        top = s['windows'][0][2]
        self.strip(flip([(cuts[0], zs(cuts[0]) - .03), (cuts[-1], zs(cuts[-1]) - .03)]), O, U, V, N, .004, .0015, 'gap')
        for d in cuts[:-1]:
            dh = d + .32
            z = zs(dh) - .09
            handle = chaikin([(dh - .07, z - .012), (dh + .07, z - .012), (dh + .07, z + .012), (dh - .07, z + .012)], 2)
            self.decal(flip(handle), O, U, V, N, .012, 'chrome' if s.get('chrome') else 'paint')
            self.decal(flip(self.offset(handle, .006)), O, U, V, N, .003, 'gap')
        rep = chaikin([(fo + R + .2, zs(fo + R) - .12), (fo + R + .27, zs(fo + R) - .12), (fo + R + .27, zs(fo + R) - .1), (fo + R + .2, zs(fo + R) - .1)], 2)
        self.decal(flip(rep), O, U, V, N, .006, 'amber')
        hood = s['cowl'] - .05
        line = [(self.wt(d) - .03, d) for d in [.18 + (hood - .18) * k / 12 for k in range(13)]]
        self.strip([(x, -d) for x, d in line], (0, self.L / 2, 3), (1, 0, 0), (0, 1, 0), (0, 0, 1), .005, .0015, 'gap')

    def box(self, c, size, mat, rot=0, bevel=.01):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
        if bevel and self.lod == 0:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, affect='EDGES', profile=.5)
        for v in bm.verts:
            x, y = v.co.x, v.co.y
            v.co = Vector((x * cos(rot) - y * sin(rot), x * sin(rot) + y * cos(rot), v.co.z)) + Vector(c)
        verts = [v.co.copy() for v in bm.verts]
        faces = [tuple(v.index for v in f.verts) for f in bm.faces]
        bm.free()
        self.add(verts, faces, mat)

    def extras(self):
        s = self.s
        d = s['windows'][0][0] - .06
        zs = min(self.belt(d), self.top(d) - .03)
        for side in (-1, 1):
            x = side * (self.w(d) - .02)
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=20 if self.lod == 0 else 8, v_segments=12 if self.lod == 0 else 5, radius=1)
            for v in bm.verts:
                p = v.co
                if p.y < 0:
                    p.y *= .25
                v.co = Vector((side * (.115 + p.x * .115), self.y(d) + p.y * .06, zs + .085 + p.z * .06))
            verts = [v.co.copy() for v in bm.verts]
            faces = [tuple(v.index for v in f.verts) for f in bm.faces]
            bm.free()
            verts = [Vector((v.x + x, v.y, v.z)) for v in verts]
            self.add(verts, faces, 'paint' if not s.get('blackMirrors') else 'trim')
            self.box((x + side * .05, self.y(d) - .005, zs + .02), (.1, .04, .05), 'trim')
            self.box((x + side * .118, self.y(d) - .062, zs + .085), (.2, .004, .1), 'chrome', bevel=.002)
        if self.lod:
            return
        base = self.s['cowl'] + .04
        for side in (-1, 1):
            self.box((side * .3 - .1, self.y(base), self.top(base) + .025), (.62, .02, .015), 'trim', rot=side * .06, bevel=.004)
        zt = self.top(self.L / 2)
        cab = [(self.s['windows'][0][0] + .45, .42), (self.s['windows'][-1][1] - .25, .42)]
        for k, (dd, h) in enumerate(cab):
            for side in ((-1, 1) if k == 0 else (0,)):
                width = .5 if k == 0 else 1.3
                z0 = self.bottom(dd) + .15
                self.box((side * .37, self.y(dd), z0 + .18), (width, .5, .12), 'cabin')
                back = self.y(dd + .25)
                seat = min(self.roofside(dd + .25) - .1, z0 + .78)
                self.box((side * .37, back, (z0 + .24 + seat) / 2), (width, .12, seat - z0 - .24), 'cabin', rot=0)
                if k == 0:
                    self.box((side * .37, back - .03, seat + .06), (.26, .1, .17), 'cabin')
        dash = self.s['cowl'] + .18
        self.box((0, self.y(dash), self.belt(dash) - .05), (1.5, .3, .2), 'cabin')
        ex = s.get('exhaust', [.45])
        for xx in ex:
            for side in ((-1, 1) if s.get('twin') else (1,)):
                bm = bmesh.new()
                bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=.035, radius2=.035, depth=.12)
                for v in bm.verts:
                    v.co = Vector((side * xx + v.co.x, -self.L / 2 + .03 + v.co.z, self.bottom(self.L) + .06 + v.co.y))
                verts = [v.co.copy() for v in bm.verts]
                faces = [tuple(v.index for v in f.verts) for f in bm.faces]
                bm.free()
                self.add(verts, faces, 'chrome')

    def wheel(self):
        s = self.s
        R, tw = s['R'], s['tw']
        rr = R - s.get('wall', .11)
        seg = 40 if self.lod == 0 else 10
        h = tw / 2
        prof = [(-h + .01, rr + .004), (-h - .004, rr + .03), (-h - .008, rr + .07), (-h, R - .03), (-h + .02, R - .004), (-h + .05, R)]
        if self.lod:
            prof = [(-h, rr + .01), (-h - .006, rr + .06), (-h + .01, R - .01), (h - .01, R - .01), (h + .006, rr + .06), (h, rr + .01)]
        if self.lod == 0:
            for gx in (-.05, -.0, .05):
                prof += [(gx - .008, R), (gx - .006, R - .008), (gx + .006, R - .008), (gx + .008, R)]
            prof += [(h - .05, R), (h - .02, R - .004), (h, R - .03), (h + .008, rr + .07), (h + .004, rr + .03), (h - .01, rr + .004)]
        self.lathe(prof, seg, 'rubber', closed=False)
        lip = [(h - .012, rr - .01), (h + .003, rr + .002), (h - .002, rr + .012), (-h + .02, rr - .004), (-h + .02, rr - .03)]
        self.lathe(lip, seg, 'alloy', closed=False)
        if self.lod == 0:
            self.lathe([(h - .03, rr - .012), (h - .055, .07), (h - .06, .045), (h - .045, .04), (h - .04, 0)], seg, 'trim', closed=False)
            self.lathe([(-.01, .17), (-.012, .05), (-.03, .05), (-.028, .17)], 32, 'disc', closed=True)
            self.box((-.03, -.05, .14), (.05, .11, .07), 'caliper')
            spokes = s.get('spokes', 10)
            for k in range(spokes):
                self.spoke(2 * pi * k / spokes, rr, h)
            self.lathe([(h - .03, 0), (h - .03, .045), (h - .045, .055), (h - .05, .058)], 24, 'alloy', closed=False)
            for k in range(5):
                a = 2 * pi * k / 5 + .3
                self.box((h - .04, cos(a) * .042, sin(a) * .042), (.012, .014, .014), 'chrome', bevel=0)
        else:
            self.lathe([(h - .02, rr - .01), (h - .04, .05), (h - .04, 0)], seg, 'alloy', closed=False)

    def spoke(self, a, rr, h):
        verts, faces = [], []
        n = 6
        for i in range(n + 1):
            t = i / n
            r = .05 + t * (rr - .055)
            width = .02 - .006 * t + .01 * t * t
            x = h - .045 + .03 * t - .012 * sin(pi * t)
            for sgn in (-1, 1):
                for dx in (0, -.03):
                    ang = a + sgn * width / r
                    verts.append(Vector((x + dx, cos(ang) * r, sin(ang) * r)))
        for i in range(n):
            o = i * 4
            q = [(0, 2, 6, 4), (2, 3, 7, 6), (1, 0, 4, 5)]
            for f in q:
                faces.append(tuple(o + k for k in f))
        self.add(verts, faces, 'alloy')

    def lathe(self, prof, seg, mat, closed):
        verts, faces = [], []
        for i in range(seg):
            a = 2 * pi * i / seg
            for x, r in prof:
                verts.append(Vector((x, cos(a) * r, sin(a) * r)))
        m = len(prof)
        for i in range(seg):
            for j in range(m - (0 if closed else 1)):
                a, b = i * m + j, i * m + (j + 1) % m
                c, d = ((i + 1) % seg) * m + (j + 1) % m, ((i + 1) % seg) * m + j
                faces.append((a, d, c, b))
        self.add(verts, faces, mat)


def materials():
    mats = {}
    for name, (col, metal, rough) in shades.items():
        m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
        m.use_nodes = True
        p = m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value = (*col, 1)
        p.inputs['Metallic'].default_value = metal
        p.inputs['Roughness'].default_value = rough
        mats[name] = m
    return mats


def build(name, part, mats):
    order = [k for k in shades if k in part['mats']]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(part['verts'], [], part['faces'])
    for k in order:
        mesh.materials.append(mats[k])
    uv = mesh.uv_layers.new(name='UVMap')
    for p in mesh.polygons:
        p.material_index = order.index(part['mats'][p.index])
        for li in p.loop_indices:
            uv.data[li].uv = part['uvs'][mesh.loops[li].vertex_index]
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004)
    bm.normal_update()
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if len(e.link_faces) == 2 and e.calc_face_angle(0) > .8:
            e.smooth = False
    bm.to_mesh(mesh)
    bm.free()
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    return o


def export(spec):
    for lod in (0, 1):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        mats = materials()
        car = Car(spec, lod)
        car.body()
        car.glazing()
        car.lights()
        car.sides()
        car.extras()
        car.skins()
        for key, part in car.parts.items():
            build(key, part, mats)
        w = Car(spec, lod)
        w.wheel()
        wheel = build('wheel', w.parts['body'], mats)
        wheel.data.name = 'wheel'
        shapes[spec['name']] = dict(W=round(2 * max(car.w(d / 50 * car.L) for d in range(51)), 3), H=round(max(car.top(d / 50 * car.L) for d in range(51)), 3), L=car.L)
        for i, d in enumerate(car.axles):
            for side in (-1, 1):
                o = wheel if (i, side) == (0, 1) else bpy.data.objects.new('wheel', wheel.data)
                if o is not wheel:
                    bpy.context.collection.objects.link(o)
                o.name = 'wheel' + ('F' if i == 0 else 'R') + ('R' if side > 0 else 'L')
                o.location = (side * (car.w(d) - spec['tw'] / 2 - .02), car.y(d), spec['R'])
                o.scale = (side, 1, 1)
        for o in bpy.data.objects:
            o.select_set(True)
        path = os.path.join(out, spec['name'] + ('' if lod == 0 else '-far') + '.glb')
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True,
                                  export_texcoords=True, export_normals=True, export_materials='EXPORT', export_yup=True)
        pack = os.environ.get('GLTFPACK')
        if pack:
            subprocess.run(pack.split() + ['-i', path, '-o', path, '-cc', '-kn', '-km', '-kv', '-vtf'], check=True)
        tris = sum(len(p.vertices) - 2 for o in bpy.data.objects if o.type == 'MESH' for p in o.data.polygons)
        print('built', spec['name'], lod, tris, os.path.getsize(path))


from carspecs import specs
only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
path = os.path.join(out, 'shapes.json')
shapes = json.load(open(path)) if os.path.exists(path) else {}
for spec in specs:
    if not only or spec['name'] in only:
        export(spec)
with open(path, 'w') as f:
    json.dump(shapes, f)
