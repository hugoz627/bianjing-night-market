import * as T from 'three'
import {
  box,
  ball,
  cyl,
  beam,
  ring,
  lathe,
  at,
  pi,
  rand,
  pick,
  fine,
  moving,
  loc,
  scene,
  finish,
  canvas,
  texture,
} from './model.js'
import { dark, timber } from './buildings.js'
import { portrait, clothes, drape, hand, shoe, sleeve, mix } from './figure.js'
import { surface } from './render.js'
import { free } from './walk.js'
export const actors = []
const hair = 0x221c22
const fabrics = [
  0x536981, 0x435661, 0x6a8182, 0xc3b396, 0x677253, 0x7c5043, 0x96725a,
  0xc5aa87, 0x465267, 0x648788, 0xb77650, 0x81747c,
]
export function basket(x, y, z, r = 0.23, h = 0.32) {
  cyl(x, y + h / 2, z, r * 0.72, h, 0xb98043, r, 0, 12)
  for (let i = 0; i < 5; i++)
    ring(x, y + h * (i / 4), z, r * (0.74 + i * 0.067), 0.012, 0x82552d)
  cyl(x, y + h + 0.002, z, r * 0.86, 0.009, 0x493325)
  fine(() => {
    for (let i = 0; i < 11; i++) {
      const a = (i * pi * 2) / 11
      beam(
        [x + Math.cos(a) * r * 0.73, y, z + Math.sin(a) * r * 0.73],
        [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r],
        0.016,
        0.019,
        0xe4ad6b,
      )
    }
  })
}
let shadeMaterial
function contact(group) {
  if (!shadeMaterial) {
    const ctx = canvas(64),
      g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(0,0,0,.86)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    shadeMaterial = new T.MeshBasicMaterial({
      map: texture(ctx),
      transparent: true,
      depthWrite: false,
    })
  }
  const mesh = new T.Mesh(new T.PlaneGeometry(1.02, 0.77), shadeMaterial)
  mesh.rotation.x = -pi / 2
  mesh.position.y = 0.009
  group.add(mesh)
}
const { sin, cos, atan2, sqrt, hypot } = Math
const frames = new Map(),
  down = new T.Vector3(0, 1, 0)
