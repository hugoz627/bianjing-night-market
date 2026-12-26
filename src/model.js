import * as T from 'three'
import { block } from './walk.js'
export const scene = new T.Scene()
export const pi = Math.PI
let seed = 52161
export function rand(a = 0, b = 1) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export function pick(a) {
  return a[Math.floor(rand() * a.length)]
}
export function canvas(w, h = w) {
  let c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
export function texture(ctx) {
  const map = new T.CanvasTexture(ctx.canvas)
  map.anisotropy = 4
  return map
}
export const shadows = canvas(2048, 4096)
shadows.fillStyle = 'white'
shadows.fillRect(0, 0, 2048, 4096)
export const lights = [],
  glows = [],
  steam = [],
  targets = [],
  groups = []
export const time = { value: 0 }
const batches = new Map(),
  geoCache = new Map(),
  materialMap = new Map()
let pose = [0, 0, 0, 0],
  active = null,
  detail = 0
export function at(x, y, z, angle, fn) {
  const old = pose
  pose = [...loc(x, y, z), pose[3] + angle]
  fn()
  pose = old
}
export function loc(x, y, z) {
  const [u, v, w, r] = pose
  return [
    u + Math.cos(r) * x + Math.sin(r) * z,
    v + y,
    w + Math.cos(r) * z - Math.sin(r) * x,
  ]
}
export function obstacle(x, z, w, d) {
  const [a, , b] = loc(x, 0, z)
  block(a, b, w, d, pose[3])
}
export function mark(x, z, title, detail, source) {
  const [a, , b] = loc(x, 0, z)
  targets.push({ x: a, z: b, title, detail, source })
}
export function light(x, y, z, power = 1, size = 0.55, color = 0xff9244) {
  const pos = loc(x, y, z)
  if (power) lights.push([...pos, power])
  if (size) glows.push([...pos, size, color])
}
export function vapor(x, y, z, size = 1) {
  steam.push([...loc(x, y, z), size])
}
export function shadow(x, z, w, d, alpha = 0.76) {
  const [a, , b] = loc(x, 0, z),
    ctx = shadows
  ctx.save()
  ctx.translate(((a + 48) * 2048) / 96, ((b + 36) * 4096) / 192)
  ctx.rotate(-pose[3])
  ctx.scale((w * 2048) / 96, (d * 4096) / 192)
  let g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, 'rgba(0,0,0,' + alpha + ')')
  g.addColorStop(0.45, 'rgba(0,0,0,' + alpha * 0.64 + ')')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}
