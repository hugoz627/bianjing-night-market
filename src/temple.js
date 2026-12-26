import {
  pi,
  at,
  ball,
  beam,
  box,
  patch,
  cyl,
  lathe,
  light,
  shadow,
  obstacle,
  finish,
  rand,
  pick,
} from './model.js'
import {
  bracket,
  windowPane,
  script,
  roof,
  red,
  brass,
  dark,
  timber,
  shade,
} from './buildings.js'
import { surface } from './render.js'
import { silk, festoon, tassel, poemRow, lotus } from './lanterns.js'
import { person } from './people.js'
const { cos, sin, abs } = Math
const teal = 0x296065,
  stone = 0xaba391,
  tile = 0x373f51
function pillar(x, z, h, r = 0.199) {
  cyl(x, h / 2, z, r, h, red, r * 0.93, 0, 16)
  lathe(
    x,
    0,
    z,
    [
      [r * 1.42, 0],
      [r * 1.42, 0.118],
      [r * 1.25, 0.144],
      [r * 1.29, 0.225],
      [r, 0.31],
    ],
    stone,
    1,
  )
  for (const y of [0.33, h - 0.71, h - 0.533])
    cyl(x, y, z, r * 1.042, 0.052, brass, undefined, 13)
  shadow(x, z, r * 4.6, r * 4.3, 0.92)
  obstacle(x, z, r * 2.36, r * 2.36)
}
// 庑殿四坡分别退至正脊。翼角抬高，垂脊随曲面上行。
function hip(w, d, y, h, ridge, full = true) {
  const end = w / 2,
    side = d / 2
  for (let i = 0; i < 4; i++)
    at(0, y, 0, (i * pi) / 2, () => {
      const half = i % 2 ? side : end,
        deep = i % 2 ? end : side
      function point(u, v) {
        const k = 2 * u - 1
        return [
          k * (half * (1 - v) + (i % 2 ? 0 : ridge / 2) * v),
          h * v ** 1.7 + abs(k) ** 4 * 0.78 * (1 - v) ** 2,
          deep * (1 - v) + (i % 2 ? ridge * 0.5 : 0) * v,
        ]
      }
      patch(28, 8, point, tile, 7)
      for (let k = 0; k < 20; k++) {
        const a = point(k / 20, 0),
          b = point((k + 1) / 20, 0)
        for (const [dy, c, t] of [
          [-0.254, 0x714333, 0.24],
          [-0.126, teal, 0.115],
          [0, 0x767981, 0.126],
        ])
          beam([a[0], a[1] + dy, a[2]], [b[0], b[1] + dy, b[2]], t, t, c)
      }
      for (let k = 0; k < 9; k++)
        beam(point(0, k / 9), point(0, (k + 1) / 9), 0.211, 0.22, 0x7a7371, 7)
      const n = Math.ceil((2 * half) / (full ? 0.246 : 0.41))
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n,
          [x, a, z] = point(u, 0)
        for (let j = 0; j < 5; j++)
          beam(
            point(u, j / 5),
            point(u, (j + 1) / 5),
            0.069,
            0.066,
            0x646477,
            7,
            full,
          )
        if (full) {
          cyl(x, a, z + 0.06, 0.089, 0.077, 0xa89674, undefined, 7, 8, [
            pi / 2,
            0,
            0,
          ])
          beam(
            [x, a - 0.336, z - 0.07],
            [x * 0.89, -0.45, z - 1.74],
            0.099,
            0.083,
            0xbc7244,
          )
        }
      }
      for (let k = 0; k < 3; k++) {
        const [x, a, z] = point(0, k * 0.041)
        ball(x, a + 0.17, z, 0.088, 0.139, 0.108, 0xa18457, 13, [-0.3, 0, 0], 7)
      }
      beam(
        [-half + 0.42, 0.42, deep - 0.42],
        [-half - 0.135, 1.152, deep + 0.13],
        0.179,
        0.189,
        brass,
      )
      silk(-half + 0.354, -0.433, deep - 0.29, 0.264, i % 2 ? 3 : 4, 0.58)
    })
  if (ridge > 0) {
    box(0, y + h, 0, ridge + 0.11, 0.33, 0.375, 0x827165)
    for (let s of [-1, 1]) {
      beam(
        [s * (ridge / 2 - 0.37), y + h, 0],
        [s * (ridge / 2 + 0.17), y + h + 0.89, 0],
        0.36,
        0.39,
        0x7b6f59,
      )
      ball(
        s * (ridge / 2 + 0.138),
        y + h + 0.839,
        0,
        0.14,
        0.189,
        0.171,
        brass,
        13,
      )
    }
  }
}
function front(w, z, h, n) {
  const span = w / n
  box(0, h - 0.176, z, w + 0.69, 0.465, 0.386, teal)
  box(0, h - 0.436, z, w + 0.637, 0.113, 0.427, red)
  for (let j = 0; j <= n; j++) {
    const x = -w / 2 + j * span
    bracket(x, h + 0.063, z + 0.102)
    for (const s of [-1, 1]) {
      box(x + s * 0.275, h + 0.278, z + 0.576, 0.268, 0.158, 0.412, teal)
      box(x + s * 0.275, h + 0.369, z + 0.61, 0.327, 0.056, 0.46, brass)
    }
    if (j < n) {
      const center = x + span / 2
      bracket(center, h + 0.063, z + 0.102)
      for (let s of [-1, 1])
        box(
          center,
          h - 0.23 + s * 0.151,
          z + 0.202,
          span - 0.17,
          0.023,
          0.036,
          brass,
        )
      for (let i = -2; i <= 2; i++)
        box(
          center + i * 0.217,
          h - 0.245,
          z + 0.216,
          0.116,
          0.116,
          0.019,
          i ? 0xd68440 : 0xffcc79,
          13,
          [0, 0, pi / 4],
        )
    }
  }
}
function nameboard(text, y, z, w) {
  box(0, y, z, w + 0.24, w * 0.28 + 0.14, 0.158, 0x743221)
  script(text, 0, y, z + 0.084, w, w * 0.28, '#163139', '#ffda85', 9, true)
  for (let s of [-1, 1]) {
    box(
      0,
      y + s * (w * 0.14 + 0.093),
      z + 0.066,
      w + 0.398,
      0.072,
      0.138,
      brass,
    )
    tassel(s * (w * 0.5 + 0.109), y - w * 0.14, z, 0.572)
  }
  light(0, y + 0.19, z + 1.03, 0.81, 0)
}
function storey(w, d, h, n, base) {
  box(0, base + h * 0.5, 0, w, h, d, 0x6e2c1f)
  for (let j = 0; j < 4; j++)
    at(0, base, 0, (j * pi) / 2, () => {
      const width = j % 2 ? d : w,
        z = (j % 2 ? w : d) / 2,
        bays = j % 2 ? Math.max(2, Math.round((d * n) / w)) : n,
        span = width / bays
      for (let i = 0; i < bays; i++) {
        const x = -width / 2 + span * (i + 0.5)
        windowPane(
          x,
          h * 0.468,
          z + 0.038,
          span * 0.79,
          h * 0.58,
          (i + j) % 3 === 0 ? 0xe59a54 : 0xffc67c,
        )
        cyl(x - span * 0.5, h * 0.5, z + 0.115, 0.112, h, red)
        if (i % 2 === 0 && abs(x) > 1.28)
          silk(x, h - 0.995, z + 0.617, 0.201, (j + i) % 5, 0.43)
      }
      for (const y of [0.112, 0.707, h - 0.34])
        box(0, y, z + 0.217, width + 0.238, 0.122, 0.22, teal)
      box(0, 0.057, z + 0.528, width + 1.35, 0.172, 1.211, timber)
      for (let i = 0; i <= width * 2; i++)
        box(-width / 2 + i * 0.5, 0.49, z + 1, 0.068, 0.82, 0.067, red)
      box(0, 0.903, z + 1, width + 0.18, 0.086, 0.09, brass)
    })
}
function gate() {
  at(0, 0, 64, 0, () => {
    for (let side of [-1, 1]) {
      box(side * 19.12, 1.96, 0, 22.26, 3.92, 1.16, 0xb8885b)
      obstacle(side * 19.12, 0, 22.26, 1.16)
      at(side * 19.12, 0, 0, 0, () =>
        roof(22.55, 2.81, 3.934, 0.769, tile, false),
      )
      for (let j = 0; j < 7; j++) {
        const x = side * (9.18 + j * 3.23)
        box(x, 1.92, 0, 0.336, 3.84, 1.58, red)
        silk(x, 2.71, 1.044, 0.245, j % 3, 0.617)
      }
      at(0, 0, 0, side > 0 ? 0 : pi, () => {
        front(16, 2.19, 4.76, 6)
        for (let x of [-7.98, -5.32, -2.66, 2.66, 5.32, 7.98]) {
          pillar(x, 2.19, 4.68, 0.288)
          silk(x, 3.34, 3.149, 0.406, abs(x) < 3 ? 3 : 1, 1.39)
          beam([x, 4.29, 2.23], [x, 4.29, 3.208], 0.095, 0.092, dark)
        }
        for (let s of [-1, 1]) {
          box(s * 2.99, 2.216, 0, 0.186, 4.432, 3.88, 0x8d3323)
          for (let j = 0; j < 7; j++)
            for (let k = 0; k < 5; k++)
              ball(
                s * 2.878,
                0.423 + 0.596 * j,
                -1.448 + k * 0.724,
                0.057,
                0.062,
                0.062,
                brass,
                13,
                null,
                7,
              )
        }
        for (let s of [-1, 1])
          festoon(
            [s * 2.801, 4.54, 2.93],
            [s * 7.91, 4.54, 2.93],
            0.463,
            7,
            1,
            0.174,
          )
        nameboard('大相國寺', 4.303, 2.815, 3.411)
      })
      obstacle(side * 2.99, 0, 0.186, 3.88)
    }
    box(0, 4.948, 0, 16.31, 0.467, 5.153, dark)
    for (let j = -8; j <= 8; j++) {
      box(0.956 * j, 4.651, 0, 0.173, 0.226, 4.863, 0xa54c2c)
      box(0.956 * j, 4.521, 0, 0.082, 0.039, 4.804, brass)
    }
    for (let s of [-1, 1]) {
      for (let y of [5.398, 6.97])
        box(0, y, s * 3.128, 15.699, 0.094, 0.083, brass)
      for (let i = 0; i < 3; i++) {
        silk(5.328 * s, 8.756 - 1.167 * i, 3.426, 0.345, i % 2 ? 3 : 4, 1.12)
        silk(7.424 * s, 3.485 - 0.927 * i, 2.912, 0.264, i % 2 ? 2 : 3, 0.713)
      }
    }
    shadow(0, 0, 11, 6)
    hip(20.04, 8.32, 5.296, 1.61, 10)
    storey(12.37, 4.18, 3.57, 6, 6.46)
    front(12.45, 2.172, 9.78, 6)
    hip(16.433, 8.464, 10.39, 2.696, 8.2)
    finish(surface)
  })
}
function plum(x, z, s) {
  at(x, 0, z, 0, () => {
    obstacle(0, 0, 0.723, 0.706)
    shadow(0, 0, 2.37, 2.362)
    beam([0, 0, 0], [s * 0.28, 1.588, 0], 0.254, 0.159, dark, 0, true)
    for (let k = 0; k < 9; k++) {
      const a = k * 2.39,
        d = rand(0.831, 2.42)
      const p = [0.28 * s + cos(a) * 0.644, rand(1.87, 2.77), sin(a) * 0.718]
      const q = [cos(a) * d, rand(2.521, 4.179), sin(a) * d]
      beam([s * 0.28, 1.542, 0], p, 0.117, 0.071, dark, 0, true)
      beam(p, q, 0.071, 0.043, dark, 0, true)
      for (let j = 0; j < 4; j++) {
        const v = [
          q[0] + rand(-0.81, 0.81),
          q[1] + rand(0.369, 1.377),
          q[2] + rand(-0.835, 0.835),
        ]
        beam(q, v, 0.028, 0.009, dark, 0, true)
        for (let m = 0; m < 12; m++) {
          const b = rand(0.23, 1)
          const u = q.map((n, i) => n + (v[i] - n) * b + rand(-0.114, 0.114))
          ball(
            ...u,
            rand(0.031, 0.102),
            0.057,
            0.074,
            pick([0xedb9b3, 0xce6675, 0xe59592, 0xffd7bf]),
            2,
            null,
            5,
          )
        }
      }
      if (k % 2 === 0) silk(q[0], q[1] - 0.476, q[2], 0.189, k % 3, 0.806)
    }
  })
}
function tower(x, z, n) {
  at(x, 0, z, 0, () => {
    cyl(0, 0.398, 0, 4.39, 0.796, stone, 4.133, 1, 8)
    obstacle(0, 0, 8.45, 8.45)
    shadow(0, 0, 7, 7)
    for (let j = 0; j < n; j++) {
      const r = 3.176 - j * 0.215,
        y = 0.792 + j * 3.23
      cyl(0, y + 1.581, 0, r, 3.23, red, r, 0, 8)
      for (let k = 0; k < 8; k++)
        at(0, y, 0, (k * pi) / 4 + pi / 8, () => {
          windowPane(
            0,
            1.331,
            r * 0.924,
            r * 0.49,
            1.72,
            j % 2 ? 0xd88b4e : 0xffce86,
          )
          box(-r * 0.382, 1.286, r * 0.922, 0.151, 2.58, 0.158, teal)
          silk(0, 1.676, r + 0.387, 0.241, (j + k) % 4, 0.63)
        })
      hip(
        2 * r + 2.033,
        2 * r + 2.033,
        y + 2.73,
        j === n - 1 ? 2.36 : 1.375,
        0,
        false,
      )
    }
    const h = n * 3.23 + 2.571
    cyl(0, h + 1.252, 0, 0.119, 2.89, brass, 0.047, 13)
    for (let j = 0; j < 7; j++)
      cyl(
        0,
        h + 0.215 + j * 0.293,
        0,
        0.593 - j * 0.055,
        0.127,
        brass,
        undefined,
        13,
      )
    ball(0, h + 2.796, 0, 0.203, 0.33, 0.203, 0xffb465, 6)
    finish(surface)
  })
}
function halls() {
  box(0, 0.8, 23, 22, 1.6, 18, stone, 1)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const z = 23 + s * (12.8 - i * 0.4)
      box(
        0,
        0.08 * (i + 1),
        z,
        22,
        0.16 * (i + 1),
        0.399,
        i % 2 ? 0x998b77 : stone,
        1,
      )
      box(0, 0.16 * (i + 1) - 0.026, z + 0.2 * s, 22, 0.05, 0.044, 0xd0b885, 1)
    }
    obstacle(s * 11, 23, 0.195, 26)
    for (let j = -12; j <= 12; j++) {
      const y = Math.min(1.6, (13 - abs(j)) * 0.4)
      cyl(s * 10.9, y + 0.42, 23 + j, 0.102, 0.994, stone)
      ball(s * 10.9, y + 0.96, 23 + j, 0.147, 0.143, 0.147, stone, 1)
      if (j < 12)
        beam(
          [s * 10.9, y + 0.719, 23 + j],
          [s * 10.9, Math.min(1.6, (13 - abs(j + 1)) * 0.4) + 0.719, 24 + j],
          0.129,
          0.155,
          stone,
          1,
        )
    }
  }
  at(0, 1.6, 23, 0, () => {
    obstacle(0, 0, 15.41, 9.637)
    storey(15.239, 8.051, 5.538, 7, 0)
    for (let s of [-1, 1])
      at(0, 0, 0, s > 0 ? 0 : pi, () => {
        front(16.3, 5.5, 5.238, 6)
        for (let j = -3; j <= 3; j++) {
          pillar(j * 2.716, 5.5, 5.22, 0.226)
          silk(j * 2.716, 3.926, 6.263, 0.354, j % 2 ? 4 : 0, 1.137)
        }
        nameboard('大雄寶殿', 4.647, 6.028, 3.66)
      })
    hip(20.42, 14.75, 5.814, 2.35, 7)
    storey(13, 7.59, 3.24, 6, 7.24)
    hip(17.22, 11.95, 10.661, 3.27, 6)
    finish(surface)
  })
  at(0, 0, -10, 0, () => {
    obstacle(0, 0, 15.88, 8.59)
    for (let i = 0; i < 3; i++) {
      const w = 14 - 2 * i,
        d = 7.161 - 0.844 * i,
        y = i * 4.42
      storey(w, d, 3.81, 6, y)
      hip(
        w + 3.41,
        d + 3.78,
        y + 4.169,
        i === 2 ? 3.011 : 1.789,
        6 - i * 1.617,
        i === 0,
      )
    }
    nameboard('資聖閣', 3.259, 4.431, 3.487)
    finish(surface)
  })
}
function corridor(s) {
  at(s * 15.83, 0, 46, (-s * pi) / 2, () => {
    roof(26, 6.69, 4.057, 1.834)
    box(0, 1.768, -1.967, 25.75, 3.536, 0.22, 0xb48b64)
    obstacle(0, -1.967, 25.75, 0.22)
    box(0, 3.725, 0, 25.71, 0.453, 5.04, dark)
    for (let i = -4; i <= 4; i++) {
      pillar(i * 3, 2.312, 3.665, 0.139)
      bracket(i * 3, 3.431, 2.261)
      windowPane(i * 3, 1.843, -1.814, 2.48, 1.91, i % 2 ? 0x986139 : 0xcf8045)
      box(i * 3, 3.437, 0, 0.169, 0.217, 4.583, red)
    }
    shadow(0, 0, 17.43, 4.719)
  })
  for (let i = 0; i < 8; i++) obstacle(s * 14.52, 36 + i * 3, 0.38, 0.831)
  poemRow(s)
}
function booth(x, z, s, type) {
  at(x, 0, z, (-s * pi) / 2, () => {
    box(0, 0.762, 0, 3.216, 0.109, 1.037, timber)
    obstacle(0, -0.46, 3.45, 2)
    for (let j of [-1, 1]) {
      for (let k of [-1, 1])
        box(1.451 * j, 0.381, k * 0.42, 0.112, 0.762, 0.106, dark)
      cyl(j * 1.571, 1.446, -0.784, 0.05, 2.892, timber)
      beam(
        [1.574 * j, 2.838, -1.44],
        [1.574 * j, 2.623, 0.732],
        0.079,
        0.095,
        timber,
      )
      silk(1.343 * j, 2.061, 0.443, 0.214, type, 1.06)
    }
    box(0, 2.582, 0.455, 3.373, 0.114, 0.084, red)
    shade(0, 2.926, -1.334, 3.672, 2.143, [teal, red, 0xae6440, 0x637458][type])
    if (type === 0) {
      for (let j = -2; j <= 2; j++)
        for (let k = 0; k < 3; k++)
          box(
            j * 0.525,
            0.882 + k * 0.118,
            0.017,
            0.393,
            0.109,
            0.584,
            k % 2 ? 0xecd3a8 : 0x40526a,
          )
    } else if (type === 1) {
      for (let i = -2; i <= 2; i++)
        at(i * 0.532, 0.823, 0, 0, () =>
          lotus(0.207, i % 2 ? 0xd83a32 : 0xff9984),
        )
    } else if (type === 2) {
      for (let j = -4; j <= 4; j++)
        for (let i = 0; i < 3; i++)
          cyl(
            j * 0.309,
            0.927 + i * 0.18,
            0,
            0.103,
            0.576,
            pick([0x486b74, red, 0xb86436, 0xc0a058]),
            undefined,
            12,
            10,
            [pi / 2, 0, 0],
          )
    } else {
      for (let j = -2; j <= 2; j++) {
        cyl(j * 0.543, 0.869, 0, 0.231, 0.101, timber, 0.256)
        for (let i = 0; i < 19; i++)
          ball(
            j * 0.543 + 0.041 * Math.sqrt(i) * sin(i * 2.4),
            0.996 - i * 0.003,
            0.041 * Math.sqrt(i) * cos(i * 2.4),
            0.047,
            0.041,
            0.046,
            j % 2 ? 0xe48c34 : 0xb04326,
            2,
            null,
            7,
          )
      }
    }
    person(0, -0.893, 0, 'vendor', null, {
      festival: true,
      id: [9, 6, 3, 10][type],
    })
    person(0.825, 0.945, pi, 'buy', null, { festival: true })
    shadow(0, 0, 3, 1.71)
  })
}
export function temple() {
  // 池底留空，让水下镜像视点能看到灯与阁楼。
  for (const s of [-1, 1]) {
    box(0, -0.165, s * 56, 108, 0.33, 104, 0x908579, 8)
    box(s * 30.5, -0.165, 0, 47, 0.33, 8, 0x908579, 8)
  }
  gate()
  halls()
  for (let s of [-1, 1]) {
    tower(s * 22, 19, s === 1 ? 6 : 5)
    for (let [x, z] of [
      [24.4, 29.4],
      [21.3, 9.62],
      [10.5, -4.121],
      [14.44, 69.29],
      [15.342, 83.541],
      [8.24, 56.41],
    ])
      plum(x * s, z, s)
    corridor(s)
    box(s * 30, 2.033, 34, 0.71, 4.066, 112, 0xd5ac81)
    at(s * 30, 0, 34, pi / 2, () => roof(112, 2.744, 4.161, 0.987, tile, false))
    for (let i = 0; i < 18; i++) {
      box(s * 29.53, 1.967, i * 6 - 15, 0.281, 3.934, 0.276, red)
      silk(s * 29.231, 2.754, i * 6 - 15, 0.236, i % 6, 0.712)
    }
    for (let i = 0; i < 4; i++)
      booth(s * 9.32, 69.1 + 4.234 * i, s, (i + (s > 0 ? 2 : 0)) % 4)
    for (let i = 0; i < 5; i++) {
      const z = 68.5 + i * 4.8
      pillar(5.882 * s, z, 4.892, 0.088)
      for (let j = 0; j < 3; j++) {
        const h = 1.99 + j * 1.125
        silk(5.424 * s, h, z, 0.245, (j + i) % 6, 0.86)
        beam(
          [5.884 * s, h + 0.549, z],
          [5.424 * s, h + 0.549, z],
          0.046,
          0.041,
          timber,
        )
      }
      if (i < 4)
        festoon(
          [5.882 * s, 4.892, z],
          [5.882 * s, 4.892, z + 4.8],
          0.683,
          6,
          i,
          0.189,
        )
    }
    for (let i = 0; i < 6; i++) {
      const z = 7 + i * 10
      pillar(12 * s, z, 4.36, 0.105)
      if (i < 5)
        festoon([12 * s, 4.36, z], [12 * s, 4.36, z + 10], 0.637, 10, i)
      silk(12 * s, 3.284, z + 0.409, 0.272, 1, 1)
    }
    finish(surface)
  }
  for (let z of [-17, 90]) {
    box(0, 2, z, 62, 4, 0.524, 0xa27954)
    at(0, 0, z, 0, () => roof(62, 2.73, 4, 0.947, tile, false))
    for (let j = -12; j <= 12; j++)
      silk(
        j * 2.4,
        2.812,
        z - Math.sign(z) * 0.719,
        0.204,
        j % 2 ? 0 : 2,
        0.528,
      )
  }
  festoon([-5.882, 4.892, 82.9], [5.882, 4.892, 82.9], 1.034, 19, 0, 0.235)
}