const festive = [
  0x88414d, 0x207573, 0x476787, 0xca7044, 0x688373, 0xbe8355, 0x61517e,
  0xb54936,
]
function outfit(id, festival, cook, porter) {
  const key = [id, festival, cook, porter].join('/')
  if (frames.has(key)) return frames.get(key).clone()
  const woman = !porter && [1, 3, 5, 6, 10, 13].includes(id),
    old = id === 2 || id === 6 || id === 9
  const c = festival ? festive[id % 8] : fabrics[id % fabrics.length],
    skin = [0xe5aa80, 0xf1bd99, 0xc7906f, 0xf3c29d, 0xd09a77][id % 5],
    trim = [0xedc792, 0xffdfb2, 0xcba66f, 0xc0ceba][id % 4],
    belt = [0x582f26, 0x62303c, 0x3b3135][id % 3]
  const cap = porter
    ? 2
    : cook
      ? [4, 0, 1, 0, 3][id % 5]
      : [0, 1, 3, 4, 1, 2, 1][id % 7]
  const template = new T.Group()
  const part = (name, x, y, z, fn) => {
    const group = moving(template, x, y, z, fn)
    group.name = name
  }
  part('body', 0, 0, 0, () => {
    clothes(
      c,
      woman ? 0.263 : cook ? 0.4 : 0.345,
      trim,
      belt,
      cook,
      woman,
      festival,
    )
    cyl(0, 1.445, -0.011, 0.055, 0.127, skin, 0.048, 11)
    // 里衣及领口处露出的颈窝。
    ball(0, 1.404, 0.057, 0.063, 0.038, 0.044, skin, 11)
    drape(
      [
        [1.391, 0.077, 0.092],
        [1.417, 0.078, 0.08],
        [1.436, 0.068, 0.073],
        [1.434, 0.058, 0.065],
      ],
      trim,
      24,
    )
  })
  part('face', 0, 1.524, 0.005, () => portrait(id, woman, skin, cap, old))
  for (const s of [-1, 1]) {
    part('upper' + s, 0, 0, 0, () => sleeve(c, trim, belt, false, cook))
    part('lower' + s, 0, 0, 0, () => sleeve(c, trim, belt, true, cook))
    part('palm' + s, 0, 0, 0, () => hand(s, skin, cook || porter))
    part('leg' + s, 0, 0, 0, () => {
      drape(
        [
          [0.334, 0.012, 0.012],
          [0.375, 0.062, 0.064],
          [0.419, 0.048, 0.045],
        ],
        mix(c, 0x211b22, 0.48),
        14,
      )
    })
    part('shin' + s, 0, 0, 0, () => {
      drape(
        [
          [-0.011, 0.045, 0.047],
          [0.028, 0.068, 0.06],
          [0.09, 0.069, 0.067, 0, 0.005],
          [0.137, 0.06, 0.061],
          [0.165, 0.063, 0.063],
          [0.21, 0.058, 0.056],
          [0.34, 0.045, 0.046],
          [0.375, 0.044, 0.04],
        ],
        0xa69780,
        14,
      )
      for (let j = 0; j < 5; j++)
        ring(0, 0.173 + j * 0.035, 0, 0.065 - 0.0038 * j, 0.006, 0x756451)
    })
    part('shoe' + s, 0, 0, 0, shoe)
  }
  // 远处轮廓保留发式、衣色与步幅，省去脸部、指节及细褶。
  part('far', 0, 0, 0, () => {
    drape(
      [
        [woman ? 0.24 : 0.35, 0.24, 0.191],
        [0.98, 0.174, 0.136],
        [1.03, 0.171, 0.13, 0, 0, 0, belt],
        [1.31, 0.23, 0.14],
        [1.403, 0.094, 0.083],
      ],
      c,
      10,
    )
    ball(0, 1.545, 0.009, 0.087, 0.114, 0.102, skin, 2, null, 7)
    ball(0, 1.609, -0.03, 0.094, 0.099, 0.103, hair, 2, null, 7)
    for (let s of [-1, 1])
      ball(s * 0.032, 1.553, 0.101, 0.019, 0.004, 0.004, hair, 2, null, 5)
    ball(0, 1.527, 0.11, 0.013, 0.02, 0.009, skin, 2, null, 5)
    ball(0, 1.49, 0.092, 0.019, 0.004, 0.004, 0x8e4634, 2, null, 5)
    for (let s of [-1, 1])
      beam(
        [s * 0.074, 1.413, 0.064],
        [-s * 0.017, 1.267, 0.14],
        0.028,
        0.018,
        trim,
        12,
      )
    if (!woman && id % 3 !== 1)
      ball(0, 1.452, 0.078, 0.024, 0.029, 0.017, hair, 2, null, 5)
    if (woman) ball(0, 1.69, -0.056, 0.055, 0.061, 0.05, hair, 2, null, 6)
    if (cap === 2 && !woman)
      cyl(0, 1.696, 0, 0.254, 0.121, 0xb68b59, 0.022, 0, 10)
    for (const s of [-1, 1]) {
      beam(
        [s * 0.203, 1.318, 0],
        [s * 0.25, 1.027, 0.085],
        0.104,
        0.081,
        c,
        2,
        true,
      )
      beam(
        [s * 0.25, 1.027, 0.085],
        [s * 0.197, cook ? 1.18 : 0.82, cook ? 0.38 : 0.174],
        0.085,
        0.067,
        c,
        2,
        true,
      )
      ball(
        s * 0.196,
        cook ? 1.18 : 0.792,
        cook ? 0.403 : 0.182,
        0.04,
        0.06,
        0.041,
        skin,
        11,
        null,
        6,
      )
    }
  })
  for (const s of [-1, 1])
    part('foot' + s, s * 0.092, 0.79, 0, () => {
      cyl(0, -0.486, 0, 0.061, 0.529, 0x806d60, 0.078, 2, 6)
      ball(0, -0.742, 0.042, 0.06, 0.048, 0.134, hair, 2, null, 6)
    })
  finish(surface)
  frames.set(key, template)
  return template.clone()
}
export function vessel() {
  lathe(
    0,
    0,
    0,
    [
      [0.037, 0],
      [0.042, 0.009],
      [0.04, 0.015],
      [0.071, 0.033],
      [0.088, 0.057],
      [0.096, 0.084],
      [0.098, 0.093],
      [0.093, 0.095],
      [0.085, 0.064],
      [0.058, 0.032],
      [0, 0.021],
    ],
    0xc1e3d5,
    13,
    26,
  )
  for (const y of [0.073, 0.085])
    ring(0, y, 0, y === 0.073 ? 0.094 : 0.097, 0.002, 0x648e81, 13)
}
function loadBaskets() {
  for (let s of [-1, 1]) {
    beam([0.174, 1.39, 0], [0.19, 1.32, s * 0.83], 0.052, 0.04, 0xcc9858)
    for (const j of [-1, 1])
      beam(
        [0.19, 1.32, s * 0.83],
        [0.19 + j * 0.22, 0.76, s * 0.83],
        0.009,
        0.009,
        timber,
      )
    basket(0.19, 0.421, s * 0.83, 0.23, 0.34)
    for (let i = 0; i < 12; i++)
      ball(
        0.19 + sin(i * 2.4) * 0.04 * sqrt(i),
        0.776 + rand(-0.01, 0.023),
        s * 0.83 + cos(i * 2.4) * 0.04 * sqrt(i),
        0.057,
        0.059,
        0.058,
        pick([0x95a445, 0xdf9950, 0xcab855]),
        2,
        null,
        6,
      )
  }
}
export function person(
  x,
  z,
  yaw,
  action = 'stand',
  route = null,
  options = {},
) {
  const [u, y, v] = loc(x, 0, z),
    [nx, , nz] = loc(x + sin(yaw), 0, z + cos(yaw))
  const angle = atan2(nx - u, nz - v),
    porter = action === 'carry',
    cook = ['rice', 'serve', 'chop', 'vendor'].includes(action)
  const id = options.id ?? Math.floor(rand(0, 14)),
    woman = !porter && [1, 3, 5, 6, 10, 13].includes(id)
  const size =
    options.size ??
    (action === 'rice' || action === 'receive'
      ? 1
      : woman
        ? rand(0.94, 0.98)
        : rand(0.968, 1.023))
  const root = new T.Group()
  scene.add(root)
  root.position.set(u, y, v)
  root.rotation.y = angle
  root.scale.setScalar(size)
  const model = outfit(id, !!options.festival, cook, porter)
  root.add(model)
  const parts = Object.fromEntries(model.children.map((g) => [g.name, g]))
  contact(root)
  const actor = {
    root,
    parts,
    action,
    path: route,
    phase: rand(0, 6.28),
    center: [u, v],
    angle,
    size,
    walk: !!route,
    porter,
    id,
    steps: 0,
    speed: 0,
    pace: options.pace ?? rand(0.78, 1.22),
    index: 0,
    ...options,
  }
  if (porter) actor.load = moving(root, 0, 0, 0, loadBaskets)
  if (action === 'rice' || action === 'serve') {
    actor.spoon = moving(root, 0, 0, 0, () => {
      beam(
        [0, 0.047, -0.089],
        [0, -0.143, 0.247],
        0.013,
        0.009,
        0xa46130,
        0,
        true,
      )
      lathe(
        0,
        -0.143,
        0.265,
        [
          [0, -0.026],
          [0.054, -0.015],
          [0.063, 0.013],
          [0.058, 0.015],
          [0.045, -0.008],
          [0, -0.019],
        ],
        0xb57b3b,
        0,
        18,
        1.23,
      )
    })
    actor.stream = moving(root, 0.281, 1.212, 0.387, () => {
      for (let i = 0; i < 14; i++)
        ball(
          rand(-0.015, 0.013),
          i * 0.007,
          rand(-0.009, 0.009),
          0.003,
          0.007,
          0.003,
          0xf4dcbc,
          13,
          null,
          6,
        )
    })
    actor.stream.visible = false
    actor.scoop = moving(actor.spoon, 0, -0.139, 0.265, () =>
      ball(0, 0, 0, 0.053, 0.013, 0.061, 0xedd2a9),
    )
  }
  if (action === 'chop')
    actor.knife = moving(root, 0, 0, 0, () => {
      beam([0, 0, -0.086], [0, 0, 0.091], 0.019, 0.018, timber, 0, true)
      box(0, -0.036, 0.161, 0.009, 0.121, 0.184, 0x8b959b, 13)
    })
  if (['rice', 'receive', 'eat'].includes(action)) {
    actor.bowl = moving(root, 0, 0, 0, vessel)
    actor.meal = moving(actor.bowl, 0, 0.078, 0, () =>
      ball(0, 0, 0, 0.088, 0.01, 0.088, 0xf6dfb4, 13),
    )
  }
  if (options.lamp)
    actor.lantern = moving(root, 0, 0, 0, () => {
      beam([0, 0, -0.09], [0, 0, 0.214], 0.01, 0.01, timber)
      cyl(0, -0.083, 0.214, 0.004, 0.17, dark)
      lathe(
        0,
        -0.245,
        0.214,
        [
          [0.061, -0.103],
          [0.105, -0.07],
          [0.115, 0],
          [0.105, 0.07],
          [0.061, 0.103],
        ],
        pick([0xff8850, 0xffcf81, 0xed5537, 0xffddaa]),
        6,
        10,
      )
      for (const s of [-1, 1])
        cyl(0, -0.245 + s * 0.101, 0.214, 0.069, 0.025, timber)
      cyl(0, -0.405, 0.214, 0.012, 0.116, 0xdf5532)
    })
  actors.push(actor)
  return actor
}
const A = new T.Vector3(),
  B = new T.Vector3(),
  C = new T.Vector3(),
  D = new T.Vector3(),
  E = new T.Vector3()
