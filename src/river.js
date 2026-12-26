import {
  canvas,
  patch,
  ring,
  lathe,
  texture,
  box,
  ball,
  cyl,
  beam,
  quad,
  at,
  pi,
  rand,
  pick,
  light,
  shadow,
  fine,
  obstacle,
  mark,
} from './model.js'
import { roof, pole, lantern, timber, dark, red } from './buildings.js'
import { scale } from './walk.js'
// 在石面上以亮沿、暗沿与细线描出浅浮雕。图样据文字描述原创，不是拓片。
function carving() {
  const c = canvas(1536, 720)
  c.scale(2, 2)
  c.fillStyle = '#817e76'
  c.fillRect(0, 0, 768, 360)
  function cut(shape, fill = '#bbb39b', width = 3.7) {
    const d = new Path2D(shape)
    c.lineWidth = width
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.save()
    c.translate(1, 3)
    c.strokeStyle = '#463e35'
    c.stroke(d)
    c.restore()
    c.strokeStyle = '#ded0b1'
    c.stroke(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(d)
    }
    c.strokeStyle = '#61594e'
    c.lineWidth = width * 0.34
    c.stroke(d)
  }
  const line = (d) => cut(d, null, 2.5)
  for (let i = 0; i < 18; i++) {
    c.save()
    c.translate(
      (i % 6) * 138 + rand(-18, 32),
      [49, 170, 300][Math.floor(i / 6)] + rand(-20, 15),
    )
    c.scale(i % 2 ? -1 : 1, 1)
    cut(
      'M-116 38 Q-46 25 -40 5 Q-28 -13 -10 -10 C-8 -51 53 -37 46 -8 C86 -14 80 33 41 21 Q58 18 52 6 Q45 -7 37 8 Q30 29 -6 24 Z',
      '#999589',
    )
    line('M-76 30 Q-27 20 -19 4 Q-7 -5 7 4 C29 22 44 -22 23 -20 Q8 -18 20 -7')
    c.restore()
  }
  cut(
    'M313 180 Q298 162 283 175 Q266 192 230 213 L202 210 L192 197 L160 194 L184 214 L210 229 L254 225 Q288 224 321 210 Z',
  )
  cut(
    'M440 204 Q480 226 495 190 L523 155 L532 167 L545 158 L554 127 L527 138 L499 147 L468 177 L420 158 Z',
  )
  cut(
    'M303 155 C261 129 296 63 229 91 C178 113 176 27 125 67 C171 29 189 53 210 54 C282 51 301 77 290 123 Q305 84 326 100 L321 165 Z',
  )
  line(
    'M306 150 C260 115 290 69 233 79 Q193 84 182 63 M266 99 Q229 134 187 89 Q233 108 238 97',
  )
  cut(
    'M289 209 C237 128 338 117 378 138 Q413 149 432 118 L443 78 L461 51 L483 49 L520 84 L523 101 L510 111 L476 99 Q471 116 480 143 C505 220 429 233 378 215 Q339 204 330 228 L311 255 L286 262 L278 275 L227 286 L246 263 L264 263 L279 246 L293 243 Q309 233 310 218 Z',
  )
  cut(
    'M432 122 Q420 104 380 116 L405 94 L380 79 Q425 91 426 63 L412 39 L455 60 L467 39 L462 74 L448 93 L448 126 Z',
    '#aca18b',
  )
  cut('M471 57 L456 17 L467 29 L482 36 L487 60 Z')
  cut(
    'M435 188 Q458 158 487 192 L507 214 L543 219 L566 208 L583 224 L550 240 L534 234 L498 238 L459 218 Q433 222 424 207',
  )
  line(
    'M474 75 Q483 65 494 79 Q478 87 474 75 M515 93 L511 90 M514 102 L493 93 M469 94 Q445 99 477 148 M462 150 Q437 124 419 161 Q402 191 430 201 M405 208 Q381 196 358 202 M302 207 Q268 167 316 154 Q356 156 335 199 M314 212 Q347 183 322 171 M435 82 L415 104 M431 77 L416 83 M444 61 L446 79',
  )
  for (let i = 0; i < 2; i++) {
    c.save()
    c.translate(i ? 638 : 92, i ? 105 : 182)
    c.scale(0.82, 0.82)
    cut(
      'M-12 0 Q-31 -62 -84 -119 Q-22 -107 1 -46 Q35 -84 73 -97 L49 -57 L68 -66 L34 -23 L44 -23 L18 0 Q30 18 63 1 Q85 -11 92 3 L127 11 L90 15 Q66 10 48 25 Q19 48 -29 20 L-61 22 L-40 11 L-54 2 Z',
    )
    line(
      'M-27 14 L-110 54 M-24 19 L-96 63 M-17 -13 L-55 -87 M-5 -21 L-25 -76 M7 -12 L39 -64 M15 -8 L42 -42 M84 5 L85 6',
    )
    c.restore()
  }
  for (let j = 0; j < 16; j++) {
    const y = 22.5 * j
    c.fillStyle = 'rgba(38,32,28,.55)'
    c.fillRect(0, y, 768, 1.45)
    c.fillStyle = 'rgba(253,241,214,.28)'
    c.fillRect(0, y + 1.45, 768, 0.9)
    for (let x = rand(0, 100); x < 768; x += rand(98, 167)) {
      c.fillStyle = 'rgba(36,31,23,.61)'
      c.fillRect(x, y, 1.3, 22.5)
      c.fillStyle = 'rgba(29,21,14,' + rand(0, 0.11) + ')'
      c.fillRect(x, y, 104, 22)
    }
  }
  return texture(c)
}
const stone = 0x9e9e99
function rail(length) {
  const count = Math.round(length / 2),
    l = length / count
  for (let j = 0; j <= count; j++) {
    const x = -length / 2 + l * j
    box(x, 0.47, 0, 0.238, 0.94, 0.23, stone, 1)
    box(x, 0.91, 0, 0.277, 0.092, 0.268, 0xc3b9a8, 1)
    cyl(x, 1.02, 0, 0.118, 0.165, 0xaba69c, 0.08, 1, 8)
    lathe(
      x,
      1.019,
      0,
      [
        [0.076, 0],
        [0.104, 0.055],
        [0.082, 0.086],
        [0.102, 0.107],
        [0.067, 0.147],
        [0.021, 0.166],
        [0, 0.169],
      ],
      stone,
      1,
    )
    fine(() => {
      for (let j = 0; j < 9; j++)
        at(x, 1.108, 0, (2 * pi * j) / 9, () =>
          ball(0, 0, 0.083, 0.031, 0.064, 0.026, 0xb5b3ac, 1, [0.28, 0, 0], 7),
        )
      for (let y of [0.192, 0.254, 0.781, 1.044])
        ring(x, y, 0, y > 1 ? 0.107 : 0.143, 0.009, 0x98948c, 1)
    })
    shadow(x, 0, 0.48, 0.41)
    if (j < count) {
      box(x + l / 2, 0.12, 0, l, 0.24, 0.26, stone, 1)
      box(x + l / 2, 0.49, 0, l - 0.13, 0.47, 0.107, 0x93938d, 1)
      box(x + l / 2, 0.776, 0, l, 0.144, 0.185, 0xb1b1a4, 1)
      for (const side of [-1, 1])
        fine(() => {
          box(
            x + l / 2,
            0.49,
            side * 0.053,
            l - 0.48,
            0.303,
            0.049,
            0x777c7b,
            1,
          )
          for (let m = -2; m <= 2; m++)
            at(
              x + l / 2 + m * 0.228,
              0.49,
              0.095 * side,
              side > 0 ? 0 : pi,
              () => {
                for (let n = -2; n <= 2; n++)
                  ball(
                    0.035 * n,
                    0,
                    0.008,
                    0.024,
                    0.101 - 0.013 * Math.abs(n),
                    0.026,
                    0xa5a5a1,
                    1,
                    [0, 0, -n * 0.36],
                    7,
                  )
                ball(0, -0.058, 0.031, 0.05, 0.028, 0.021, 0xc1baa7, 1)
              },
            )
        })
    }
  }
}
export function river() {
  const relief = carving(),
    { water, wall, height, bank, bridge } = scale
  for (const side of [-1, 1]) {
    box(0, -0.15, side * 60, 200, 0.3, 96, 0xa29383, 8)
    if (side > 0) box(0, -0.15, 138, 200, 0.3, 60, 0xa29383, 8)
    box(0, -height / 2, side * (bank + 0.23), 190, height, 0.46, 0x756e63, 1)
    for (let n = 0; n < 3; n++) {
      const l = bridge + (wall * n) / 3,
        r = l + wall / 3,
        z = side * (bank - 0.046)
      // 灰度取样改变实际进深，阴刻、阳刻在侧光下产生不同的法线。
      const c = canvas(256, 120)
      c.drawImage(relief.image, 0, 0, 256, 120)
      const gray = c.getImageData(0, 0, 256, 120).data
      at(l, 0, z, 0, () =>
        patch(
          255,
          119,
          (u, v, i, j) => {
            const h = (gray[((119 - j) * 256 + i) * 4] - 118) / 110
            return [
              (r - l) * u,
              (v - 1) * scale.relief,
              -side * (0.026 + 0.085 * h),
            ]
          },
          0xedebe6,
          1,
          relief,
        ),
      )
      for (let j = 0; j < 16; j++)
        box(
          (l + r) / 2,
          -0.20625 * j,
          z - side * 0.008,
          r - l,
          0.012,
          0.027,
          0x615d58,
          1,
        )
      light((l + r) / 2, -1, z - side * 1.92, 1.63, 0)
    }
    for (let i = 0; i < 8; i++)
      for (let j = -12; j <= 12; j++) {
        if (j >= 1 && j <= 7) continue
        box(
          7 + j * 3.4,
          -0.2475 - i * 0.495,
          side * (bank - 0.02),
          3.38,
          0.482,
          0.09,
          pick([0x7c7970, 0x8d8374, 0x777471]),
          1,
        )
      }
    at(8.8 * side, 0, 0, pi / 2, () => rail(24))
    for (let s of [-1, 1]) {
      at(s * 30, 0, side * 12.14, 0, () => rail(42))
      for (let x of [10.9, 18.6, 26.3, 34.1])
        pole(x * s, 13.14 * side, side === 1 ? pi : 0, 0.189)
      for (let z of [-10, -2, 7.8, 11.8])
        pole(8.57 * side, z, side === 1 ? -pi / 2 : pi / 2, 0.205)
    }
    for (let z = -9; z <= 9; z += 3)
      for (let i = 0; i < 4; i++) {
        const x = (1.25 + i * 2.36) * side
        cyl(x, -2.4, z, 0.426, 3.86, stone, 0.38, 1, 8)
        box(x, -0.85, z, 1.04, 0.46, 1.15, stone, 1)
        box(x, -0.64, z, 2.42, 0.39, 0.96, 0x7e8381, 1)
      }
    for (let z = -11.25; z < 12; z += 1.5)
      box(side * 8.86, -0.32, z, 0.47, 0.61, 1.483, stone, 1)
    // 北岸双阙为远景，形制、层高推定。
    at(11 * side, 0, -21, 0, () => {
      box(0, 1.81, 0, 7, 3.62, 6, 0x847572, 1)
      for (let j = 0; j < 9; j++) {
        for (let i = -2; i <= 2; i++)
          box(
            i * 1.374,
            0.21 + 0.4 * j,
            3,
            1.36,
            0.384,
            0.1,
            pick([0x847572, 0x726362, 0x837371]),
            1,
          )
      }
      for (let i of [-1, 1]) {
        box(i * 3.29, 1.8, 3.11, 0.36, 3.6, 0.41, 0x9b8e76, 1)
        lantern(i * 2.73, 2.18, 3.53, 0.223, 1, 1.25)
      }
      for (let j of [0.19, 3.34, 3.64])
        box(0, j, 0, 7.33, 0.22, 6.5, 0x908474, 1)
      for (let i = -7; i <= 7; i++)
        box(i * 0.44, 4.02, 3.19, 0.094, 0.73, 0.13, 0x9d5231)
      box(0, 4.31, 3.19, 6.45, 0.12, 0.16, dark)
      for (let j = 0; j < 2; j++) {
        const y = 3.65 + j * 3.27
        box(0, y + 1.5, 0, 5.5 - j * 0.7, 3.1, 4.6, red)
        for (let k = -2; k <= 2; k++) {
          box(k * 1.04, y + 1.53, 2.37, 0.87, 1.53, 0.15, 0xf0945a, 9)
          box(k * 1.04 + 0.49, y + 1.53, 2.52, 0.136, 2.88, 0.15, dark)
          for (let i = -1; i <= 1; i++)
            box(k * 1.04 + i * 0.205, y + 1.56, 2.48, 0.043, 1.69, 0.048, dark)
        }
        roof(8.7 - j, 7.6 - j, y + 2.94, 1.83)
        for (let k of [-1, 1]) lantern(k * 2.94, y + 2, 2.76, 0.25, 1, 0.8)
      }
    })
  }
  box(0, -0.246, 0, 18, 0.49, 24, 0x96918b, 8)
  // 西侧两艘浅船停泊于桥外。
  for (let s of [-1, 1])
    at(-17, water + 0.14, s * 8.3, 0.08 * s, () => {
      box(0, 0, 0, 6, 0.33, 1.47, timber)
      for (let k of [-1, 1]) {
        box(0, 0.18, k * 0.81, 6.2, 0.37, 0.12, dark)
        box(k * 3.22, 0.18, 0, 0.66, 0.25, 1.67, timber, 0, [0, 0, k * 0.4])
      }
      beam([-2, 0, 0], [2.47, 1.27, 0], 0.096, 0.09, 0xb18051)
      lantern(1.73, 0.62, 0.57, 0.139, 0, 0.87)
    })
}
let leaves
function foliage() {
  const c = canvas(512)
  for (let i = 0; i < 47; i++) {
    let x = rand(0, 512),
      y = rand(0, 169),
      delta = rand(-42, 57),
      length = rand(130, 351)
    c.strokeStyle = '#4a4a30'
    c.lineWidth = 1.4
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo(x + delta * 2, y + 70, x + delta, y + length)
    c.stroke()
    const color = pick([
      '#799243',
      '#62713c',
      '#8b9a56',
      '#607441',
      '#6a8341',
      '#3f6444',
    ])
    for (let j = 0; j < 21; j++) {
      const t = j / 21,
        f = x + delta * (4 * t - 3 * t * t),
        g = y + length * t,
        s = j % 2 ? 1 : -1
      c.fillStyle = color
      c.beginPath()
      c.moveTo(f, g)
      c.quadraticCurveTo(f + s * 18, g + 11, f + s * 16, g + 40)
      c.quadraticCurveTo(f + s * 8, g + 22, f, g)
      c.fill()
    }
  }
  return texture(c)
}
export function tree(x, z, h = 4.2) {
  if (!leaves) leaves = foliage()
  at(x, 0, z, rand(-1, 1), () => {
    obstacle(0, 0, 0.6, 0.6)
    shadow(0, 0, 2.65, 2.45)
    beam([0, 0, 0], [0.22, h * 0.55, 0], 0.27, 0.174, dark, 0, true)
    for (let j = 0; j < 12; j++) {
      const a = j * 2.36,
        d = rand(0.79, 2.32),
        u = Math.cos(a) * d,
        v = Math.sin(a) * d,
        y = h + rand(-0.6, 1.72)
      beam(
        [0.2, h * 0.47, 0],
        [u * 0.55, y - 0.6, v * 0.55],
        0.141,
        0.068,
        dark,
        0,
        true,
      )
      beam([u * 0.55, y - 0.6, v * 0.55], [u, y, v], 0.072, 0.02, dark, 0, true)
      for (let k = 0; k < 5; k++)
        at(
          u + rand(-0.43, 0.43),
          y + rand(-0.67, 0.47),
          v + rand(-0.42, 0.42),
          a + k * 1.45,
          () => {
            const l = rand(0.88, 2.11),
              w = rand(0.46, 1.09)
            quad(
              [-w, 0.28, 0],
              [w, 0.65, 0.3],
              [w, -l, 0.71],
              [-w, -l - 0.37, 0.58],
              0xffffff,
              5,
              leaves,
            )
          },
        )
    }
  })
}
