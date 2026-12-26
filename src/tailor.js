import * as T from 'three'
import { surface } from './render.js'
import { mix } from './figure.js'
const { sin, cos, PI, max, min } = Math
const V = T.Vector3
const around = 20
// 肩缝到腕口共用一张网。袖山、肘褶、翻边在同一截面序列中。
const rings = [
  [-0.05, 0.047],
  [-0.022, 0.072],
  [0.018, 0.084],
  [0.066, 0.085],
  [0.122, 0.083],
  [0.168, 0.079],
  [0.221, 0.076],
  [0.253, 0.075],
  [0.274, 0.072],
  [0.288, 0.076],
  [0.309, 0.072],
  [0.326, 0.066],
  [0.341, 0.073],
  [0.359, 0.07],
  [0.395, 0.075],
  [0.452, 0.071],
  [0.49, 0.064],
  [0.531, 0.061],
  [0.546, 0.063],
  [0.556, 0.052],
  [0.562, 0.052],
  [0.564, 0.055],
  [0.581, 0.055],
  [0.587, 0.054],
  [0.59, 0.049],
  [0.585, 0.042],
  [0.543, 0.044],
  [0.514, 0.036],
]
let cloth
export function sleeve(group, c, trim, belt, cook, woman) {
  const colors = [],
    uv = [],
    idx = []
  for (let j = 0; j < rings.length; j++) {
    for (let i = 0; i < around; i++) {
      const k = j * around + i,
        next = j * around + ((i + 1) % around)
      const color =
        j > 24
          ? mix(belt, 0x141019, 0.6)
          : j === 21 || j === 24
            ? trim
            : j === 20 || j > 21
              ? belt
              : j === 19
                ? mix(c, belt, 0.24)
                : c
      const shade = 1 + 0.038 * cos((6 * i * 2 * PI) / around + j * 0.7)
      colors.push(
        ((color >> 16) / 255) * shade,
        (((color >> 8) & 255) / 255) * shade,
        ((color & 255) / 255) * shade,
        12,
      )
      uv.push(i / around, j / 27)
      if (j) idx.push(k - around, next - around, k, k, next - around, next)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.BufferAttribute(new Float32Array(uv.length * 1.5), 3).setUsage(
      T.DynamicDrawUsage,
    ),
  )
  geo.setAttribute(
    'normal',
    new T.BufferAttribute(new Float32Array(uv.length * 1.5), 3).setUsage(
      T.DynamicDrawUsage,
    ),
  )
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('tint', new T.Float32BufferAttribute(colors, 4))
  geo.setIndex(idx)
  geo.boundingSphere = new T.Sphere(new V(0, 1.16, 0.15), 0.95)
  const m = new T.Mesh(geo, (cloth ??= surface()))
  m.userData.width = cook ? 0.91 : woman ? 0.96 : 1
  group.add(m)
}
const a = new V(),
  b = new V(),
  tangent = new V(),
  center = new V(),
  side = new V(),
  u = new V(),
  v = new V(),
  offset = new V()
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const angles = Array.from({ length: around }, (_, i) => [
  cos((i * PI * 2) / around),
  sin((i * PI * 2) / around),
  (i * PI * 2) / around,
])
const wrinkles = rings.map(([d], j) =>
  angles.map(([x, y, angle]) => {
    const span = smooth((d - 0.02) / 0.21) * (1 - smooth((d - 0.46) / 0.12))
    const h = d - 0.31
    return j > 19
      ? 0
      : 0.0027 * sin(angle * 5 + d * 15) +
          span * 0.0029 * sin(7 * angle - 7 * d) +
          0.004 * Math.exp((-h * h) / 0.009) * sin(h * 121 + 2 * x + 2 * y)
  }),
)
// 远距沿原来的袖面隔圈取样，保留袖山、弯肘与滚边位置。
const coarse = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 27]
const lowIndex = []
for (let row = 1; row < coarse.length; row++) {
  for (let i = 0; i < around; i += 2) {
    const j = (i + 2) % around,
      a = coarse[row - 1] * around,
      b = coarse[row] * around
    lowIndex.push(a + i, a + j, b + i, b + i, a + j, b + j)
  }
}
const coarseIndex = new T.Uint16BufferAttribute(lowIndex, 1)
export function bendSleeve(node, shoulder, elbow, wrist, s, range) {
  const mesh = node.children[0]
  if (!mesh.userData.dynamic) {
    mesh.geometry = mesh.geometry.clone()
    mesh.userData.dynamic = true
  }
  const lowDetail = range > (mesh.coarse ? 8 : 9)
  mesh.fullIndex ??= mesh.geometry.index
  mesh.coarse = lowDetail
  mesh.geometry.setIndex(lowDetail ? coarseIndex : mesh.fullIndex)
  const { position, normal } = mesh.geometry.attributes
  a.subVectors(elbow, shoulder)
  b.subVectors(wrist, elbow)
  const la = a.length(),
    lb = b.length()
  a.normalize()
  b.normalize()
  side.crossVectors(a, b)
  if (side.lengthSq() < 0.0001) side.set(1, 0, 0)
  side.normalize()
  const bend = Math.acos(max(-1, min(1, a.dot(b))))
  for (let j = 0; j < rings.length; j++) {
    if (lowDetail && !coarse.includes(j)) continue
    const [d, r] = rings[j]
    const f = smooth((d - 0.154) / 0.31)
    tangent.copy(a).applyAxisAngle(side, bend * f)
    u.crossVectors(tangent, side).normalize()
    v.crossVectors(tangent, u).normalize()
    // 用平滑骨权重混合上臂和前臂的切线，弯折处保留外肘体积，压掉内肘多余布量。
    const h = d - 0.31
    const blend = 0.5 * (h + Math.sqrt(h * h + 0.0081))
    center
      .copy(elbow)
      .addScaledVector(a, ((h - blend) * la) / 0.31)
      .addScaledVector(b, (blend * lb) / 0.28)
    if (d > 0.51)
      center.lerp(wrist, 0.29 * smooth((d - 0.51) / 0.09) * (j < 25 ? 1 : 0))
    const elbowFold = Math.exp((-h * h) / 0.009)
    const span = smooth((d - 0.02) / 0.21) * (1 - smooth((d - 0.46) / 0.12))
    const low = smooth((d - 0.09) / 0.31) * (1 - smooth((d - 0.49) / 0.085))
    const top = 1 - smooth((d + 0.06) / 0.15)
    center.x -= s * 0.027 * top
    const width =
      mesh.userData.width *
      (1 - 0.19 * smooth((d - 0.47) / 0.1)) *
      (1 - 0.096 * elbowFold)
    for (let i = 0; i < around; i += lowDetail ? 2 : 1) {
      const [x, y] = angles[i]
      const fold = wrinkles[j][i]
      const radius = r * width + fold
      const pinch = 1 - max(0, -x) * elbowFold * min(0.7, bend * bend * 0.108)
      offset
        .copy(u)
        .multiplyScalar(x * radius * pinch)
        .addScaledVector(v, y * radius)
      const gravity =
        (0.008 * span + 0.012 * low) *
        (1 - absY(tangent)) *
        (0.93 - (0.54 * offset.y) / 0.077)
      const k = j * around + i
      position.setXYZ(
        k,
        center.x + offset.x,
        center.y + offset.y - gravity,
        center.z + offset.z,
      )
      normal.setXYZ(k, offset.x, offset.y, offset.z)
    }
  }
  position.needsUpdate = true
  // 由变形后的相邻截面求法线，保留布褶阴影。
  if (range < 3.8) mesh.geometry.computeVertexNormals()
  else normal.needsUpdate = true
}
const absY = (t) => Math.abs(t.y)
