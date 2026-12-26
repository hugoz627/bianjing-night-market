// 坐标从桥心起，东为 x 正方向，南为 z 正方向，朝南时东在左。
export const scale = {
  eye: 1.6,
  speed: 1.45,
  radius: 0.26,
  bank: 12,
  bridge: 9,
  water: -3.55,
  wall: 21.2,
  relief: 3.3,
  height: 5.3,
  end: 132,
}
export const views = [
  ['州桥东栏', 8.17, 2.13, -0.212, -0.082],
  ['北岸石壁', 8.41, -4.85, 2.27, -0.355],
  ['南岸回望', 16.1, 12.71, -2.39, -0.102],
  ['桥南当街', 0, 16.49, 0.0, -0.06],
  ['水饭摊前', 1.78, 19.74, 1.43, -0.19],
  ['张家酒店', 1.9, 27, 1.04, 0.03],
  ['王楼门外', 1, 45, 0.99, -0.06],
  ['夏夜冰食', 0, 86, 0, -0.08],
  ['桥心南行', 0, 0, 0, 0],
  ['东向支巷', 12, 43, Math.PI / 2, 0],
  ['冰雪冷元子', 2.04, 82.1, 1.57, -0.19],
  ['酒店门前', 5.97, 29, Math.PI / 2, -0.07],
  ['案前接碗', 2.91, 19.55, 1.26, -0.184],
  ['看灶火', 2.94, 19.21, 1.116, -0.55],
  ['笼屉出蒸', 3.36, 48.69, 1.43, -0.49],
  ['车家门扇', 6.71, 21.79, 2.123, -0.12],
  ['掌勺人', 2.954, 19.952, 1.533, -0.094],
  ['看挑担', 16.75, 42.77, 1.51, -0.079],
  ['肉饼案前', -3.697, 31.148, -1.68, -0.279],
  ['照看客人', 6.184, 37.717, 1.925, -0.133],
  ['摊旁让位', 1.992, 18.641, 0.791, -0.168],
]
export const blocks = []
export function block(x, z, w, d, r = 0) {
  if (Math.abs(Math.sin(r)) > 0.7) [w, d] = [d, w]
  blocks.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2])
}
// 桥栏与岸栏向内保留净距，街巷尽头以游览边界收束。
export function free(x, z, extra = []) {
  const r = scale.radius
  if (fair) {
    if (Math.abs(x) > 29 || z < -16 || z > 88) return false
  } else {
    if (Math.abs(x) > 34 || z < -16.2 || z > scale.end) return false
    if (
      Math.abs(x) > 15.69 &&
      z > 16.92 &&
      !(z > 41.32 && z < 44.68) &&
      !(z > 93.32 && z < 96.68)
    )
      return false
    if (Math.abs(z) < scale.bank + 0.48 && Math.abs(x) > scale.bridge - 0.58)
      return false
  }
  for (const [l, t, b, u] of blocks) {
    const dx = Math.max(0, l - x, x - b),
      dz = Math.max(0, t - z, z - u)
    if (dx * dx + dz * dz < r * r) return false
  }
  for (const [cx, cz] of extra)
    if ((cx - x) ** 2 + (cz - z) ** 2 < 0.44 ** 2) return false
  return true
}
export function visit(index) {
  const [, x, z, yaw, pitch] = views[index]
  return { x, z, yaw, pitch, travel: 0 }
}
export function walk(p, forward, right, dt, extra = []) {
  const len = Math.max(1, Math.hypot(forward, right)),
    dist = (scale.speed * dt) / len
  const dx = (Math.sin(p.yaw) * forward - Math.cos(p.yaw) * right) * dist
  const dz = (Math.cos(p.yaw) * forward + Math.sin(p.yaw) * right) * dist
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09))
  const x = p.x,
    z = p.z
  for (let i = 0; i < steps; i++) {
    if (free(p.x + dx / steps, p.z, extra)) p.x += dx / steps
    if (free(p.x, p.z + dz / steps, extra)) p.z += dz / steps
  }
  p.travel += Math.hypot(p.x - x, p.z - z)
}
export function nearest(p, targets) {
  let best = 3.2,
    hit
  for (const target of targets) {
    const dx = target.x - p.x,
      dz = target.z - p.z,
      d = Math.hypot(dx, dz)
    if (d < best && dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw) > d * 0.55) {
      best = d
      hit = target
    }
  }
  return hit
}

export const fairViews = [
  ['寺前灯市', 0, 81, Math.PI, 0.172],
  ['打旋罗', -3.14, 73.026, -2.313, 0.009],
  ['山门斗拱', 1.19, 68, 2.92, 0.72],
  ['穿过山门', 0, 65, Math.PI, 0.064],
  ['乐棚全景', 0, 49.42, Math.PI, 0.178],
  ['近看百戏', 1.41, 44.2, -2.615, 0.248],
  ['东廊诗灯', 11.93, 48.43, 1.701, 0.072],
  ['西廊诗灯', -11.93, 48.43, -1.701, 0.072],
  ['大殿石阶', 0, 36.5, Math.PI, 0.22],
  ['登阶回望', 1, 30.19, 0, -0.042],
  ['东塔院', 15.658, 32.89, 2.722, 0.541],
  ['西塔院', -15.658, 32.89, -2.722, 0.541],
  ['阁前水灯', 0, 5.37, Math.PI, -0.196],
  ['资圣阁', -5.8, 7, 2.75, 0.36],
  ['绢灯近赏', 4.05, 78.911, 2.112, 0.201],
  ['灯廊纵览', 12.625, 56.591, 2.856, 0.031],
  ['乐棚侧望', 5.518, 44.176, -1.968, 0.137],
  ['池边回首', -6.143, 5.718, 2.613, 0.082],
  ['山门内望', 0, 57.13, 0, 0.192],
]
let fair = false
export function useFair() {
  fair = true
  views.splice(0, views.length, ...fairViews)
}
export function elevation(x, z) {
  if (!fair || Math.abs(x) > 11 || z < 10 || z > 36) return 0
  return Math.min(1.6, (36 - z) * 0.4, (z - 10) * 0.4)
}
