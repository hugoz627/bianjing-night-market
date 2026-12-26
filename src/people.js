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
import { clothes, drape, shoe, mix } from './figure.js'
import { portrait, palm, gripType, bindNeck } from './anatomy.js'
import { sleeve, bendSleeve } from './tailor.js'
import { detailMesh, reduceMesh } from './detail.js'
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
function outfit(id, festival, cook, porter, action, lamp, variant) {
  const key = [
    id,
    festival,
    cook,
    porter,
    gripType(action, 1, lamp, porter),
    gripType(action, -1, lamp, porter),
    variant,
  ].join('/')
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
  })
  part('face', 0, 1.524, 0.005, (g) =>
    portrait(g, id, woman, skin, cap, old, variant),
  )
  for (const s of [-1, 1]) {
    part('sleeve' + s, 0, 0, 0, (g) => sleeve(g, c, trim, belt, cook, woman))
    part('palm' + s, 0, 0, 0, (g) =>
      palm(g, s, skin, gripType(action, s, lamp, porter)),
    )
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
  // 远景保留同一套头颈、上衣和动作，仅替换分辨率不足以分辨的绑腿与鞋履。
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
  const variant = action === 'rice' ? 0 : Math.floor(actors.length / 3) % 2
  const model = outfit(
    id,
    !!options.festival,
    cook,
    porter,
    action,
    options.lamp,
    variant,
  )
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
  actor.width = (woman ? 0.91 : 1) + 0.078 * cos(id * 3.41 + variant * 2.8)
  bindNeck(actor)
  actor.skin = parts.face.getObjectByName('skin')
  actor.seed = actors.length
  const eyes = parts.face.children.find((m) => m !== actor.skin)
  eyes.onBeforeRender = () => {
    eyes.material.uniforms.gaze.value.set(actor.gx || 0, actor.gy || 0)
    eyes.material.uniformsNeedUpdate = true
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
const local = new T.Vector3(),
  forearm = new T.Vector3(),
  across = new T.Vector3(),
  palmSide = new T.Vector3(),
  long = new T.Vector3()
const wristToFinger = new T.Vector3(0, 0, 1),
  axes = new T.Matrix4(),
  inverse = new T.Quaternion()
function wristSkin(hand, elbow) {
  const mesh = hand.children[0]
  const dir = forearm
    .subVectors(hand.position, elbow)
    .normalize()
    .applyQuaternion(inverse.copy(hand.quaternion).invert())
  if (!mesh.twist) {
    mesh.twist = new T.Quaternion()
    mesh.onBeforeRender = () => {
      mesh.material.uniforms.arm.value.makeRotationFromQuaternion(mesh.twist)
      mesh.material.uniformsNeedUpdate = true
    }
  }
  mesh.twist.setFromUnitVectors(wristToFinger, dir)
}
function poseArm(a, s, pos, hold) {
  const { parts: m } = a
  const hand = m['palm' + s],
    mode = hand.children[0].userData.mode
  const [x, y, z] = pos
  let roll = s * 1.41
  if (mode === 'rod') {
    // 确立柄轴与掌指平面，握点由虎口反推腕骨。
    across.set(0, 0, 1)
    if (a.lantern) {
      across.applyQuaternion(a.lantern.quaternion)
      long.set(0.48, -0.31, 0.94)
    } else if (a.spoon) {
      across
        .set(0, -0.19, 0.336)
        .normalize()
        .applyQuaternion(a.spoon.quaternion)
        .negate()
      long.set(-s * 0.32, 0.7, 0.64)
    } else if (a.action === 'drum') {
      across.set(0, sin(pos[4]), -cos(pos[4]))
      long.set(-s * 0.4, cos(pos[4]), sin(pos[4]))
    } else if (a.action === 'turn') {
      across.set(0, 1, 0)
      long.set(0.09, 0.1, 0.9)
    } else {
      long.set(-s * 0.7, 0.84, 0.22)
      across.negate()
    }
    across.multiplyScalar(s)
    palmSide.crossVectors(long, across).normalize()
    long.crossVectors(across, palmSide)
    hand.quaternion.setFromRotationMatrix(
      axes.makeBasis(across, palmSide, long),
    )
    local.set(0, 0.025, 0.079)
  } else {
    if (mode === 'up') roll = 0
    if (mode === 'cup') roll = s * 1.26
    if (mode === 'open') roll = s * (a.action === 'watch' ? 1.55 : 0.82)
    hand.rotation.set(
      hold ? -0.012 : 1.41,
      hold ? -s * (mode === 'cup' ? 0.045 : 0.17) : 0,
      roll,
      'YXZ',
    )
    local.set(0, mode === 'cup' ? 0.012 : 0, mode === 'cup' ? 0.094 : 0.085)
  }
  const wrist = B.set(x, y, z).sub(local.applyQuaternion(hand.quaternion))
  hand.position.copy(wrist)
  const start = A.set(
    s * 0.16 * a.width,
    1.31 + m.body.position.y + 0.17 * s * m.body.rotation.z,
    m.body.rotation.x * 1.32 + m.body.position.z,
  )
  const dir = D.subVectors(wrist, start)
  const r = maxLength(dir.length()),
    l = 0.308,
    h = 0.277
  dir.normalize()
  const reach = Math.min(0.999, (l * l + r * r - h * h) / (2 * l * r))
  const tuck = mode === 'cup' ? smooth((y - 1.22) / 0.19) : 0
  const hinge = C.set(
    s * ((hold ? 0.34 : 0.19) - 0.16 * tuck),
    -0.77 - 0.2 * tuck,
    -0.67 + 0.56 * tuck,
  )
  hinge
    .addScaledVector(dir, -dir.dot(hinge))
    .normalize()
    .multiplyScalar(l * sqrt(1 - reach * reach))
    .add(start)
    .addScaledVector(dir, l * reach)
  wristSkin(hand, hinge)
  bendSleeve(m['sleeve' + s], start, hinge, wrist, s, a.range)
}
const maxLength = (x) => Math.max(0.09, Math.min(0.583, x))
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
    parts.face.rotation.x = 0.34 + 0.09 * reach - 0.126 * (take - release)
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
      side - 0.004,
      bowl.position.y - 0.016 - 0.29 * release,
      bz - release * 0.173,
      true,
    ]
    if (f > 11) hands[1] = [0.272, bowl.position.y - 0.016, 0.387, true]
    if (f >= 6 && f <= 11) hands[1] = [0.265, 0.806, 0.202, true]
  } else {
    const grip = smooth((f - 3) / 1.65) - smooth((f - 10) / 1.3)
    bowl.visible = f >= 5 && f < 11
    const q = smooth((f - 5) / 0.85)
    const m = a.target
    const x = m[0] * (1 - q),
      z = m[1] * (1 - q) + 0.362 * q
    bowl.position.set(x, 1.177 + 0.069 * q, z)
    const sip = smooth((f - 8.5) / 0.8) - smooth((f - 9.7) / 0.75)
    bowl.position.y += 0.128 * sip
    bowl.position.z -= 0.139 * sip
    parts.face.rotation.x = 0.23 + 0.199 * sip
    for (let i = 0; i < 2; i++)
      hands[i] = [
        (x + (i ? 1 : -1) * (0.105 + 0.01 * (1 - take))) * grip +
          (i ? 1 : -1) * 0.246 * (1 - grip),
        0.775 +
          0.44 * grip +
          0.069 * q +
          0.128 * sip -
          0.078 * (1 - take) * grip,
        (z - 0.29 * (1 - take)) * grip + 0.1 * (1 - grip) - 0.139 * sip,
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
    // 按裁片缓存衣摆的影响范围，后缝两条重合边必须取相同的步幅权重。
    const rows = []
    for (let i = 0; i < source.count; i++) {
      const y = source.getY(i)
      if (y > 0.76) continue
      const x = source.getX(i)
      const lateral = Math.abs(x * a.width) - 0.093
      rows.push(
        i,
        smooth(0.5 + x * 7),
        Math.exp(-((Math.abs(x) - 0.112) ** 2) / 0.0115) *
          smooth((0.762 - y) * 2.9),
        (0.63 * lateral * lateral) / 0.065,
        smooth((0.7 - y) / 0.2),
      )
    }
    a.cloth = { source, geo, pos: geo.getAttribute('position'), rows }
    a.cloth.pos.setUsage(T.DynamicDrawUsage)
  }
  const { source, pos, rows } = a.cloth
  const leftKnee = a.parts['shin-1'].position.z,
    rightKnee = a.parts.shin1.position.z,
    room = 1 / Math.min(1, a.width)
  for (let k = 0; k < rows.length; k += 5) {
    const i = rows[k],
      u = rows[k + 1],
      z = source.getZ(i)
    const reach = (left + (right - left) * u) * Math.sign(z)
    const bulge = rows[k + 2] * Math.max(0, reach + 0.078)
    const forward = Math.max(
      leftKnee + (rightKnee - leftKnee) * u + 0.097,
      0.16,
    )
    const margin = (forward - rows[k + 3]) * room * rows[k + 4]
    const front = z * room + z * bulge * 2.42
    pos.setZ(i, z > 0.073 ? Math.max(front, margin) : front)
    pos.setY(i, source.getY(i) + 0.067 * bulge)
  }
  pos.needsUpdate = true
}
function animate(a, t, d) {
  const { root, parts: m, action, phase, porter, speed, steps, walk } = a
  const near = d < (a.near ? 17 : 15.8) || (!!a.perform && action !== 'watch')
  if (near !== a.near) {
    a.near = near
    for (const s of [-1, 1]) {
      m['foot' + s].visible = !near
      for (const part of ['shin', 'leg', 'shoe']) m[part + s].visible = near
    }
    const torso = m.body.children[0]
    torso.full ??= torso.geometry
    torso.geometry = near
      ? (a.cloth?.geo ?? torso.full)
      : reduceMesh(torso.full, 0.033)
    const style = m.face.children.find((g) => g !== a.skin)
    style.full ??= style.geometry
    style.geometry = near ? style.full : reduceMesh(style.full, 0.012)
  }
  a.range = d
  {
    detailMesh(a.skin, d, true)
    const blink = (t + phase) % (3.45 + 0.26 * phase)
    a.blink = smooth(blink / 0.081) - smooth((blink - 0.092) / 0.115)
    a.gx = 0.93 * sin(t * 0.79 + phase)
    a.gy = 0.4 * cos(t * 0.88 + phase)
    for (const s of [-1, 1]) detailMesh(m['palm' + s].children[0], d, false)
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
  {
    m.body.position.y = lift + 0.004 * breath
    m.body.rotation.x = a.lean * 0.75
    m.body.position.z = -a.lean * 0.53
    m.body.rotation.z = 0.013 * sway
    m.body.scale.x = a.width
    m.body.scale.z = 0.98 + (a.width - 1) * 0.87 + 0.03 * pace
    m.face.position.set(
      0.006 * sway,
      1.539 + lift + 0.006 * breath,
      a.lean * 0.66 + 0.015,
    )
    m.face.rotation.set(
      0.05 * breath,
      0.322 * sin(t * 0.82 + phase) + 0.114 * sin(phase * 8),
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
      s * (0.218 * a.width + 0.027 + 0.013 * sin(phase * 5)),
      0.692 + lift + 0.01 * breath,
      0.063 - z * (0.663 + 0.14 * cos(phase * 9)),
      false,
    ])
  }
  if (near && (walk || a.choreography || action === 'turn'))
    clothStep(a, ...stride)
  if (porter) {
    hands[1] = [0.18, 1.34 + lift - 0.007 * sin(steps * pi + 0.44), 0.315, true]
    a.load.position.y = lift - 0.023
    a.load.rotation.x = 0.022 * sin(steps * pi + 0.44)
    a.load.rotation.z = 0.022 * sway
  }
  if (a.lantern) {
    const pos = [
      0.264 + 0.046 * sin(phase * 16),
      1.047 + 0.125 * cos(phase * 7) + lift + 0.024 * breath,
      0.348 + 0.051 * sin(phase * 11) - 0.042 * sway,
      true,
    ]
    hands[1] = pos
    a.lantern.position.set(...pos.slice(0, 3))
    a.lantern.rotation.set(
      0.072 * sway,
      -0.76 + 0.103 * sin(phase * 4),
      0,
      'YXZ',
    )
  }
  if (action === 'eat') {
    const y = 1.17 + 0.21 * smooth((breath - 0.16) / 0.7),
      z = 0.35 - (y - 1.17) * 0.66
    a.bowl.position.set(0, y, z)
    for (let i = 0; i < 2; i++)
      hands[i] = [i ? 0.105 : -0.105, y + 0.038, z, true]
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
  if (near) {
    if (action === 'rice' || action === 'serve') {
      a.gx = m.face.rotation.y * 1.3
      a.gy = -1.05
    } else if (action === 'receive' || action === 'eat') {
      a.gx = 0
      a.gy = -1.08
      m.face.rotation.y *= 0.24
    } else if (action === 'show' || action === 'watch') {
      a.gx = action === 'show' ? 1.3 * sin(7 * t) : 0
      a.gy = -m.face.rotation.x * 4.2
    } else if (action === 'drum' || action === 'chop') {
      a.gy = -1.98
      m.face.rotation.x = 0.165
    }
  }
  for (let i = 0; i < 2; i++) poseArm(a, i ? 1 : -1, hands[i], hands[i][3])
}
let frame = 0
export function updateActors(t, dt, p) {
  frame++
  const dx = sin(p.yaw),
    dz = cos(p.yaw)

  cells.clear()
  for (const a of actors) register(a)
  for (const a of actors) {
    if (a.choreography) a.choreography(a, t, dt, p)
    else if (a.walk) navigate(a, dt, p)
    const { x, z } = a.root.position
    const d = hypot(p.x - x, p.z - z)
    const previous = a.root.visible
    const ahead = (x - p.x) * dx + (z - p.z) * dz
    a.root.visible =
      d < 61 && (!p.cull || ahead > Math.min(0.24 * d - 2, d - 5))
    if (a.root.visible || a.action === 'show') {
      if (
        previous &&
        a.near !== undefined &&
        d > 5.4 &&
        (frame + a.seed) % (d > 17 ? 5 : 2) &&
        a.action !== 'show'
      )
        continue
      animate(a, t, d)
    }
  }
}
