import * as T from 'three'
import {
  box,
  ball,
  cyl,
  beam,
  ring,
  lathe,
  quad,
  at,
  pi,
  rand,
  pick,
  shadow,
  fine,
  moving,
  loc,
  scene,
  canvas,
  texture,
} from './model.js'
import { dark, timber } from './buildings.js'
export const actors = []
const hair = 0x221c22,
  ink = 0x352022
const fabrics = [
  0x536981, 0x435661, 0x6a8182, 0xc3b396, 0x677253, 0x7c5043, 0x96725a,
  0xc5aa87, 0x465267, 0x648788, 0xb77650, 0x81747c,
]
const tint = (c) => (c & 0xfefefe) >> 1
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
// 用多圈椭圆截面塑造衣摆并在束带下展开褶裥。
function skirt(color, female, length) {
  const rows = [
    [0.172, 0.13, 0.99, 0],
    [0.182, 0.136, 0.86, 0.004],
    [0.21, 0.159, 0.6, 0.011],
    [female ? 0.29 : 0.254, 0.197, length, 0.023],
  ]
  function point(i, j) {
    const a = (i * 2 * pi) / 30,
      [r, d, y, f] = rows[j],
      fold = f * Math.sin(11 * a)
    return [(r + fold) * Math.sin(a), y + fold, (d + fold) * Math.cos(a)]
  }
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < 30; i++)
      quad(
        point(i, j),
        point(i + 1, j),
        point(i + 1, j + 1),
        point(i, j + 1),
        color,
        2,
      )
  for (let i = 0; i < 30; i++)
    beam(point(i, 3), point(i + 1, 3), 0.013, 0.013, tint(color), 2)
}
function head(female, skin, style) {
  const hat = style % 4
  cyl(0, 1.425, 0, 0.061, 0.175, skin, 0.07, 2)
  lathe(
    0,
    1.45,
    0,
    [
      [0.012, -0.014],
      [0.052, 0],
      [0.079, 0.047],
      [0.097, 0.111],
      [0.09, 0.181],
      [0.06, 0.214],
      [0.001, 0.23],
    ],
    skin,
    2,
    16,
    1.1,
    [-0.11, 0, 0],
  )
  ball(0, 1.583, -0.04, 0.105, 0.136, 0.108, hair)
  for (const s of [-1, 1]) {
    ball(s * 0.094, 1.53, -0.002, 0.022, 0.034, 0.022, skin)
    ball(s * 0.081, 1.578, 0.027, 0.016, 0.061, 0.023, hair, 2, [
      0.16,
      0,
      -s * 0.2,
    ])
    ball(s * 0.038, 1.554, 0.09, 0.021, 0.006, 0.005, 0xcda488, 2, [
      0,
      0,
      s * 0.1,
    ])
    ball(s * 0.037, 1.553, 0.094, 0.006, 0.006, 0.004, ink)
    ball(s * 0.038, 1.558, 0.093, 0.021, 0.002, 0.005, ink, 2, [0, 0, s * 0.1])
    ball(s * 0.038, 1.572, 0.088, 0.024, 0.003, 0.006, hair, 2, [
      0,
      0,
      s * 0.12,
    ])
    if (female) ball(s * 0.097, 1.492, 0.012, 0.006, 0.014, 0.008, 0xf7bd65)
  }
  ball(0, 1.536, 0.098, 0.011, 0.026, 0.014, skin)
  ball(0, 1.516, 0.104, 0.017, 0.009, 0.013, skin)
  ball(0, 1.493, 0.087, 0.022, 0.0055, 0.006, female ? 0xba5441 : 0x904936)
  if (!female && style % 3 === 0) {
    ball(0, 1.457, 0.069, 0.04, 0.047, 0.022, hair)
    for (let s of [-1, 1])
      ball(s * 0.018, 1.501, 0.09, 0.027, 0.006, 0.008, hair, 2, [
        0,
        0,
        -s * 0.29,
      ])
  }
  if (female || hat === 0) {
    ball(0, 1.716, -0.064, 0.074, 0.065, 0.065, hair)
    ball(0, 1.688, -0.021, 0.108, 0.047, 0.096, hair)
    beam([-0.108, 1.698, -0.05], [0.115, 1.747, -0.068], 0.009, 0.009, 0xecc489)
    for (let j = 0; j < 5; j++)
      ball(
        0.08 + 0.022 * Math.cos(j * 1.26),
        1.709 + 0.02 * Math.sin(j * 1.26),
        0.007,
        0.014,
        0.015,
        0.013,
        0xf5a573,
      )
  } else if (hat === 1) {
    cyl(0, 1.664, -0.02, 0.122, 0.093, hair, 0.111, 2, 12)
    ball(0, 1.732, -0.044, 0.107, 0.071, 0.102, hair)
    for (let s of [-1, 1])
      beam(
        [s * 0.08, 1.675, -0.07],
        [s * 0.264, 1.565, -0.17],
        0.049,
        0.015,
        hair,
        2,
      )
  } else if (hat === 2) {
    cyl(0, 1.733, 0, 0.268, 0.161, 0xcb9a5b, 0.042, 0, 16)
    ring(0, 1.65, 0, 0.269, 0.012, 0x886034)
    for (const s of [-1, 1])
      beam([s * 0.117, 1.678, 0], [0, 1.421, 0.071], 0.005, 0.005, timber)
  } else {
    lathe(
      0,
      1.6,
      -0.02,
      [
        [0.113, 0],
        [0.116, 0.05],
        [0.079, 0.099],
        [0.05, 0.121],
        [0, 0.113],
      ],
      0xb1a48d,
    )
    beam([0, 1.672, -0.11], [0.04, 1.47, -0.142], 0.043, 0.028, 0xb1a48d)
  }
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
export function person(x, z, yaw, action = 'stand', path = null) {
  const [u, , v] = loc(x, 0, z),
    [nx, , nz] = loc(x + Math.sin(yaw), 0, z + Math.cos(yaw))
  const angle = Math.atan2(nx - u, nz - v)
  const style = Math.floor(rand(0, 12)),
    porter = action === 'carry',
    cook = action === 'serve' || action === 'chop',
    walk = !!path
  const woman = !porter && rand() < 0.39
  const cloth = pick(fabrics),
    trim = pick([0xdac699, 0xb99877, 0xe9dabc]),
    belt = pick([0x5d3b32, 0x71372a, 0x392d2c]),
    skin = pick([0xf1ba8f, 0xc79370, 0xdc9a6c, 0xdaac8b])
  const size = woman ? rand(0.919, 0.966) : rand(0.952, 1.013)
  const arms = [],
    legs = []
  const root = moving(scene, u, 0, v, (group) => {
    skirt(
      woman ? pick([0x883e30, 0x8f6646, 0x465c69, 0xab7952]) : cloth,
      woman,
      walk ? 0.405 : woman ? 0.085 : cook ? 0.39 : 0.232,
    )
    lathe(
      0,
      0,
      0,
      [
        [0.173, 0.924],
        [0.166, 1.01],
        [0.193, 1.157],
        [0.215, 1.315],
        [0.187, 1.38],
        [0.078, 1.428],
        [0.045, 1.432],
      ],
      cloth,
      2,
      16,
      0.71,
    )
    for (let s of [-1, 1]) {
      beam(
        [s * 0.078, 1.429, 0.042],
        [s * 0.052, 1.386, 0.111],
        0.042,
        0.019,
        trim,
        2,
      )
      const end = s === 1 ? 0.144 : 0.022
      beam(
        [s * 0.052, 1.386, 0.119],
        [-s * 0.011, 1.274, 0.162],
        0.048,
        0.026,
        trim,
        2,
      )
      if (s === 1)
        beam([-0.011, 1.274, 0.16], [-end, 1.072, 0.115], 0.046, 0.028, trim, 2)
    }
    lathe(
      0,
      1,
      0,
      [
        [0.173, -0.047],
        [0.177, 0.036],
      ],
      belt,
      2,
      16,
      0.82,
    )
    box(0.052, 1, 0.148, 0.078, 0.039, 0.014, 0xc08952)
    if (cook) {
      quad(
        [-0.146, 0.96, 0.15],
        [0.14, 0.96, 0.15],
        [0.181, 0.477, 0.22],
        [-0.18, 0.47, 0.22],
        0xdbc69c,
        2,
      )
      beam([-0.144, 0.96, 0.155], [-0.18, 0.47, 0.22], 0.015, 0.014, 0x9a8060)
    }
    head(woman, skin, style)
    for (let s of [-1, 1]) {
      function leg() {
        cyl(0, -0.293, 0, 0.076, 0.457, tint(cloth), 0.075, 2, 9)
        cyl(0, -0.617, 0, 0.056, 0.36, 0xac9a81, 0.069, 2, 9)
        ball(0, -0.785, 0.043, 0.066, 0.05, 0.132, 0x36292a)
        ball(0, -0.817, 0.04, 0.069, 0.016, 0.137, 0xc4ab87)
      }
      if (walk) legs.push(moving(group, s * 0.097, 0.837, 0, leg))
      else at(s * 0.099, 0.837, s * 0.037, s * 0.163, leg)
      const active = cook && s === 1,
        hold = (porter && s === 1) || action === 'buy' || action === 'eat'
      function arm() {
        const elbow = [s * 0.047, -0.292, active || hold ? 0.132 : 0.048],
          hand = active
            ? [-0.057, action === 'serve' ? -0.118 : -0.298, 0.412]
            : hold
              ? [-s * 0.166, porter ? -0.092 : -0.228, 0.35]
              : [-s * 0.036, -0.548, 0.106]
        ball(0, -0.03, 0.001, 0.106, 0.103, 0.115, cloth)
        beam([0, 0, 0], elbow, 0.107, 0.099, cloth, 2, true)
        const wrist = elbow.map((p, i) => p * 0.135 + hand[i] * 0.865)
        ball(...elbow, 0.104, 0.11, 0.11, cloth)
        beam(elbow, wrist, 0.107, 0.087, cloth, 2, true)
        beam(wrist, hand, 0.076, 0.062, trim, 2, true)
        ball(...hand, 0.04, 0.042, 0.067, skin)
        ball(
          hand[0] - s * 0.03,
          hand[1] + 0.013,
          hand[2] + 0.02,
          0.017,
          0.023,
          0.039,
          skin,
        )
        for (let j = 0; j < 4; j++)
          ball(
            hand[0] - 0.024 + j * 0.015,
            hand[1] - 0.016,
            hand[2] + 0.042,
            0.011,
            0.016,
            0.041,
            skin,
          )
        if (active) {
          if (action === 'serve') {
            beam(
              [-0.078, -0.104, 0.306],
              [0.037, -0.129, 0.681],
              0.016,
              0.016,
              timber,
              0,
              true,
            )
            ball(0.037, -0.129, 0.687, 0.071, 0.033, 0.063, 0xbd7842)
          } else box(-0.068, -0.406, 0.535, 0.024, 0.115, 0.191, 0x94979b, 1)
        }
        if (action === 'eat' && s === 1)
          lathe(
            0,
            -0.22,
            0.36,
            [
              [0.048, 0],
              [0.114, 0.089],
              [0.105, 0.099],
              [0.046, 0.016],
            ],
            0xcddccc,
          )
      }
      if (walk || active) arms.push(moving(group, s * 0.204, 1.323, 0, arm))
      else at(s * 0.204, 1.323, 0, 0, arm)
    }
    if (porter) {
      for (let s of [-1, 1]) {
        beam(
          [0.189, 1.414, 0],
          [0.189, 1.351, s * 0.849],
          0.052,
          0.047,
          0xcb9958,
        )
        for (let j of [-1, 1])
          beam(
            [0.189, 1.351, s * 0.845],
            [0.19 + j * 0.221, 0.761, s * 0.85],
            0.011,
            0.01,
            timber,
          )
        basket(0.19, 0.421, s * 0.85, 0.235, 0.34)
        for (let i = 0; i < 8; i++)
          ball(
            0.19 + rand(-0.126, 0.126),
            0.775,
            s * 0.85 + rand(-0.132, 0.132),
            0.06,
            0.06,
            0.063,
            0x92a258,
          )
      }
    }
  })
  root.rotation.y = angle
  root.scale.setScalar(size)
  contact(root)
  const actor = {
    root,
    arms,
    legs,
    action,
    path,
    phase: rand(0, 6.28),
    center: [u, v],
    angle,
    size,
    walk,
    porter,
  }
  actors.push(actor)
  return actor
}
export function updateActors(t, dt, p) {
  for (const a of actors) {
    const { root, arms, legs, action, phase, walk, path, size, porter } = a
    const d = Math.hypot(p.x - root.position.x, p.z - root.position.z)
    root.visible = d < 39
    if (walk) {
      const dir = Math.cos(root.rotation.y) > 0 ? 1 : -1
      const next = root.position.z + dir * dt * (porter ? 0.85 : 1.01)
      if (a.turn) {
        a.turn.t += dt
        root.rotation.y = a.turn.start + pi * Math.min(1, a.turn.t / 0.69)
        if (a.turn.t >= 0.69) a.turn = null
      } else if (next < path[0] || next > path[1])
        a.turn = { t: 0, start: root.rotation.y }
      else if (
        Math.hypot(p.x - root.position.x, p.z - next) >
          (porter ? 1.43 : 0.74) ||
        Math.abs(p.z - next) > Math.abs(p.z - root.position.z)
      ) {
        root.position.z = next
        // 脚着地阶段，角度由已走距离反解，停止时冻结步态。
        const stride = 0.49 * size,
          cycle = (next - path[0]) / stride
        const f = cycle - Math.floor(cycle),
          sign = Math.floor(cycle) % 2 ? 1 : -1
        const swing = (f - 0.5) * 0.595 * sign * dir
        for (let i = 0; i < 2; i++) {
          legs[i].rotation.x = Math.asin(i === 0 ? swing : -swing)
          legs[i].position.y =
            0.837 -
            (1 - Math.cos(legs[i].rotation.x)) * 0.8 +
            (sign === (i === 0 ? 1 : -1) ? 0 : 0.064 * Math.sin(f * pi))
          arms[i].rotation.x =
            porter && i === 1 ? -0.18 : -legs[i].rotation.x * 0.82
        }
      }
    } else if (root.visible) {
      if (arms.length)
        arms[0].rotation.x =
          action === 'serve'
            ? -0.085 + 0.146 * Math.sin(t * 2.5 + phase)
            : 0.012 + 0.087 * Math.sin(t * 5 + phase)
      root.rotation.z = 0.008 * Math.sin(t * 1.54 + phase)
    }
  }
}