// 以街区网格合并静态顶点。人物肢体各成可动网格。
export function moving(parent, x, y, z, fn) {
  const old = active,
    origin = pose
  active = new T.Group()
  parent.add(active)
  active.position.set(x, y, z)
  pose = [0, 0, 0, 0]
  fn(active)
  const group = active
  active = old
  pose = origin
  return group
}
export function fine(fn) {
  detail++
  fn()
  detail--
}
function batch(x, z, map) {
  const key = [
    active?.id || 0,
    active ? 0 : Math.floor(x / 10),
    active ? 0 : Math.floor(z / 10),
    map?.id || 0,
    detail,
  ].join('/')
  let b = batches.get(key)
  if (!b) {
    b = { p: [], n: [], c: [], uv: [], idx: [], map, detail, active, x, z }
    batches.set(key, b)
  }
  return b
}
export function finish(makeMaterial) {
  for (const b of batches.values()) {
    const g = new T.BufferGeometry()
    for (const [name, data, count] of [
      ['position', b.p, 3],
      ['normal', b.n, 3],
      ['tint', b.c, 4],
      ['uv', b.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, count))
    g.setIndex(b.idx)
    g.computeBoundingSphere()
    if (!materialMap.has(b.map)) materialMap.set(b.map, makeMaterial(b.map))
    const mesh = new T.Mesh(g, materialMap.get(b.map))
    ;(b.active || scene).add(mesh)
    if (!b.active) groups.push([mesh, b.detail])
    b.p = b.n = b.c = b.uv = b.idx = null
  }
  batches.clear()
}
// 材质编号与 render.js 的着色器一致。0 木、1 石、2 普通、3 火、4 布、5 叶，
// 6 灯、7 瓦、8 路面、9 透光窗纸及匾额、10 案上器物接触阴影，
// 11 肤色、12 织物、13 釉与金属、14 透光纱绢。
export function quad(
  a,
  b,
  c,
  d,
  color,
  effect = 0,
  map = null,
  uv = [0, 1, 1, 1, 1, 0, 0, 0],
) {
  let vs = [a, b, c, d].map((v) => loc(...v))
  const norm = new T.Triangle(
    ...vs.slice(0, 3).map((v) => new T.Vector3(...v)),
  ).getNormal(new T.Vector3())
  const dst = batch(vs[0][0], vs[0][2], map),
    i = dst.p.length / 3
  for (const v of vs) {
    dst.p.push(...v)
    dst.n.push(norm.x, norm.y, norm.z)
    dst.c.push(
      (color >> 16) / 255,
      ((color >> 8) & 255) / 255,
      (color & 255) / 255,
      effect,
    )
  }
  dst.uv.push(...uv)
  dst.idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
}
function cached(key, fn) {
  if (!geoCache.has(key)) geoCache.set(key, fn())
  return geoCache.get(key)
}
const quat = new T.Quaternion(),
  dir = new T.Vector3(),
  up = new T.Vector3(0, 1, 0),
  tmp = new T.Vector3(),
  matrix = new T.Matrix4(),
  normal = new T.Matrix3()
function put(geo, x, y, z, sx, sy, sz, color, effect, rotation) {
  const [u, v, w] = loc(x, y, z)
  let dst = batch(u, w),
    start = dst.p.length / 3
  quat.setFromAxisAngle(up, pose[3])
  if (rotation)
    quat.multiply(
      rotation.isQuaternion
        ? rotation
        : new T.Quaternion().setFromEuler(new T.Euler(...rotation, 'YXZ')),
    )
  matrix.compose(tmp.set(u, v, w), quat, dir.set(sx, sy, sz))
  normal.getNormalMatrix(matrix)
  const { position: p, normal: n, uv } = geo.attributes
  const red = (color >> 16) / 255,
    green = ((color >> 8) & 255) / 255,
    blue = (color & 255) / 255
  for (let i = 0; i < p.count; i++) {
    tmp.fromBufferAttribute(p, i).applyMatrix4(matrix)
    dst.p.push(tmp.x, tmp.y, tmp.z)
    tmp.fromBufferAttribute(n, i).applyMatrix3(normal).normalize()
    dst.n.push(tmp.x, tmp.y, tmp.z)
    dst.c.push(red, green, blue, effect)
    dst.uv.push(uv.getX(i), uv.getY(i))
  }
  for (let i = 0; i < geo.index.count; i++)
    dst.idx.push(geo.index.getX(i) + start)
}
const cube = new T.BoxGeometry()
export function box(x, y, z, w, h, d, color, effect = 0, rot) {
  put(cube, x, y, z, w, h, d, color, effect, rot)
}
export function ball(x, y, z, w, h, d, color, effect = 2, rot, s = 10) {
  put(
    cached('s' + s, () => new T.SphereGeometry(1, s, Math.ceil(s * 0.7))),
    x,
    y,
    z,
    w,
    h,
    d,
    color,
    effect,
    rot,
  )
}
export function cyl(x, y, z, r, h, color, top = r, effect = 0, s = 12, rot) {
  const f = Math.round((top / r) * 100) / 100
  put(
    cached('c' + s + '/' + f, () => new T.CylinderGeometry(f, 1, 1, s)),
    x,
    y,
    z,
    r,
    h,
    r,
    color,
    effect,
    rot,
  )
}
export function beam(a, b, w, h, color, effect = 0, round = false) {
  const axis = new T.Vector3().subVectors(
    new T.Vector3(...b),
    new T.Vector3(...a),
  )
  const len = axis.length(),
    q = new T.Quaternion().setFromUnitVectors(up, axis.normalize())
  const center = a.map((v, i) => (v + b[i]) / 2)
  if (round) cyl(...center, w, len, color, h, effect, 8, q)
  else put(cube, ...center, w, len, h, color, effect, q)
}
export function lathe(
  x,
  y,
  z,
  points,
  color,
  effect = 2,
  s = 16,
  depth = 1,
  rot,
) {
  const id = 'l' + s + '/' + points.flat().join(',')
  put(
    cached(
      id,
      () =>
        new T.LatheGeometry(
          points.map((v) => new T.Vector2(...v)),
          s,
        ),
    ),
    x,
    y,
    z,
    1,
    1,
    depth,
    color,
    effect,
    rot,
  )
}
export function ring(x, y, z, r, t, color, effect = 2, depth = 1) {
  put(
    cached('r', () => new T.TorusGeometry(1, 0.05, 4, 18)),
    x,
    y,
    z,
    r,
    r * depth,
    t * 20,
    color,
    effect,
    [pi / 2, 0, 0],
  )
}

// 共用顶点与连续法线的参数曲面。取样可同时返回逐顶点的颜色。
export function patch(n, m, sample, color, effect = 2, map = null) {
  const dst = batch(pose[0], pose[2], map),
    base = dst.p.length / 3
  const points = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        v = j / m,
        [x, y, z, c = color] = sample(u, v, i, j),
        p = loc(x, y, z)
      points.push(new T.Vector3(...p))
      dst.p.push(...p)
      dst.c.push(
        (c >> 16) / 255,
        ((c >> 8) & 255) / 255,
        (c & 255) / 255,
        effect,
      )
      dst.uv.push(u, v)
      const k = base + j * (n + 1) + i
      if (i < n && j < m)
        dst.idx.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
    }
  const a = new T.Vector3(),
    b = new T.Vector3()
  for (let i = 0; i < points.length; i++) {
    const x = i % (n + 1)
    a.subVectors(points[i + (x < n ? 1 : 0)], points[i - (x ? 1 : 0)])
    b.subVectors(
      points[i + n + 1 < points.length ? i + n + 1 : i],
      points[i > n ? i - n - 1 : i],
    )
    a.cross(b).normalize()
    dst.n.push(a.x, a.y, a.z)
  }
}
