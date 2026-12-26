import {
  ball,
  cyl,
  ring,
  lathe,
  at,
  pi,
  rand,
  pick,
  light,
  vapor,
  box,
  beam,
  fine,
  patch,
  shadow,
} from './model.js'
import { vessel } from './people.js'
import { timber, brass, dark, shade } from './buildings.js'
const steel = 0x413937
function grains(x, y, z, r, n) {
  fine(() => {
    for (let j = 0; j < n; j++) {
      const a = j * 2.4 + rand(-0.2, 0.2),
        u = Math.sqrt(j / n) * r
      ball(
        x + Math.cos(a) * u,
        y + rand(0.001, 0.005),
        z + Math.sin(a) * u,
        0.0036,
        0.0026,
        0.008,
        pick([0xf4e7d2, 0xf1dfae, 0xffeed7]),
        2,
        [0, rand(0, pi), 0],
        5,
      )
    }
    for (let j = 0; j < n / 12; j++) {
      const a = rand(0, 6.28),
        u = rand(0, r)
      box(
        x + Math.cos(a) * u,
        y + 0.006,
        z + Math.sin(a) * u,
        0.004,
        0.002,
        0.014,
        0x769033,
        2,
        [0, a, 0.3],
      )
    }
  })
}
export function bowl(x, y, z, f) {
  at(x, y, z, 0, () => {
    cyl(0, 0.003, 0, 0.053, 0.006, 0x724326, 0.053, 10)
    vessel()
    cyl(0, 0.077, 0, 0.089, 0.007, f === 8 ? 0xb9792f : 0xd1be99, 0.089, 13, 28)
    if (f === 7)
      for (let i = 0; i < 11; i++)
        ball(
          Math.sin(i * 2.4) * 0.021 * Math.sqrt(i),
          0.086,
          Math.cos(i * 2.4) * 0.021 * Math.sqrt(i),
          0.018,
          0.016,
          0.018,
          0xfff0dd,
          13,
        )
    else if (f !== 8) grains(0, 0.08, 0, 0.08, 69)
  })
}
export function pot(x, z, f) {
  at(x, 0.86, z, 0, () => {
    cyl(0, 0.003, 0, 0.274, 0.006, 0x482b1c, 0.274, 10)
    cyl(0, 0.023, 0, 0.266, 0.041, steel, 0.261, 1, 24)
    // 留出进柴口，分层砌灶，内膛退进案面。
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 15; j++)
        at(0, 0.066 + i * 0.049, 0, 0.56 + j * 0.369, () =>
          box(
            0,
            0,
            0.228,
            0.09,
            0.046,
            0.063,
            pick([0x56433b, 0x734f3d, 0x635047]),
            1,
          ),
        )
    box(0, 0.109, 0.141, 0.209, 0.153, 0.031, 0x210f0c)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++) {
        const u = 0.039 * i + rand(-0.009, 0.009),
          v = 0.17 + j * 0.042
        ball(u, 0.057, v, 0.029, 0.014, 0.031, 0xf13c12, 3, null, 6)
        ball(
          u,
          0.068,
          v,
          0.025,
          0.018,
          0.025,
          pick([0x382122, 0x802b13, 0xab3615]),
          2,
          null,
          7,
        )
        if (rand() > 0.48)
          lathe(
            u,
            0.077,
            v,
            [
              [0.009, 0],
              [0.016, 0.021],
              [0.006, 0.045],
              [0, rand(0.055, 0.092)],
            ],
            pick([0xeb5119, 0xff9630]),
            3,
            7,
            0.67,
            [0, 0, rand(-0.48, 0.48)],
          )
      }
    for (let s of [-1, 1])
      beam(
        [s * 0.039, 0.073, 0.234],
        [s * 0.066, 0.03, 0.361],
        0.019,
        0.021,
        dark,
        0,
        true,
      )
    ring(0, 0.201, 0, 0.253, 0.016, steel)
    box(0, 0.184, 0.232, 0.241, 0.035, 0.064, steel)
    light(0, 0.12, 0.345, 0.203, 0.24)
    lathe(
      0,
      0.18,
      0,
      [
        [0.09, 0],
        [0.202, 0.026],
        [0.251, 0.093],
        [0.282, 0.168],
        [0.298, 0.184],
        [0.299, 0.197],
        [0.291, 0.204],
        [0.276, 0.194],
        [0.248, 0.125],
      ],
      steel,
      13,
      36,
    )
    lathe(
      0,
      0.38,
      0,
      [
        [0.283, -0.006],
        [0.295, -0.003],
        [0.296, 0.002],
        [0.284, 0.006],
      ],
      0x8d7061,
      13,
      36,
    )
    for (const s of [-1, 1])
      at(s * 0.276, 0.34, 0, 0, () => {
        for (const k of [-1, 1])
          beam(
            [0, 0, 0.053 * k],
            [0.078 * s, 0.038, 0.048 * k],
            0.013,
            0.011,
            steel,
            13,
            true,
          )
        beam(
          [0.078 * s, 0.038, -0.053],
          [0.078 * s, 0.038, 0.053],
          0.013,
          0.013,
          steel,
          13,
          true,
        )
      })
    cyl(0, 0.338, 0, 0.266, 0.01, f ? 0x853618 : 0xdbbc8c, 0.266, 13, 32)
    if (!f) grains(0, 0.343, 0, 0.25, 354)
    else
      for (let j = 0; j < 24; j++) {
        const u = 0.044 * Math.sqrt(j) * Math.cos(j * 2.4),
          v = 0.044 * Math.sqrt(j) * Math.sin(j * 2.4)
        ball(
          u,
          0.344,
          v,
          0.042,
          0.019,
          0.033,
          pick([0x7e321c, 0xaa542b, 0xbc7131]),
          13,
          null,
          8,
        )
        ball(u, 0.361, v, 0.027, 0.002, 0.005, 0xe6a059, 13)
      }
    for (let j = 0; j < 23; j++)
      at(0, 0.345, 0, j * 2.4, () =>
        ball(
          0,
          0,
          rand(0.211, 0.256),
          0.009,
          rand(0.004, 0.009),
          0.009,
          0xf8dfaf,
          13,
          null,
          7,
        ),
      )
    vapor(0, 0.372, 0, 0.83)
  })
}
export function dumplings(x, z, levels) {
  at(x, 0.861, z, 0, () => {
    for (let j = 0; j < levels; j++) {
      const y = j * 0.117
      cyl(0, y + 0.047, 0, 0.254, 0.094, 0xb47837, 0.254, 0, 28)
      for (let k = 0; k < 3; k++)
        ring(0, y + 0.008 + k * 0.051, 0, 0.255, 0.007, 0xdba966)
      fine(() => {
        for (let k = 0; k < 54; k++)
          at(0, y + 0.057, 0, (k * pi) / 27, () => {
            box(0, 0, 0.256, 0.008, 0.092, 0.004, k % 2 ? 0x936534 : 0xe5bc76)
            for (let q = -1; q <= 1; q++)
              box(
                0,
                q * 0.027,
                0.258 + ((k + q) % 2) * 0.003,
                0.03,
                0.018,
                0.003,
                0xdb9b56,
              )
          })
      })
    }
    const y = levels * 0.117
    for (let i = -8; i <= 8; i++)
      box(
        i * 0.027,
        y - 0.019,
        0,
        0.024,
        0.008,
        2 * Math.sqrt(0.236 ** 2 - (i * 0.027) ** 2),
        0xe9ac68,
      )
    for (let i = 0; i < 8; i++) {
      const u = 0.156 * Math.sin((i * pi * 2) / 7),
        v = i === 7 ? 0 : 0.156 * Math.cos((i * pi * 2) / 7)
      patch(
        32,
        10,
        (a, b) => {
          const t = a * pi * 2,
            w =
              Math.sin(b * pi) ** 0.55 *
              0.065 *
              (1 + 0.128 * Math.cos(t * 10 + b * 2.4) * b)
          return [
            u + w * Math.sin(t),
            y - 0.019 + 0.089 * b + 0.005 * Math.sin(t * 5) * b * b * (1 - b),
            v + w * Math.cos(t),
          ]
        },
        0xf7d098,
      )
      for (let j = 0; j < 10; j++)
        at(u, y, v, 0.628 * j, () => {
          ball(
            0.004,
            0.061,
            0.022,
            0.009,
            0.016,
            0.023,
            0xf9d6a6,
            2,
            [0.49, 0.27, 0.157],
            8,
          )
        })
      ball(u, y + 0.069, v, 0.011, 0.009, 0.011, 0xe6a768)
    }
    vapor(0, y + 0.06, 0, 0.73)
  })
}
export function stand(f, color, canopy) {
  const cart = [3, 7, 8, 9].includes(f),
    rack = [2, 4, 5].includes(f)
  if (cart) {
    box(0, 0.548, 0, 2.173, 0.506, 0.676, 0x893f27)
    for (let i = -7; i <= 7; i++)
      box(i * 0.146, 0.543, 0.347, 0.131, 0.442, 0.029, 0xb66132)
    for (const x of [-0.773, 0.773])
      at(x, 0.363, 0.372, 0, () => {
        for (let j = 0; j < 12; j++) {
          const a = (j * pi) / 6,
            b = a + pi / 6,
            p = (t) => [0.343 * Math.sin(t), 0.343 * Math.cos(t), 0]
          beam([0, 0, 0], p(a), 0.032, 0.038, timber)
          beam(p(a), p(b), 0.056, 0.048, dark)
        }
        ball(0, 0, 0.024, 0.067, 0.067, 0.048, brass)
      })
    for (const s of [-1, 1])
      box(s * 1.102, 0.409, -0.261, 0.081, 0.818, 0.08, dark)
  } else {
    box(0, 0.732, 0, 2.41, 0.121, 0.684, timber)
    for (const s of [-1, 1]) {
      for (const k of [-1, 1])
        box(s * 1.139, 0.417, k * 0.291, 0.107, 0.834, 0.103, dark)
      beam(
        [s * 1.139, 0.366, 0.283],
        [s * 0.807, 0.781, 0.283],
        0.065,
        0.063,
        timber,
      )
      shadow(s * 1.139, 0.291, 0.47, 0.36)
    }
    if (!rack)
      for (let j = 0; j < 12; j++)
        box(-1.025 + j * 0.186, 0.519, 0.317, 0.181, 0.441, 0.045, 0x784430)
    else box(0, 0.194, 0, 2.285, 0.056, 0.63, timber)
  }
  for (let j = -2; j <= 2; j++)
    box(
      0,
      0.818,
      j * 0.157,
      2.61,
      0.083,
      0.151,
      pick([0xba7a48, 0x98582c, 0xac6838]),
    )
  for (const z of [-0.37, 0.37]) box(0, 0.828, z, 2.64, 0.072, 0.039, 0x734024)
  if (cart) {
    cyl(0, 1.304, -0.941, 0.047, 2.608, timber)
    lathe(
      0,
      2.284,
      -0.744,
      [
        [1.62, 0],
        [1.59, 0.044],
        [1.3, 0.152],
        [0.45, 0.362],
        [0.042, 0.51],
      ],
      color,
      2,
      18,
      0.85,
    )
    for (let i = 0; i < 18; i++) {
      const a = (i * pi) / 9
      beam(
        [0, 2.68, -0.744],
        [1.62 * Math.cos(a), 2.285, -0.744 + 1.377 * Math.sin(a)],
        0.026,
        0.024,
        brass,
      )
    }
    box(0, 2.352, 0.428, 2.341, 0.048, 0.046, timber)
    for (let s of [-1, 1])
      beam([0, 2.403, -0.94], [s * 1.147, 2.351, 0.426], 0.052, 0.041, timber)
  } else {
    for (const s of [-1, 1]) {
      box(s * 1.22, 1.238, -0.64, 0.074, 2.476, 0.085, timber)
      beam([s * 1.22, 2.42, -0.94], [s * 1.22, 2.36, 0.65], 0.061, 0.08, timber)
      beam([s * 1.22, 1.833, -0.64], [s * 1.22, 2.38, 0.27], 0.061, 0.06, dark)
    }
    box(0, 2.328, 0.447, 2.72, 0.081, 0.086, dark)
    if (canopy && !rack) {
      shade(0, 2.68, -1.16, 2.91, 1.89, color)
      for (let j = -2; j <= 2; j++)
        beam(
          [j * 0.642, 2.672, -1.16],
          [j * 0.642, 2.479, 0.72],
          0.033,
          0.048,
          0xa57344,
        )
    }
    if (rack)
      for (const y of [1.042, 1.443, 1.839]) {
        box(-0.877, y, -0.529, 0.606, 0.044, 0.283, timber)
        for (let j = -1; j <= 1; j++)
          lathe(
            -0.88 + j * 0.179,
            y + 0.02,
            -0.516,
            [
              [0.049, 0],
              [0.077, 0.096],
              [0.078, 0.14],
              [0.046, 0.158],
              [0.038, 0.2],
              [0, 0.2],
            ],
            pick([0xb77342, 0x739285, 0x7e4a33]),
            13,
          )
      }
  }
}