function aim(group, a, b) {
  group.position.copy(a)
  group.quaternion.setFromUnitVectors(down, E.subVectors(b, a).normalize())
}
// 二段反解。肘朝外下，膝朝前。掌根与手指另定朝向。
function ik(first, second, a, b, bend, l, h) {
  const v = D.subVectors(b, a),
    r = Math.min(l + h - 0.0001, v.length()),
    d = (l * l + r * r - h * h) / (2 * r)
  v.normalize()
  bend
    .addScaledVector(v, -v.dot(bend))
    .normalize()
    .multiplyScalar(sqrt(Math.max(0, l * l - d * d)))
    .add(a)
    .addScaledVector(v, d)
  aim(first, a, bend)
  aim(second, bend, b)
  second.scale.y = Math.max(0.98, b.distanceTo(bend) / h)
}
function poseArm(a, s, pos, hold) {
  const { parts: m, lean } = a
  const [x, y, z] = pos
  const wrist = B.set(x, y + (hold ? 0 : 0.054), z - (hold ? 0.064 : 0.02))
  ik(
    m['upper' + s],
    m['lower' + s],
    A.set(s * 0.175, 1.31, lean),
    wrist,
    C.set(s * (hold ? 0.27 : 0.16), -0.82, -0.62),
    0.318,
    0.304,
  )
  const palm = m['palm' + s]
  palm.position.copy(wrist)
  palm.rotation.set(
    hold ? pi / 2 : 2.84,
    hold ? -s * 0.21 : 0,
    hold ? 0 : s * 0.08,
  )
  if (a.action === 'watch') palm.rotateY(s * 1.3)
  if ((a.action === 'rice' && s > 0) || a.action === 'show') palm.rotateY(pi)
}
const clamp = (x) => Math.max(0, Math.min(1, x))
export function smooth(t) {
  const u = clamp(t)
  return u * u * (3 - 2 * u)
}
function turn(a, angle, dt) {
  const diff = angle - a.root.rotation.y
  a.root.rotation.y += Math.max(
    -dt * 3.7,
    Math.min(dt * 3.7, atan2(sin(diff), cos(diff))),
  )
}
const cells = new Map()
function register(a) {
  const { x, z } = a.root.position,
    k = Math.floor(x / 2) * 1000 + Math.floor(z / 2)
  if (!cells.has(k)) cells.set(k, [])
  cells.get(k).push(a)
}
function navigate(a, dt, p) {
  const { root, path, pace, porter } = a
  const { x, z } = root.position
  const [tx, tz, wait = 0, look] = path[a.index]
  let dx = tx - x,
    dz = tz - z,
    d = hypot(dx, dz)
  if (d < 0.263) {
    a.wait = (a.wait || 0) + dt
    if (look !== undefined) turn(a, look, dt)
    if (a.wait > wait) {
      a.index = (a.index + 1) % path.length
      a.wait = 0
    }
    a.speed = 0
    return
  }
  dx /= d
  dz /= d
  let vx = dx,
    vz = dz,
    speed = pace
  const near = []
  const avoid = (cx, cz, r) => {
    const u = cx - x,
      v = cz - z,
      front = u * dx + v * dz,
      side = u * dz - v * dx
    if (abs2(u, v) > 4.84) return
    near.push([cx, cz, r])
    if (front < 0 || front > 1.88 || Math.abs(side) > r + 0.14) return
    const sideStep =
      (side > 0.055 ? -1 : 1) * (1.12 - Math.abs(side)) * (1.85 - front)
    vx += dz * sideStep
    vz -= dx * sideStep
    if (front < r + 0.36) speed *= 0.75
  }
  avoid(p.x, p.z, porter ? 1.18 : 0.74)
  const k = Math.floor(x / 2) * 1000 + Math.floor(z / 2)
  for (const offset of [-1000, 0, 1000])
    for (let j = -1; j <= 1; j++) {
      const list = cells.get(k + offset + j)
      if (list)
        for (const b of list) {
          if (a === b || Math.abs(root.position.y - b.root.position.y) > 0.65)
            continue
          const q = b.root.position
          avoid(q.x, q.z, porter || b.porter ? 1.36 : 0.665)
        }
    }
  // 转向前试走扇面内的候选方向，窄道先让肩，僵持时退到下一段。
  const valid = (u, v) => {
    if (!a.crossing && Math.sign(a.center[0]) * u < 0.84) return false
    for (const [cx, cz, r] of near)
      if (abs2(u - cx, v - cz) + 1e-8 < Math.min(r * r, abs2(x - cx, z - cz)))
        return false
    return free(u, v)
  }
  const base = atan2(vx, vz)
  let target,
    quality = -Infinity
  for (const angle of [0, 0.54, -0.54, 1.05, -1.05, 1.54, -1.54, 2.18, -2.18]) {
    const heading = base + angle,
      s = sin(heading),
      c = cos(heading)
    const score =
      dx * s +
      dz * c +
      0.47 * cos(heading - root.rotation.y) -
      0.35 * Math.abs(angle)
    if (score <= quality || !valid(x + s * 0.155, z + c * 0.155)) continue
    target = heading
    quality = score
    if (angle === 0 && score > 1.06) break
  }
  if (target === undefined) target = base
  turn(a, target, dt)
  const yaw = root.rotation.y
  speed *= clamp(1.8 * cos(target - yaw))
  const step = dt * speed
  const u = x + sin(yaw) * step,
    v = z + cos(yaw) * step
  if (!a.anchor || hypot(a.anchor.x - x, a.anchor.z - z) > 0.417) {
    a.anchor = { x, z }
    a.idle = 0
  } else if ((a.idle += dt) > 2.4) {
    a.index = (a.index + 1) % path.length
    a.idle = 0
  }
  if (!valid(u, v)) {
    a.speed = 0
    return
  }
  root.position.x = u
  root.position.z = v
  a.speed = speed
  a.steps += step / (0.486 * a.size)
}
function abs2(x, z) {
  return x * x + z * z
}
function exchange(a, t, hands) {
  const { bowl, meal, spoon, scoop, parts } = a
  const f = (a.trade ?? t + (a.offset || 0)) % 14
  const take = smooth((f - 2.9) / 1.8),
    release = smooth((f - 5) / 0.88)
  const pour = smooth((f - 1.33) / 0.81) - smooth((f - 2.38) / 0.74)
  const lift = smooth((f - 0.45) / 0.85) - smooth((f - 2.62) / 1.09)
  const reach = smooth((f - 1.08) / 0.89) - smooth((f - 2.54) / 1.04)
  if (spoon) {
    const x = -0.213 + reach * 0.221,
      y = 1.333 + lift * 0.075,
      z = 0.363 - reach * 0.096
    hands[0] = [x, y, z, true]
    spoon.position.set(x, y, z)
    spoon.rotation.set(pour * 0.31, reach * 0.59, pour * 1.04)
    scoop.visible = f > 0.48 && f < 2.066
    parts.face.rotation.y = -0.32 + 0.49 * reach + 0.7 * (take - release)
    parts.face.rotation.x = 0.4 - 0.25 * (take - release)
    if (!bowl) return
    a.stream.visible = f > 1.889 && f < 2.317
    a.stream.position.y = 1.211 - 0.04 * ((f * 7) % 1)
    const side = 0.281 + (take - release) * 0.114,
      by = 1.099 + (take - release) * 0.078,
      bz = 0.387 + (take - release) * 0.277
    bowl.position.set(side, by, bz)
    bowl.visible = f < 5 || f > 11
    if (f > 11) bowl.position.y -= 0.32 * (1 - smooth((f - 11) / 2))
    meal.visible = f > 2.06 && f < 5
    hands[1] = [
      side - 0.009,
      bowl.position.y - 0.024 - 0.29 * release,
      bz - release * 0.173,
      true,
    ]
    if (f > 11) hands[1] = [0.272, bowl.position.y - 0.024, 0.387, true]
    if (f >= 6 && f <= 11) hands[1] = [0.265, 0.806, 0.202, true]
  } else {
    const grip = smooth((f - 3) / 1.4) - smooth((f - 10) / 1.3)
    bowl.visible = f >= 5 && f < 11
    const q = smooth((f - 4.95) / 0.85)
    const m = a.target
    const x = m[0] * (1 - q),
      z = m[1] * (1 - q) + 0.362 * q
    bowl.position.set(x, 1.177 + 0.069 * q, z)
    const sip = smooth((f - 8.5) / 0.8) - smooth((f - 9.7) / 0.75)
    bowl.position.y += 0.144 * sip
    bowl.position.z -= 0.15 * sip
    parts.face.rotation.x = 0.23 + 0.199 * sip
    for (let i = 0; i < 2; i++)
      hands[i] = [
        (x + (i ? 1 : -1) * 0.085) * grip + (i ? 1 : -1) * 0.246 * (1 - grip),
        0.775 + 0.445 * grip + 0.069 * q + 0.144 * sip,
        z * grip + 0.1 * (1 - grip) - 0.15 * sip,
        true,
      ]
  }
}
// 下摆随前伸的小腿掀起，只为进入近景的行人分配可写的衣片位置。
function clothStep(a, left, right) {
  const mesh = a.parts.body.children[0]
  if (!a.cloth) {
    const source = mesh.geometry.getAttribute('position')
    const geo = mesh.geometry.clone()
    mesh.geometry = geo
    a.cloth = { source, pos: geo.getAttribute('position') }
    a.cloth.pos.setUsage(T.DynamicDrawUsage)
  }
  const { source, pos } = a.cloth
  for (let i = 0; i < pos.count; i++) {
    const y = source.getY(i)
    if (y > 0.76) continue
    const x = source.getX(i),
      z = source.getZ(i)
    const reach = (x < 0 ? left : right) * Math.sign(z)
    const w =
      Math.exp(-((Math.abs(x) - 0.112) ** 2) / 0.009) *
      smooth((0.762 - y) * 2.9)
    const bulge = w * Math.max(0, reach + 0.052)
    pos.setZ(i, z + z * bulge * 1.94)
    pos.setY(i, y + 0.067 * bulge)
  }
  pos.needsUpdate = true
}
function animate(a, t, d) {
  const { root, parts: m, action, phase, porter, speed, steps, walk } = a
  const near =
    d < (a.near ? 10.65 : 9.47) ||
    (a.perform && (action !== 'watch' || d < 14)) ||
    (!!a.lantern && d < 14)
  if (near !== a.near) {
    a.near = near
    for (const [name, g] of Object.entries(m))
      g.visible = (name === 'far' || name.startsWith('foot')) !== near
  }
  const pace = clamp(speed * 2),
    breath = sin(t * (1.47 + 0.02 * phase) + phase)
  const lift = pace * 0.017 * (1 - cos(2 * pi * steps))
  const sway = sin(pi * steps) * pace
  a.lean = porter
    ? 0.072
    : action === 'rice' || action === 'receive'
      ? 0.072
      : 0.028
  if (near) {
    m.body.position.y = lift + 0.004 * breath
    m.body.rotation.x = a.lean * 0.75
    m.body.position.z = -a.lean * 0.53
    m.body.rotation.z = 0.013 * sway
    m.body.scale.z = 1 + 0.045 * pace
    m.face.position.set(
      0.006 * sway,
      1.524 + lift + 0.006 * breath,
      a.lean * 0.71 + 0.009,
    )
    m.face.rotation.set(
      0.05 * breath,
      0.236 * sin(t * 0.82 + phase),
      -0.024 * breath,
    )
  }
  const hands = [],
    stride = []
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      q = (steps + i) % 2
    const f = q < 1 ? 0.5 - q : smooth(q - 1) - 0.5
    const swing = (q > 1 ? sin(pi * (q - 1)) : 0) * pace
    const z = f * 0.486 * pace + 0.037 * s * (1 - pace)
    stride.push(z)
    const y = 0.056 * swing
    if (near) {
      const shoe = m['shoe' + s]
      shoe.position.set(s * 0.094, y, z)
      shoe.rotation.set(0.23 * swing, 0.09 * s, 0)
      ik(
        m['leg' + s],
        m['shin' + s],
        A.set(0.091 * s, 0.833 + lift, 0),
        B.set(0.094 * s, 0.08 + y, z),
        C.set(s * 0.08, 0, 1),
        0.393,
        0.374,
      )
    } else {
      const foot = m['foot' + s]
      foot.rotation.x = -z / 0.79
      foot.position.y = 0.79 + y - z * z * 0.63
    }
    hands.push([
      s * 0.239,
      0.692 + lift + 0.01 * breath,
      0.063 - z * 0.735,
      false,
    ])
  }
  if (near && (walk || a.choreography || action === 'turn'))
    clothStep(a, ...stride)
  if (porter) {
    hands[1] = [0.182, 1.349, 0.315, true]
    a.load.position.y = lift
    a.load.rotation.x = 0.022 * sin(steps * pi + 0.44)
    a.load.rotation.z = 0.022 * sway
  }
  if (a.lantern) {
    const pos = [
      0.308,
      1.046 + lift + 0.024 * breath,
      0.332 - 0.042 * sway,
      true,
    ]
    hands[1] = pos
    a.lantern.position.set(...pos.slice(0, 3))
    a.lantern.rotation.x = 0.072 * sway
  }
  if (action === 'eat') {
    const y = 1.17 + 0.21 * smooth((breath - 0.16) / 0.7),
      z = 0.35 - (y - 1.17) * 0.66
    a.bowl.position.set(0, y, z)
    for (let i = 0; i < 2; i++)
      hands[i] = [i ? 0.09 : -0.09, y + 0.023, z, true]
    m.face.rotation.x = 0.26
  } else if (['rice', 'serve', 'receive'].includes(action))
    exchange(a, t, hands)
  else if (action === 'chop') {
    const y = 1.07 + 0.103 * (1 + sin(5 * t + phase))
    hands[1] = [0.14, y, 0.438, true]
    a.knife.position.set(0.14, y, 0.438)
    m.face.rotation.x = 0.38
  } else if (
    ['buy', 'vendor', 'greet', 'chat'].includes(action) ||
    a.wait > 0
  ) {
    const k = smooth((breath + 0.14) / 0.92)
    hands[1] = [0.201, 0.91 + k * 0.343, 0.268 + 0.137 * k, true]
    hands[0] = [-0.157, 1.029, 0.282, true]
    m.face.rotation.x = 0.098 + 0.116 * breath
    if (action === 'greet') {
      const call = smooth((sin(t * 0.72 + phase) - 0.35) / 0.61)
      hands[1] = [0.177 + 0.236 * call, 1.104 + 0.289 * call, 0.326, true]
      m.face.rotation.y = 0.37 * call
      m.body.rotation.x = 0.024 + 0.08 * call
      m.face.position.z = 0.03 + 0.111 * call
    }
  }
  if (a.perform) a.perform(a, t, hands)
  if (near)
    for (let i = 0; i < 2; i++) poseArm(a, i ? 1 : -1, hands[i], hands[i][3])
}
export function updateActors(t, dt, p) {
  cells.clear()
  for (const a of actors) register(a)
  for (const a of actors) {
    if (a.choreography) a.choreography(a, t, dt, p)
    else if (a.walk) navigate(a, dt, p)
    const { x, z } = a.root.position
    const d = hypot(p.x - x, p.z - z)
    a.root.visible = d < 43
    if (a.root.visible) animate(a, t, d)
  }
}
