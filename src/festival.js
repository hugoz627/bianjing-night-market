import {
  scene,
  at,
  pi,
  rand,
  pick,
  ball,
  cyl,
  beam,
  ring,
  box,
  lathe,
  light,
  shadow,
  obstacle,
  moving,
  finish,
  targets,
} from './model.js'
import {
  red,
  dark,
  brass,
  timber,
  script,
  shade,
  bracket,
  roof,
} from './buildings.js'
import { surface } from './render.js'
import { actors, person, smooth } from './people.js'
import { temple } from './temple.js'
import { silk, placeSilk, festoon, lotus, tassel } from './lanterns.js'
import { free, views } from './walk.js'
const { sin, cos, hypot, atan2, abs } = Math
const updates = []
let now = 0,
  start = 0,
  spin = -10
export const timer = () => (now - start) % 18
export function fairPlace({ x, z }) {
  return z > 67
    ? '寺前灯市'
    : z > 60
      ? '大相国寺山门'
      : z < 10
        ? '资圣阁水灯'
        : z < 34
          ? abs(x) < 11
            ? '大殿台基'
            : x > 0
              ? '东塔院'
              : '西塔院'
          : abs(x) > 11.6
            ? x > 0
              ? '东廊诗灯'
              : '西廊诗灯'
            : '殿前乐棚'
}
function spinner() {
  const x = -5.129,
    z = 71.209
  targets.push({
    x,
    z,
    prompt: '打旋罗 · 催转',
    activate() {
      spin = now
      return '青伞旋，梅灯转　·　卖焦半的来了'
    },
  })
  const vendor = person(x, z, 0.744, 'turn', null, { festival: true, id: 4 })
  const load = moving(vendor.root, 0, 0, 0, () => {
    cyl(0.187, 1.534, 0.222, 0.023, 1.162, 0xd19247)
    lathe(
      0,
      1.817,
      0,
      [
        [0.813, 0],
        [0.825, 0.049],
        [0.637, 0.126],
        [0.022, 0.343],
        [0.001, 0.383],
      ],
      0x287373,
      12,
      18,
    )
    for (let i = 0; i < 12; i++)
      at(0, 1.821, 0, (i * pi) / 6, () => {
        beam([0, 0.316, 0], [0, 0, 0.813], 0.024, 0.026, brass)
        if (i % 2) tassel(0, 0, 0.798, 0.233)
        beam([0, 0.283, 0], [0, 0.836, 0.641], 0.019, 0.019, timber)
        at(0, 0.714, 0.64, 0, () => {
          ball(0, 0, 0, 0.108, 0.139, 0.108, 0xff433a, 14)
          for (let j of [-1, 1]) cyl(0, j * 0.107, 0, 0.083, 0.028, brass)
        })
      })
    for (let s of [-1, 1]) {
      beam([0, 1.841, 0], [s * 0.971, 1.874, 0], 0.03, 0.032, timber)
      cyl(s * 0.943, 1.337, 0, 0.01, 1.029, timber)
      ball(s * 0.949, 1.615, 0, 0.128, 0.159, 0.124, 0xf7413e, 14)
      for (let k of [-1, 1]) {
        cyl(s * 0.949, 1.615 + k * 0.139, 0, 0.075, 0.034, brass)
        ring(s * 0.949, 1.615 + k * 0.067, 0, 0.117, 0.005, 0xe8b452)
      }
      tassel(s * 0.949, 1.453, 0, 0.239)
      cyl(s * 0.949, 0.873, 0, 0.219, 0.116, timber, 0.252)
      ring(s * 0.949, 0.921, 0, 0.247, 0.013, brass)
      for (let i = 0; i < 16; i++)
        ball(
          s * 0.949 + 0.042 * Math.sqrt(i) * cos(i * 2.4),
          0.963,
          0.042 * Math.sqrt(i) * sin(i * 2.4),
          0.051,
          0.028,
          0.046,
          0xcf782a,
          2,
          null,
          6,
        )
    }
  })
  obstacle(x, z, 2.421, 2.421)
  light(x, 2.43, z, 1.49, 0.66)
  vendor.perform = (a, t, hands) => {
    const w = t - spin
    const r = t * 0.701 + Math.min(w, 4) * 2.42
    a.root.rotation.y = r
    a.root.position.x = x + 0.19 * sin(r - 0.74)
    a.root.position.z = z + 0.19 * cos(r - 0.74)
    a.steps = r * 0.58
    a.speed = 0.53
    load.rotation.z = 0.027 * sin(r * 3)
    hands[1] = [0.187 - 1.272 * sin(load.rotation.z), 1.272, 0.222, true]
  }
}
function pool() {
  obstacle(0, 0, 14.619, 8.577)
  for (let s of [-1, 1]) {
    box(s * 7.095, 0.167, 0, 0.337, 0.334, 8.46, 0xbaab95, 1)
    box(0, 0.167, s * 4.092, 14.5, 0.334, 0.319, 0xbaab95, 1)
    for (let i = -3; i <= 3; i++) {
      cyl(s * 7.19, 0.51, i * 1.316, 0.113, 0.759, 0x948777, undefined, 1)
      at(s * 7.19, 0.894, i * 1.316, 0, () => lotus(0.189, 0xf5784c))
      light(s * 7.19, 0.975, i * 1.316, 0.386, 0.451)
    }
    pillarLights(s)
  }
  const floats = []
  for (let i = 0; i < 43; i++) {
    const x = ((i % 8) - 3.5) * 1.661 + rand(-0.294, 0.294),
      z = Math.floor(i / 8) * 1.207 - 3.164 + rand(-0.229, 0.229)
    const lamp = moving(scene, x, 0.156, z, () =>
      lotus(rand(0.19, 0.331), pick([0xf58451, 0xb55d61, 0x57a89b, 0xfbd8a6])),
    )
    light(x, 0.362, z, 0.118, 0.37)
    updates.push((t) => {
      lamp.position.x = x + 0.152 * sin(t * 0.57 + i)
      lamp.rotation.y = t * 0.29 + i
      lamp.position.y = 0.162 + 0.015 * sin(t * 2.78 + i)
    })
  }
  for (let i = 0; i < 6; i++) {
    const lamp = moving(scene, 0, 0.184, 0, () =>
      lotus(0.387, i % 2 ? 0xff8778 : 0x75dcc1),
    )
    lamp.visible = false
    floats.push(lamp)
    updates.push((t) => {
      if (!lamp.visible) return
      const a = t - lamp.userData.time
      lamp.position.set(
        (i - 2.5) * 1.101 * smooth(a / 6) + 0.151 * sin(a),
        0.182 + 0.017 * sin(t * 3),
        3.494 - 6.773 * smooth(a / 12),
      )
      lamp.rotation.y = a * 0.532
      lamp.visible = a < 12
    })
  }
  let next = 0
  targets.push({
    x: 0,
    z: 3.959,
    prompt: '送一盏莲灯入水',
    activate() {
      const lamp = floats[next++ % 6]
      lamp.visible = true
      lamp.userData.time = now
      return '灯随水去　·　第 ' + next + ' 盏'
    },
  })
}
function pillarLights(s) {
  for (let j = 0; j < 3; j++) {
    const x = s * (2.94 + 2.094 * j)
    cyl(x, 1.467, -4.614, 0.088, 2.934, red)
    obstacle(x, -4.614, 0.223, 0.223)
    at(x, 2.94, -4.614, 0, () => lotus(0.34, 0xea9855))
    light(x, 3.186, -4.614, 1.019, 0.733)
  }
  festoon(
    [s * 7.129, 2.911, -4.647],
    [s * 2.942, 2.911, -4.647],
    0.546,
    8,
    1,
    0.144,
  )
}
function show() {
  at(0, 0, 41, 0, () => {
    obstacle(0, 0, 8.819, 4.26)
    box(0, 0.438, 0, 8.81, 0.876, 4.24, 0x7c3121)
    for (let i = -15; i <= 15; i++)
      box(i * 0.277, 0.88, 0, 0.269, 0.049, 4.221, timber)
    for (let i = -6; i <= 6; i++) {
      box(i * 0.674, 0.432, 2.134, 0.608, 0.57, 0.059, 0x364f4a)
      box(i * 0.674, 0.432, 2.18, 0.23, 0.23, 0.04, brass, 0, [0, 0, pi / 4])
      box(i * 0.674, 0.432, 2.202, 0.142, 0.142, 0.04, red, 0, [0, 0, pi / 4])
    }
    for (let s of [-1, 1]) {
      for (let k of [-1, 1]) {
        cyl(4 * s, 2.686, 1.7 * k, 0.104, 4.106, red)
        bracket(4 * s, 4.244, 1.7 * k)
      }
      shade(3.997 * s, 4.479, -1.644, 1.19, 3.755, red)
      silk(3.521 * s, 3.565, 1.952, 0.321, 3, 1.28)
      light(1.72 * s, 2.513, 2.428, 1.352, 0.2)
      for (let j = 0; j < 3; j++)
        tassel((3.16 + 0.323 * j) * s, 4.383, 2.637, 1.232 - j * 0.147)
      festoon([0.01, 4.4, 2.376], [s * 3.953, 4.4, 2.376], 0.364, 7, 0, 0.144)
    }
    box(0, 4.434, 0, 8.61, 0.224, 4.51, 0x693423)
    for (let i = -5; i <= 5; i++) {
      box(0.785 * i, 4.268, 0, 0.125, 0.171, 4.463, 0x246060)
      box(0.785 * i, 4.177, 0, 0.055, 0.035, 4.473, brass)
    }
    for (let i = -2; i <= 2; i++)
      box(0, 4.238, i * 0.947, 8.51, 0.143, 0.104, red)
    for (let i = -5; i <= 5; i++)
      box(i * 0.758, 0.449, -2.144, 0.726, 0.521, 0.074, 0x5d3726)
    for (let h of [0.14, 0.762]) box(0, h, -2.187, 8.721, 0.074, 0.082, brass)
    for (let s of [-1, 1])
      festoon([s * 3.99, 4.236, -1.72], [0, 4.236, -1.72], 0.302, 6, 2, 0.154)
    roof(10.06, 5.393, 4.685, 1.543)
    box(0, 4.281, 2.811, 1.415, 0.581, 0.1, dark)
    script('樂棚', 0, 4.281, 2.87, 1.317, 0.531, '#7b3023', '#ffdf81', 9, true)
    shadow(0, 0, 6.719, 3.391)
  })
  const colors = [0xff633a, 0xffdf82, 0x69dbc0]
  const balls = colors.map((c) =>
    moving(scene, 0, 0, 0, () => {
      ball(0, 0, 0, 0.081, 0.081, 0.081, c, 14)
      ring(0, 0, 0, 0.081, 0.008, brass)
    }),
  )
  const performer = person(0, 42, 0, 'show', null, {
    festival: true,
    id: 7,
    size: 1,
  })
  performer.root.position.y = 0.906
  performer.perform = (a, t, hands) => {
    const u = timer(),
      bow =
        smooth((u - 0.1) / 0.62) -
        smooth((u - 0.87) / 0.82) +
        smooth((u - 14.8) / 0.8) -
        smooth((u - 16.23) / 0.85)
    const raise = smooth((u - 1.45) / 0.65) - smooth((u - 14.32) / 0.51)
    a.parts.body.rotation.x = 0.041 + bow * 0.145
    a.parts.face.position.z = 0.05 + 0.147 * bow
    a.parts.face.rotation.x = bow * 0.548 - 0.366 * raise
    a.root.rotation.y = 0.16 * sin(1.96 * u) * raise
    // 每次落球后预留半拍缓冲，下一次从同侧掌心抛出。中段加速，末段抛高。
    const when = (k) =>
      2.08 +
      Math.min(k, 10) * 0.419 +
      Math.max(0, Math.min(k - 10, 10)) * 0.329 +
      Math.max(0, k - 20) * 0.447
    const side = (k) => (k % 2 === 0 ? -1 : 1)
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1
      let width = 0.181,
        h = 1.013 + 0.218 * raise
      for (let k = j; k < 29; k += 2) {
        const dt = u - when(k)
        if (dt > 0 && dt < 0.372) width += 0.118 * smooth(dt / 0.372)
        if (dt >= 0.372 && dt < when(k + 1.5) - when(k)) width = 0.299
        if (dt < 0 && dt > -0.224) {
          width += 0.118 * smooth(-dt / 0.224)
          h -= 0.122 * sin((-dt * pi) / 0.224)
        }
      }
      hands[j] = [s * width, h, 0.427, true]
    }
    balls.forEach((ball, i) => {
      let x,
        y,
        z = 0.427
      const n = 27
      let k = i
      while (k + 3 < n && when(k + 3) <= u) k += 3
      const duration = when(k + 2.5) - when(k),
        f = (u - when(k)) / duration
      if (f >= 0 && f <= 1) {
        x = side(k) * (0.181 - 0.48 * f)
        y = 1.315 + 4.905 * duration * duration * f * (1 - f)
        z += 0.065 * sin(pi * f)
      } else {
        const hand = hands[(f < 0 ? k : k + 1) % 2]
        x = hand[0]
        y = hand[1] + 0.084
        if (i === 2 && (u < 2.91 || u > 13.86)) {
          z += 0.118
          y += 0.039
        }
      }
      const yaw = a.root.rotation.y
      ball.position.set(
        x * cos(yaw) + z * sin(yaw),
        0.906 + y,
        42 + z * cos(yaw) - x * sin(yaw),
      )
      ball.rotation.z = u * 9
    })
  }
  for (let s of [-1, 1]) {
    const x = s * 2.302,
      z = 41.45
    at(x, 0.907, z + 0.469, 0, () => {
      for (let k of [-1, 1])
        beam([0.324 * k, 0, 0], [-0.248 * k, 0.722, 0], 0.076, 0.069, timber)
      lathe(
        0,
        0,
        0,
        [
          [0.297, 0.538],
          [0.376, 0.772],
          [0.345, 0.932],
          [0.314, 1.008],
        ],
        red,
      )
      cyl(0, 1.016, 0, 0.318, 0.032, 0xe7bd78)
      for (const y of [0.549, 0.991]) ring(0, y, 0, 0.325, 0.023, brass)
    })
    const drummer = person(x, z, 0, 'drum', null, {
      festival: true,
      id: s > 0 ? 9 : 4,
      size: 1,
    })
    drummer.root.position.y = 0.908
    const sticks = [-1, 1].map((k) =>
      moving(drummer.root, k * 0.184, 1.3, 0.366, () => {
        beam([0, 0, -0.088], [0, 0, 0.269], 0.012, 0.016, brass, 0, true)
        ball(0, 0, 0.277, 0.023, 0.024, 0.033, 0xf47232)
      }),
    )
    drummer.perform = (a, t, hands) => {
      const u = timer()
      for (let i = 0; i < 2; i++) {
        const k = i ? 1 : -1,
          beat =
            u < 15
              ? 0.5 + 0.5 * sin(u * (u < 9 ? 7.62 : 12.31) + k * 1.571 + s)
              : 0.15
        const y = 1.202 + 0.336 * beat
        hands[i] = [k * 0.184, y, 0.366, true, 0.524 - beat * 1.462]
        sticks[i].position.y = y
        sticks[i].rotation.x = 0.524 - beat * 1.462
      }
    }
  }
  targets.push({
    x: 0,
    z: 42.998,
    prompt: '重看一场 · 抛彩',
    activate() {
      start = now
      return '开场揖礼　·　三彩连抛　·　收势谢场'
    },
  })
}
function audience() {
  for (let j = 0; j < 5; j++) {
    for (let i = -7; i <= 7; i++) {
      const x = i * 0.85 + rand(-0.103, 0.103),
        z = 45.254 + j * 1.146 - 0.055 * x * x + rand(-0.113, 0.116)
      if (
        abs(x) < 1.29 ||
        (i === -2 && j === 0) ||
        (abs(x) < 2.15 && j > 1) ||
        (i === 4 && j === 2)
      )
        continue
      const spectator = person(x, z, atan2(-x, 42 - z), 'watch', null, {
        festival: true,
      })
      const delay = rand(0, 0.89)
      spectator.perform = (a, t, hands) => {
        const u = timer() - delay,
          cheer = Math.max(
            smooth((u - 6) * 3) - smooth((u - 7.83) * 2),
            smooth((u - 12.2) * 2) - smooth((u - 16.3) * 2),
          )
        a.parts.face.rotation.x = -0.112 - 0.183 * cheer
        const clap = 0.107 + 0.077 * cos(t * (13 + delay) + a.phase)
        for (let i = 0; i < 2; i++)
          hands[i] = [
            (i ? 1 : -1) * (0.194 + cheer * (clap - 0.194)),
            1.013 + cheer * (0.393 + 0.226 * delay),
            0.358,
            true,
          ]
      }
    }
  }
}
function visitors() {
  const clear = (x, z) =>
    free(x, z) &&
    !actors.some((a) => hypot(x - a.center[0], z - a.center[1]) < 0.834) &&
    !views.some(([, u, v]) => hypot(u - x, v - z) < 0.76)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 6; j++) {
        const x = s * (1.013 + i * 0.941),
          z = 53.071 + j * 5.81 + rand(-0.831, 0.831)
        if (!clear(x, z)) continue
        const forward = i % 2 ? s : -s,
          gate = abs(x) < 2.534 ? 1.321 * s : 4.112 * s
        const path = [
          [s * rand(1, 4.22), 85],
          [gate, 67.55],
          [gate, 60],
          [s * rand(2.51, 5.61), 52.26, rand(0.3, 2.5), pi],
          [gate, 60],
          [gate, 67.55],
        ]
        const index =
          z < 60
            ? forward === 1
              ? 5
              : 3
            : z < 68
              ? forward === 1
                ? 5
                : 2
              : forward === 1
                ? 0
                : 1
        person(x, z, forward === 1 ? 0 : pi, 'walk', path, {
          index,
          festival: true,
          lamp: j % 2 === 0 || i === 3,
        })
      }
    for (let j = 0; j < 13; j++) {
      const x = s * (j % 2 ? 7.061 : 10.957),
        z = 38.32 + j * 1.681
      if (clear(x, z))
        person(
          x,
          z,
          j % 2 ? pi : 0,
          'walk',
          [
            [s * 10.797, 59.12],
            [s * 7.081, 59.12],
            [s * 7.081, 36.89],
            [s * 10.79, 36.89],
          ],
          { festival: true, lamp: j % 3 === 1, index: j % 2 ? 2 : 0 },
        )
    }
    for (let j = 0; j < 13; j++) {
      const x = s * (j % 2 ? 13.294 : 16.091),
        z = 1.5 + j * 2.253
      if (clear(x, z))
        person(
          x,
          z,
          j % 2 ? pi : 0,
          j % 5 ? 'walk' : 'carry',
          [
            [s * 16.25, 30.93],
            [s * 13.28, 30.93],
            [s * 13.264, -2.41],
            [s * 16.28, -2.41],
          ],
          { festival: true, lamp: j % 5 === 1, index: j % 2 ? 2 : 0 },
        )
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (2.33 + j * 1.27),
        z = rand(5.32, 7.661)
      if (clear(x, z))
        person(x, z, pi, 'chat', null, { festival: true, lamp: j % 2 })
    }
    for (let j = 0; j < 8; j++) {
      const x = s * rand(3.62, 8.1),
        z = 29.551 + (j % 3) * 0.976
      if (clear(x, z)) {
        const a = person(x, z, rand(-0.89, 0.89), 'chat', null, {
          festival: true,
          lamp: j % 3 === 1,
        })
        a.root.position.y = 1.6
      }
    }
    for (const [x, z] of [
      [10, 54],
      [9, 44],
      [3.59, 71.77],
      [10.84, 39.4],
      [16, 27],
      [19, 8.2],
      [24.6, 24.4],
      [7.6, 68.44],
      [8.54, 52.44],
      [3.55, 77.376],
      [4.63, 83],
    ]) {
      if (clear(s * x, z) && clear(s * (x + 0.873), z + 0.396)) {
        person(x * s, z, s * 1.13, 'chat', null, { festival: true })
        person(s * (x + 0.873), z + 0.396, -s * 1.85, 'chat', null, {
          festival: true,
          lamp: true,
        })
      }
    }
  }
}
export function festival() {
  temple()
  pool()
  spinner()
  show()
  audience()
  visitors()
  finish(surface)
  placeSilk()
}
export function updateFair(t) {
  now = t
  for (const fn of updates) fn(t)
}
