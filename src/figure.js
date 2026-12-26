import { pi, patch, ball, beam, ring, at } from './model.js'
const { sin, cos, abs, exp, pow } = Math
const silk = 12
export const mix = (c, d, t) =>
  [16, 8, 0].reduce(
    (a, i) =>
      a + (Math.round(((c >> i) & 255) * (1 - t) + ((d >> i) & 255) * t) << i),
    0,
  )
// 从下向上穿过衣片，按纵向褶与斜向牵引调整断面。
export function drape(rows, col, count = 26, folds = 8, effect = silk) {
  patch(
    count,
    rows.length - 1,
    (u, v, i, j) => {
      const [y, w, d, z = 0, f = 0, x = 0, c = col] = rows[j],
        a = u * 2 * pi - pi
      const k =
        f * (sin(a * folds + v * 1.8) + 0.46 * sin(a * (folds - 3) - v * 3))
      return [
        x + sin(a) * (w + k),
        y + f * 0.65 * sin(a * 3 + v * 5),
        z + cos(a) * (d + k),
        c,
      ]
    },
    col,
    effect,
  )
}
function stroke(points, r, c, e = 2) {
  for (let i = 1; i < points.length; i++)
    beam(points[i - 1], points[i], r, r * 0.94, c, e, true)
}

