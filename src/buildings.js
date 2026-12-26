import {
  canvas,
  texture,
  box,
  ball,
  cyl,
  beam,
  ring,
  quad,
  lathe,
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
export const dark = 0x422822,
  timber = 0x865033,
  red = 0xa54228,
  brass = 0xd59d55
const tiles = 0x515465
const words = new Map(),
  atlas = canvas(2048)
const faceMap = texture(atlas)
export function script(
  text,
  x,
  y,
  z,
  w,
  h,
  paper = '#f0ce84',
  ink = '#482018',
  mode = 2,
  horizontal = false,
) {
  const key = [text, paper, ink, horizontal].join(',')
  if (!words.has(key)) {
    const id = words.size,
      a = (id % 16) * 128,
      b = Math.floor(id / 16) * 512
    if (id >= 64) throw Error('Sign atlas is full')
    const c = atlas
    c.save()
    if (horizontal) {
      c.translate(a, b + 512)
      c.rotate(-pi / 2)
    } else c.translate(a, b)
    const width = horizontal ? 512 : 128,
      height = horizontal ? 128 : 512
    c.fillStyle = paper
    c.fillRect(0, 0, width, height)
    c.strokeStyle = ink
    c.lineWidth = 3
    c.strokeRect(6, 7, width - 12, height - 14)
    c.lineWidth = 1
    c.strokeRect(10, 12, width - 20, height - 24)
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 94px STKaiti, KaiTi, "Songti SC", serif'
    const count = text.length
    for (let i = 0; i < count; i++) {
      const offset = 31 + (450 / count) * (i + 0.5)
      c.fillText(
        text[i],
        horizontal ? offset : 64,
        horizontal ? 66 : offset,
        Math.min(102, 440 / count),
      )
    }
    c.restore()
    words.set(key, [
      a / 2048,
      1 - b / 2048,
      (a + 128) / 2048,
      1 - (b + 512) / 2048,
    ])
  }
  const [l, t, r, b] = words.get(key)
  quad(
    [x - w / 2, y + h / 2, z],
    [x + w / 2, y + h / 2, z],
    [x + w / 2, y - h / 2, z],
    [x - w / 2, y - h / 2, z],
    0xffffff,
    mode,
    faceMap,
    horizontal ? [l, b, l, t, r, t, r, b] : [l, t, r, t, r, b, l, b],
  )
}
export function lantern(x, y, z, r = 0.19, type = 0, power = 1) {
  const h = r * (type === 1 ? 2.7 : 1.92)
  const body = [0xffb95f, 0xffdf92, 0xff642f, 0xffbd71][type]
  cyl(x, y + h * 0.7, z, 0.011, h * 0.6, dark)
  if (type === 1) cyl(x, y, z, r, h, body, r, 6, 6)
  else
    lathe(
      x,
      y,
      z,
      [
        [r * 0.51, -h * 0.5],
        [r * 0.84, -h * 0.37],
        [r, -h * 0.16],
        [r, h * 0.18],
        [r * 0.82, h * 0.38],
        [r * 0.51, h * 0.5],
      ],
      body,
      6,
      12,
    )
  for (const i of [-1, 1]) {
    cyl(
      x,
      y + i * h * 0.52,
      z,
      type === 1 ? r * 1.06 : r * 0.62,
      0.048,
      dark,
      undefined,
      0,
      8,
    )
    cyl(
      x,
      y + i * h * 0.45,
      z,
      type === 1 ? r * 1.03 : r * 0.71,
      0.018,
      red,
      undefined,
      0,
      10,
    )
  }
  fine(() => {
    for (let j = -2; j <= 2; j++)
      cyl(
        x,
        y + j * 0.136 * h,
        z,
        r * (1.013 - 0.022 * j * j),
        0.008,
        0xc26737,
        undefined,
        2,
        12,
      )
    if (type === 1)
      for (let i = 0; i < 6; i++)
        cyl(
          x + Math.cos((i * pi) / 3) * r,
          y,
          z + Math.sin((i * pi) / 3) * r,
          0.011,
          h,
          red,
          undefined,
          0,
          5,
        )
    cyl(x, y - h * 0.81, z, 0.026, r * 0.57, red, 0.015, 2, 7)
  })
  light(x, y, z, power, r * 4.2)
}
export function pole(x, z, angle = 0, r = 0.215) {
  at(x, 0, z, angle, () => {
    cyl(0, 0.14, 0, 0.19, 0.28, 0x978b7b, 0.15, 1, 8)
    cyl(0, 1.67, 0, 0.078, 2.92, timber, 0.055)
    beam([0, 2.92, -0.18], [0, 2.92, 0.92], 0.09, 0.08, dark)
    beam([0, 2.5, 0], [0, 2.92, 0.51], 0.07, 0.06, timber)
    for (let i = 0; i < 4; i++) cyl(0, 2.89 + i * 0.029, 0, 0.079, 0.018, brass)
    lantern(0, 2.38, 0.69, r, 1, 1.55)
    shadow(0, 0, 0.51, 0.51)
    obstacle(0, 0, 0.27, 0.27)
  })
}
// 两坡筒瓦屋面，端部略起翘，檐下逐层出挑。
export function roof(w, d, y, rise, skin = tiles, full = true) {
  const hw = w / 2,
    hd = d / 2
  const path = (x, t, side) => [
    x,
    y +
      rise * (1 - t) ** 1.65 +
      Math.pow(Math.abs(x / hw), 5) * 0.42 * (0.36 + t * 0.64),
    hd * t * side,
  ]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const a = hw * (i / 5 - 1),
        b = hw * ((i + 1) / 5 - 1)
      for (let j = 0; j < 5; j++)
        quad(
          path(a, j / 5, s),
          path(b, j / 5, s),
          path(b, (j + 1) / 5, s),
          path(a, (j + 1) / 5, s),
          skin,
          7,
        )
      const u = path(a, 1, s),
        v = path(b, 1, s)
      beam(
        [u[0], u[1] - 0.14, u[2]],
        [v[0], v[1] - 0.14, v[2]],
        0.19,
        0.2,
        dark,
      )
      beam(u, v, 0.14, 0.13, 0x788294, 7)
      beam(path(a, 0, s), path(b, 0, s), 0.23, 0.24, 0x707686, 7)
    }
    if (full)
      fine(() => {
        const count = Math.ceil(w / 0.235)
        for (let i = 0; i <= count; i++) {
          const x = -hw + (w * i) / count
          const col = pick([0x788393, 0x6b7180, 0x626d80])
          for (let j = 0; j < 4; j++)
            beam(
              path(x, j / 4, s),
              path(x, (j + 1) / 4, s),
              0.055,
              0.055,
              col,
              7,
              true,
            )
          const [a, b, c] = path(x, 1, s)
          if (s > 0) {
            cyl(a, b, c + 0.052, 0.042, 0.027, 0x536378, 0.042, 7, 10, [
              pi / 2,
              0,
              0,
            ])
            ball(a, b, c + 0.072, 0.02, 0.02, 0.017, 0x999795, 1, null, 6)
            beam(
              [x, b - 0.069, c],
              [x, b - 0.059, c - 1.23],
              0.069,
              0.077,
              0x734129,
            )
          }
          cyl(a, b, c, 0.073, 0.084, 0x969397, undefined, 7, 8, [pi / 2, 0, 0])
          beam(
            [x, b - 0.2, c],
            [x, b - 0.2, c - 0.69 * s],
            0.082,
            0.075,
            0xaf7650,
          )
        }
      })
    for (const side of [-1, 1]) {
      const x = hw * side
      for (let j = 0; j < 5; j++)
        beam(
          path(x, j / 5, s),
          path(x, (j + 1) / 5, s),
          0.17,
          0.19,
          0x767988,
          7,
        )
    }
    beam(
      [s * (hw - 0.26), y + rise + 0.09, 0],
      [s * hw, y + rise + 0.46, 0],
      0.26,
      0.25,
      skin,
      7,
    )
  }
}
export function bracket(x, y, z) {
  fine(() => {
    for (const s of [-1, 1]) {
      box(x + s * 0.329, y - 0.094, z + 0.236, 0.214, 0.117, 0.29, 0x536558)
      box(x + s * 0.329, y - 0.062, z + 0.251, 0.258, 0.038, 0.327, brass)
      box(x + s * 0.51, y + 0.099, z + 0.232, 0.172, 0.087, 0.222, 0x567471)
    }
    box(x, y - 0.137, z + 0.233, 0.171, 0.107, 0.663, red)
    box(x, y - 0.12, z + 0.571, 0.151, 0.091, 0.028, brass)
  })
  box(x, y - 0.29, z, 0.33, 0.18, 0.36, dark)
  for (const s of [-1, 1]) {
    beam(
      [x, y - 0.29, z],
      [x + s * 0.54, y + 0.07, z + 0.24],
      0.13,
      0.13,
      timber,
    )
    box(x + s * 0.39, y + 0.04, z + 0.22, 0.23, 0.13, 0.28, red)
  }
  box(x, y, z + 0.26, 1.12, 0.105, 0.16, dark)
  box(x, y + 0.02, z + 0.36, 0.17, 0.19, 0.78, timber)
  box(x, y + 0.16, z + 0.67, 0.27, 0.13, 0.26, dark)
}
export function windowPane(x, y, z, w, h, color) {
  box(x, y, z, w, h, 0.064, color, 9)
  for (let j = 0; j <= 4; j++)
    box(
      x + w * (j / 4 - 0.5),
      y,
      z + 0.04,
      j % 4 ? 0.028 : 0.065,
      h,
      0.066,
      dark,
    )
  for (let j = 0; j <= 4; j++)
    box(x, y + h * (j / 4 - 0.5), z + 0.042, w, 0.042, 0.064, timber)
  fine(() => {
    for (let j of [-1, 1])
      box(x, y + h * 0.36 * j, z + 0.05, w, 0.027, 0.066, dark)
  })
}
const curtains = [0x844134, 0x3c6168, 0xada178, 0x975738, 0x3d4e6f]
export function shade(x, y, z, w, depth, color) {
  for (let i = 0; i < 9; i++) {
    const a = x + w * (i / 9 - 0.5),
      b = a + w / 9
    const front = (u) => [u, y - 0.2 + 0.055 * Math.sin((u - x) * 3), z + depth]
    quad([a, y, z], [b, y, z], front(b), front(a), color, 4)
    const lower = (u) => [u, front(u)[1] - 0.2, z + depth + 0.038]
    quad(front(a), front(b), lower(b), lower(a), color, 4)
    beam(lower(a), lower(b), 0.02, 0.02, 0xd7ae6f)
  }
}
export function shop(x, z, angle, w, title, height, style, places = true) {
  at(x, 0, z, angle, () => {
    const half = w / 2,
      stories = height,
      front = pick([timber, 0x74402b, 0x6d3928, 0x995433])
    const awning = curtains[style % curtains.length]
    const plaster = pick([0xddc498, 0xa69983, 0xcca681, 0xc2b599])
    const glow = pick([0xffbe6c, 0xf7a052, 0xb37547, 0xffcf81])
    if (places && (z === 21 || z === 45 || z === 97)) {
      const direction = Math.sign(x)
      at(-direction * half, 0, -2.85, (-direction * pi) / 2, () => {
        for (let i = -2; i <= 2; i++) {
          box(i * 1.27, 1.52, 0.123, 0.135, 3.1, 0.155, front)
          if (i !== 0)
            windowPane(
              i * 1.24,
              1.71,
              0.15,
              0.97,
              1.42,
              i % 2 === 0 ? 0x906044 : glow,
            )
        }
        for (let yy of [0.17, 0.88, 2.48, 2.96])
          box(0, yy, 0.12, 5.84, 0.139, 0.24, dark)
        for (let i of [-1, 1]) {
          bracket(i * 2.32, 2.84, 0.117)
          lantern(i * 1.96, 2.16, 0.58, 0.201, 0, 1.26)
        }
        shade(0, 2.87, 0.18, 5.72, 0.783, awning)
        if (stories > 1) {
          for (let j = -1; j <= 1; j++)
            windowPane(j * 1.44, 4.8, 0.14, 1.22, 1.33, glow)
          for (let yy of [3.92, 5.63])
            box(0, yy, 0.195, 5.85, 0.152, 0.15, timber)
          for (let j = -2; j <= 2; j++)
            box(j * 1.29, 4.57, 0.157, 0.123, 2.96, 0.15, timber)
        }
      })
    }
    const grand = ['張家酒店', '王樓', '李四分茶'].includes(title)
    const h = 3.24
    box(0, 1.58, -5.9, w, 3.17, 0.18, plaster)
    box(0, 1.55, -6.2, w, 3.14, 0.3, dark)
    if (places) obstacle(0, -6.1, w, 0.64)
    for (let s of [-1, 1]) {
      box(s * (half - 0.09), 1.56, -2.83, 0.18, 3.16, 6, plaster)
      if (places) obstacle(s * (half - 0.09), -2.83, 0.18, 6)
      const width = half - 1.54,
        u = s * (half - width / 2)
      box(u, 0.47, 0, width, 0.94, 0.16, front)
      box(u, 0.12, 0, width, 0.22, 0.28, 0x76665e, 1)
      box(u, 0.91, 0, width, 0.11, 0.29, dark)
      if (places) obstacle(u, 0, width, 0.29)
      for (const offset of [-0.25, 0.25])
        windowPane(
          u + width * offset,
          1.73,
          0,
          width * 0.5,
          1.52,
          style % 3 ? glow : 0xb38c67,
        )
      for (let j = 0; j < 9; j++)
        box(u + (j / 8 - 0.5) * width, 0.53, 0.098, 0.032, 0.66, 0.047, dark)
      for (let p of [1.51, half - 0.17]) {
        cyl(s * p, 0.17, 0.19, 0.19, 0.34, 0x837871, 0.16, 1, 8)
        cyl(s * p, 1.67, 0.19, 0.128, 2.93, front, 0.108)
        bracket(s * p, 2.85, 0.17)
        if (places) obstacle(s * p, 0.19, 0.27, 0.34)
      }
      if (places) {
        box(s * (half - 1.27), 0.39, -2.1, 1.34, 0.78, 1.34, front)
        obstacle(s * (half - 1.27), -2.1, 1.34, 1.34)
        cyl(s * (half - 1.25), 0.91, -2, 0.16, 0.26, 0x986137, 0.127)
      }
    }
    if (places) {
      for (const s of [-1, 1]) {
        obstacle(1.376 * s, -0.637, 0.19, 1.29)
        obstacle(s * (half - 0.54), -4.24, 1.03, 2.44)
        at(1.38 * s, 0, -0.627, (pi * s) / 2, () => {
          box(0, 1.226, 0, 1.207, 2.452, 0.065, timber)
          for (let x of [-0.56, 0.56])
            box(x, 1.226, 0, 0.081, 2.45, 0.123, dark)
          for (let y of [0.134, 0.78, 2.341])
            box(0, y, 0, 1.19, 0.089, 0.133, dark)
          windowPane(0, 1.577, -0.043, 1.041, 1.36, 0x8c5c40)
          for (let i = -3; i <= 3; i++)
            box(i * 0.143, 1.596, -0.121, 0.027, 1.426, 0.057, dark)
          ball(-0.437, 0.953, -0.134, 0.045, 0.086, 0.028, brass)
        })
        for (const i of [1.67, 2.71])
          windowPane(i * s, 1.712, -5.601, 0.83, 1.34, 0x956342)
        for (const y of [0.54, 0.77])
          box(s * 2.17, y, -5.615, 2.2, 0.118, 0.145, dark)
        box(s * 2.23, 0.864, -5.363, 2.128, 0.078, 0.692, timber)
        obstacle(s * 2.23, -5.363, 2.128, 0.692)
        for (let j of [-1, 1])
          box(s * 2.23 + j * 0.934, 0.416, -5.116, 0.092, 0.832, 0.107, dark)
        for (let j = -2; j <= 2; j++) {
          const x = s * 2.23 + j * 0.384
          lathe(
            x,
            0.906,
            -5.319,
            [
              [0.079, 0],
              [0.135, 0.059],
              [0.151, 0.209],
              [0.107, 0.277],
              [0.068, 0.294],
              [0.071, 0.373],
              [0.001, 0.374],
            ],
            j % 2 ? 0x72482d : 0x6a8977,
            13,
          )
          cyl(x, 1.284, -5.319, 0.081, 0.044, 0x704327)
        }
        for (const j of [0, 1, 2])
          box(s * (2.054 + j * 0.383), 0.868, -2.62, 0.31, 0.17, 0.33, 0x895635)
      }
      for (let i = -3; i <= 3; i++)
        box(i, 2.883, -2.66, 0.153, 0.271, 5.89, front)
      for (let i = -3; i <= 3; i++)
        box(0, 2.902, -2.69 + i * 0.873, w, 0.112, 0.085, timber)
      light(0.34, 1.94, -1.143, 0.795, 0)
    }
    box(0, 2.83, 0.04, w, 0.61, 0.21, front)
    box(0, 3.04, 0.28, w, 0.19, 0.34, dark)
    box(0, 3.1, -2.69, w, 0.16, 6.06, dark)
    for (const s of [-1, 1]) {
      const top = stories === 1 ? 3.19 : 6.13
      quad(
        [s * (half - 0.1), top + 1.68, -2.83],
        [s * (half - 0.1), top, -5.83],
        [s * (half - 0.1), top - 0.28, -5.83],
        [s * (half - 0.1), top - 0.28, -2.83],
        plaster,
      )
      quad(
        [s * (half - 0.1), top + 1.68, -2.83],
        [s * (half - 0.1), top, 0.08],
        [s * (half - 0.1), top - 0.28, 0.08],
        [s * (half - 0.1), top - 0.28, -2.83],
        plaster,
      )
      if (places) {
        for (let i = 0; i < 4; i++)
          box(
            s * (half - 0.19),
            0.43 + i * 0.64,
            -3.15,
            0.14,
            0.093,
            5.63,
            timber,
          )
        for (let i = 0; i < 3; i++)
          box(
            s * (half - 0.54),
            0.83 + i * 0.59,
            -4.24,
            1.03,
            0.08,
            2.44,
            timber,
          )
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 3; i++)
            cyl(
              s * (half - 0.84),
              1.021 + i * 0.59,
              -5.14 + 0.36 * j,
              0.117,
              0.291,
              j % 2 ? 0x936245 : 0xc78542,
              0.082,
            )
      }
    }
    box(0, 1.41, -5.73, w, 0.12, 0.14, timber)
    for (let i = -2; i <= 2; i++)
      box((i * w) / 5, 1.56, -5.74, 0.13, 3.1, 0.16, dark)
    windowPane(0.01, 1.75, -5.6, 1.6, 1.45, glow)
    lantern(-0.4, 2.25, -3.39, 0.188, 0, 0.93)
    if (places) {
      shadow(0, 0, half * 1.39, 2.67, 0.96)
      shadow(0, -3, half * 1.45, 4.53, 0.98)
    }
    if (stories > 1) {
      at(0, 0, -2.76, 0, () => roof(w + 0.06, 8.42, 3.24, 1, tiles, false))
      const count = grand ? 5 : 4
      box(0, 4.65, -3, w - 0.05, 3, 5.94, plaster)
      for (let j = 0; j < count; j++) {
        const a = w * ((j + 0.5) / count - 0.5)
        windowPane(
          a,
          4.94,
          0.03,
          w / count - 0.17,
          1.63,
          rand() > 0.3 ? glow : 0x694e46,
        )
        box(a - (w / count) * 0.5 + 0.06, 4.64, 0.22, 0.145, 2.68, 0.18, dark)
        if (grand) bracket(a, 5.82, 0.22)
      }
      box(0, 3.58, 0.37, w, 0.17, 1.31, dark)
      for (let j = 0; j <= w * 3; j++)
        box(-half + j / 3, 3.94, 0.9, 0.06, 0.74, 0.08, front)
      for (let yy of [3.79, 4.25]) box(0, yy, 0.9, w, 0.115, 0.126, dark)
      box(0, 5.92, 0.19, w, 0.22, 0.29, dark)
      if (grand || style % 3 === 0)
        for (let s of [-1, 1])
          lantern(s * half * 0.65, 5.32, 0.93, 0.21, grand ? 2 : 0, 0.73)
    }
    at(0, 0, -2.83, 0, () =>
      roof(
        w + 0.12,
        8.44,
        stories === 1 ? h : 6.22,
        grand ? 2.05 : 1.65,
        pick([tiles, 0x454b5b, 0x505869]),
        places,
      ),
    )
    if (title) {
      box(0, 2.74, 0.5, 2.77, 0.69, 0.11, dark)
      script(title, 0, 2.74, 0.56, 2.63, 0.59, '#40221a', '#ffd88a', 9, true)
      if (places && x > 0)
        mark(
          0,
          0.3,
          title,
          '街东铺序可见《东京梦华录》卷二。铺面、字号写法与进深系设计推定。',
          '街铺 · 形制类比',
        )
    }
    if (style % 3 === 0 && !grand)
      shade(-half * 0.58, 2.54, 0.31, half, 1.22, awning)
    if (style % 2 === 0 || grand) {
      box(half - 0.42, 3.01, 1.25, 0.105, 0.085, 2.39, dark)
      at(half - 0.4, 0, 1.97, pi / 2, () =>
        script(
          title || ['茶湯', '香餅', '酒', '果子'][style % 4],
          0,
          2.07,
          0,
          0.62,
          1.74,
          style % 3 ? '#e7bc76' : '#703329',
          style % 3 ? '#351a12' : '#f6cd88',
          4,
        ),
      )
    }
    if (grand) {
      for (let s of [-1, 1]) {
        cyl(2.13 * s, 1.83, 2.17, 0.127, 3.66, red)
        obstacle(2.13 * s, 2.17, 0.28, 0.28)
        bracket(2.13 * s, 3.32, 2)
        lantern(1.82 * s, 2.79, 2.52, 0.24, 1, 1.58)
        for (let j = 0; j < 6; j++) {
          const x1 = (2.1 * s * j) / 6,
            x2 = (2.1 * s * (j + 1)) / 6
          const y1 = 3.65 - 0.4 * Math.sin((pi * j) / 6),
            y2 = 3.65 - 0.4 * Math.sin((pi * (j + 1)) / 6)
          quad(
            [x1, y1, 2.44],
            [x2, y2, 2.44],
            [x2, y2 - 0.265, 2.44],
            [x1, y1 - 0.265, 2.44],
            red,
            4,
          )
          beam(
            [x1, y1 - 0.245, 2.44],
            [x2, y2 - 0.245, 2.44],
            0.042,
            0.04,
            brass,
          )
        }
      }
      at(0, 0, 2.1, 0, () => roof(5.4, 2, 3.74, 0.83, tiles))
      box(0, 3.27, 2.7, 1.42, 0.53, 0.11, dark)
      script(
        title === '張家酒店' ? '酒' : title === '王樓' ? '山洞' : '茶',
        0,
        3.27,
        2.77,
        1.4,
        0.5,
        '#331c18',
        '#ffd37d',
        9,
        true,
      )
    } else
      lantern(1.24, 2.13, 0.72, rand(0.15, 0.203), pick([0, 0, 1, 2, 3]), 1.38)
  })
}