export function clothes(c, hem, trim, belt, cook, woman, festive) {
  // 交领沿前胸展开，压边与里襟分层，腰下另裁围裳。
  const top = [
    [0.976, 0.163, 0.117],
    [1.028, 0.17, 0.122],
    [1.042, 0.177, 0.13],
    [1.058, 0.18, 0.134],
    [1.076, 0.176, 0.129],
    [1.107, 0.179, 0.132],
    [1.16, 0.185, 0.135],
    [1.214, 0.193, 0.141],
    [1.27, 0.196, 0.138],
    [1.306, 0.203, 0.131],
    [1.341, 0.202, 0.12],
    [1.37, 0.186, 0.11],
    [1.393, 0.135, 0.092],
    [1.41, 0.087, 0.076],
    [1.417, 0.065, 0.067],
    [1.417, 0.027, 0.024],
  ]
  const lapel = mix(trim, 0xe3d6b8, 0.63)
  patch(
    96,
    top.length - 1,
    (u, v, i, j) => {
      const [y, w, d] = top[j],
        t = 2 * pi * (u - 0.5)
      const tension = sin(v * pi) ** 2
      const ridge =
        0.005 * tension * (sin(9 * t + 6 * v) + 0.55 * sin(16 * t - 7 * v)) +
        0.004 * sin(6 * t + v * 18) * exp(-((v - 0.2) ** 2) * 100)
      const x = (w + ridge) * sin(t)
      const yoke = 0.019 * (x / 0.19) ** 2 * exp(-((v - 0.76) ** 2) * 32)
      const z = (d + ridge) * cos(t)
      const center = cos(t) > 0.25 && y > 1.278 + 1.69 * abs(x)
      return [
        x,
        y - yoke,
        z,
        center ? lapel : mix(c, 0x18131b, Math.max(0, -ridge * 16)),
      ]
    },
    c,
    silk,
  )
  const flare = woman ? 0.296 : cook ? 0.235 : 0.268
  const rows = [
    [hem, flare - 0.006, 0.234, 0, 0.014, 0, belt],
    [hem + 0.009, flare, 0.237, 0, 0.015, 0, belt],
    [hem + 0.017, flare, 0.237, 0, 0.015, 0, trim],
    [hem + 0.024, flare, 0.237, 0, 0.015, 0, belt],
    [hem + 0.037, flare - 0.003, 0.235, 0, 0.015],
    [hem + 0.075, flare - 0.008, 0.226, 0, 0.014],
    [0.58, flare - 0.022, 0.205, 0, 0.012],
    [0.696, 0.222, 0.177, 0, 0.01],
    [0.79, 0.205, 0.155, 0, 0.009],
    [0.868, 0.19, 0.142, 0, 0.007],
    [0.921, 0.185, 0.138, 0, 0.005],
    [0.968, 0.174, 0.129, 0, 0.004],
    [1.015, 0.163, 0.118],
  ]
  drape(rows, woman && !cook ? mix(belt, c, 0.44) : c, 60, woman ? 16 : 11)
  // 颈根包边随肩坡翻折，后片合到颈后，前襟用弧长方向的平滑插值。
  drape(
    [
      [1.397, 0.082, 0.072],
      [1.421, 0.078, 0.074],
      [1.43, 0.071, 0.067],
      [1.43, 0.048, 0.045],
      [1.415, 0.043, 0.041],
    ],
    lapel,
    38,
  )
  for (const s of [-1, 1]) {
    const path = [
      [0.007, 1.412, -0.069],
      [0.051, 1.425, -0.054],
      [0.071, 1.431, -0.021],
      [0.074, 1.426, 0.021],
      [0.071, 1.407, 0.066],
      [0.062, 1.383, 0.102],
      [0.034, 1.339, 0.132],
      [0, 1.289, 0.15],
      ...(s > 0
        ? [
            [-0.057, 1.214, 0.147],
            [-0.116, 1.137, 0.118],
            [-0.149, 1.071, 0.084],
            [-0.158, 1.003, 0.047],
          ]
        : [[-0.015, 1.266, 0.146]]),
    ]
    const trimColor = festive ? mix(c, trim, 0.56) : mix(c, trim, 0.35)
    const shades = [
      belt,
      belt,
      trim,
      trim,
      trimColor,
      trimColor,
      mix(trimColor, c, 0.18),
      trimColor,
      trim,
      lapel,
      lapel,
      lapel,
      belt,
    ]
    patch(
      12,
      (path.length - 1) * 3,
      (u, v, i, j) => {
        const span = v * (path.length - 1)
        const n = Math.min(path.length - 2, Math.floor(span)),
          t = span - n
        function sample(k) {
          const a = path[Math.max(0, n - 1)][k],
            b = path[n][k],
            c = path[n + 1][k],
            d = path[Math.min(path.length - 1, n + 2)][k]
          return (
            b +
            0.5 *
              t *
              (c -
                a +
                t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) - a + d)))
          )
        }
        const e = Math.min(1, span / 3)
        const width = 0.048 * (u - 0.5),
          loft = 0.003 * sin(u * pi) + 0.003 * (i > 0 && i < 12)
        return [
          (sample(0) + width * e) * s,
          sample(1) - width * (0.68 + 0.28 * (1 - e)) + loft,
          sample(2) +
            loft +
            (s > 0 ? 0.006 : 0) -
            0.008 * abs(u - 0.5) -
            0.007 * exp(-((span - 4) ** 2) * 0.81),
          shades[i],
        ]
      },
      trim,
      silk,
    )
  }
  drape(
    [
      [0.952, 0.182, 0.145],
      [0.965, 0.185, 0.148],
      [1.017, 0.182, 0.141],
      [1.029, 0.175, 0.135],
    ],
    belt,
  )
  ring(0, 1.013, 0, 0.18, 0.004, trim, silk, 0.79)
  ball(-0.087, 0.984, 0.131, 0.035, 0.022, 0.013, festive ? 0xffca67 : trim)
  for (const s of [-1, 1])
    beam(
      [-0.093, 0.99, 0.13],
      [-0.1 + s * 0.04, 0.771 + s * 0.058, 0.157],
      0.02,
      0.012,
      belt,
      silk,
    )
  for (let s of [-1, 1]) {
    ball(-0.113, 0.982, 0.122, 0.022, 0.016, 0.014, belt)
    stroke(
      [
        [-0.098, 0.981, 0.139],
        [-0.114, 0.934, 0.147],
        [-0.106, 0.873, 0.166],
        [-0.123, 0.842, 0.169],
      ],
      0.005,
      trim,
      silk,
    )
    if (!cook) ball(-0.132, 0.831, 0.177, 0.018, 0.022, 0.007, 0x8a9b72, 13)
  }
  if (cook)
    patch(
      23,
      9,
      (u, v, i, j) => {
        const a = (u - 0.5) * 1.94
        return [
          sin(a) * (0.266 - 0.065 * v),
          0.426 + 0.551 * v + 0.018 * sin(u * 3.9),
          0.026 + cos(a) * (0.247 - 0.105 * v) + 0.008 * sin(27 * u + v * 2),
          i === 1 || i === 22 || j === 1 ? belt : 0xd6bc92,
        ]
      },
      trim,
      silk,
    )
  if (festive)
    for (let i = -6; i <= 6; i++)
      at(0, hem + 0.07, 0, i * 0.22, () => {
        ball(
          0,
          0,
          0.244 + 0.008 * abs(sin(i * 0.22)),
          0.011,
          0.017,
          0.004,
          trim,
          2,
          [0, 0, 0.48],
          6,
        )
      })
}
export function shoe() {
  for (const [y, h, c] of [
    [0.012, 0.012, 0xa3896e],
    [0.036, 0.026, 0x32242a],
    [0.064, 0.029, 0x332c31],
  ])
    ball(0, y, 0.042, 0.059, h, 0.13, c, 2, [0, 0, 0], 14)
  ball(0, 0.067, -0.022, 0.06, 0.046, 0.07, 0x413437)
  for (let i = 0; i < 3; i++)
    beam(
      [-0.043, 0.084, 0.053 + i * 0.012],
      [0.043, 0.084, 0.053 + i * 0.012],
      0.005,
      0.004,
      0x8e7262,
    )
}
