import * as T from 'three'
import {
  scene,
  at,
  loc,
  pi,
  ball,
  cyl,
  beam,
  box,
  lathe,
  quad,
  patch,
  light,
  moving,
  finish,
  canvas,
  texture,
  targets,
} from './model.js'
import { surface } from './render.js'
import { red, dark, brass, timber } from './buildings.js'
const { sin, cos } = Math
const palette = [0xffcd75, 0xff8350, 0x90dfc7, 0xffdda2, 0xf75848, 0xf4ac7b]
const lamps = new Map()
export function tassel(x, y, z, l, c = red) {
  at(x, y, z, 0, () => {
    cyl(0, -0.14 * l, 0, 0.008, l * 0.28, brass)
    ball(0, -0.3 * l, 0, 0.079 * l, 0.086 * l, 0.079 * l, brass, 13, null, 7)
    lathe(
      0,
      0,
      0,
      [
        [0.101 * l, -l],
        [0.064 * l, -l * 0.52],
        [0.03 * l, -l * 0.44],
        [0.051 * l, -l * 0.39],
        [0, -l * 0.33],
      ],
      c,
      12,
      9,
    )
    for (let i = 0; i < 6; i++)
      at(0, 0, 0, (i * pi) / 3, () =>
        beam(
          [0, -l * 0.48, 0.052 * l],
          [0, -l, 0.104 * l],
          0.004,
          0.004,
          0xeea14f,
        ),
      )
  })
}
// 同一小区、同类形的彩灯共享一份几何与一次绘制。
export function silk(x, y, z, r, type = 0, power = 0.45) {
  const p = loc(x, y, z),
    key = [type, Math.floor(p[0] / 18), Math.floor(p[2] / 18)].join('/')
  if (!lamps.has(key)) lamps.set(key, { type, places: [] })
  lamps.get(key).places.push([...p, r])
  light(x, y, z, power, r * 2.59, palette[type])
}
function silkShape(type) {
  const color = palette[type],
    polygon = type === 2 || type === 3,
    n = polygon ? 8 : 12
  const rows = polygon
    ? [
        [0.68, -1.42],
        [1, -1.19],
        [1, 1.19],
        [0.68, 1.42],
      ]
    : [
        [0.54, -1],
        [0.81, -0.84],
        [0.972, -0.52],
        [1, 0],
        [0.972, 0.52],
        [0.81, 0.84],
        [0.54, 1],
      ]
  patch(
    n,
    rows.length - 1,
    (u, v, i, j) => [
      sin(u * 2 * pi) * rows[j][0],
      rows[j][1],
      cos(u * 2 * pi) * rows[j][0],
    ],
    color,
    14,
  )
  for (let i = 0; i < n; i++)
    at(0, 0, 0, (i * pi * 2) / n, () => {
      for (let j = 1; j < rows.length; j++)
        beam(
          [0, rows[j - 1][1], rows[j - 1][0]],
          [0, rows[j][1], rows[j][0]],
          polygon ? 0.042 : 0.026,
          0.03,
          polygon ? 0x623621 : 0xbf542d,
        )
    })
  if (polygon) {
    for (let i = 0; i < 8; i++)
      at(0, 0, 0, ((i + 0.5) * pi) / 4, () => {
        for (let s of [-1, 1]) {
          box(0, s * 1.023, 0.935, 0.754, 0.042, 0.011, 0xbc873c, 13)
          box(0, s * 1.101, 0.935, 0.754, 0.024, 0.012, 0xdc9d49, 13)
        }
        if (i % 2 === 0) {
          beam(
            [-0.316, -0.91, 0.943],
            [0.096, 0.272, 0.943],
            0.029,
            0.022,
            0x703a2a,
          )
          beam(
            [-0.139, -0.407, 0.943],
            [0.32, -0.124, 0.943],
            0.024,
            0.022,
            0x824324,
          )
          beam(
            [0.078, 0.149, 0.943],
            [-0.262, 0.748, 0.943],
            0.021,
            0.021,
            timber,
          )
          for (let [x, y] of [
            [-0.271, 0.751],
            [0.121, 0.29],
            [0.204, -0.185],
            [-0.21, -0.214],
            [0.032, 0.052],
          ]) {
            for (let j = 0; j < 5; j++)
              ball(
                x + 0.075 * sin(j * 1.257),
                y + 0.075 * cos(j * 1.257),
                0.953,
                0.054,
                0.068,
                0.011,
                type === 2 ? 0xba4941 : 0xb16a36,
                2,
                [0, 0, -j * 1.257],
                5,
              )
            ball(x, y, 0.962, 0.037, 0.037, 0.012, 0xffbd67, 6, null, 5)
          }
        }
      })
  }
  const h = polygon ? 1.42 : 1
  for (const s of [-1, 1]) {
    cyl(
      0,
      h * s,
      0,
      polygon ? 0.721 : 0.594,
      0.133,
      dark,
      polygon ? 0.721 : 0.594,
      0,
      n,
    )
    cyl(
      0,
      h * s * 0.939,
      0,
      polygon ? 0.851 : 0.704,
      0.046,
      brass,
      undefined,
      13,
      n,
    )
  }
  cyl(0, h + 0.48, 0, 0.021, 0.91, dark)
  cyl(0, -h - 0.156, 0, 0.079, 0.322, brass)
  ball(0, -h - 0.392, 0, 0.109, 0.142, 0.109, 0xe69535, 13, null, 6)
  cyl(0, -h - 0.81, 0, 0.117, 0.619, red, 0.064, 12, 7)
  for (let j = 0; j < 8; j++)
    at(0, 0, 0, (j * pi) / 4, () =>
      beam(
        [0, -h - 0.472, 0.048],
        [0.034, -h - 1.158, 0.121],
        0.012,
        0.013,
        0xffad52,
      ),
    )
}
export function placeSilk() {
  const models = []
  for (const { type, places } of lamps.values()) {
    if (!models[type]) {
      const tmp = moving(new T.Group(), 0, 0, 0, () => silkShape(type))
      finish(surface)
      models[type] = tmp.children[0]
    }
    const { geometry, material } = models[type],
      mesh = new T.InstancedMesh(geometry, material, places.length)
    places.forEach(([x, y, z, r], i) =>
      mesh.setMatrixAt(
        i,
        new T.Matrix4().makeScale(r, r, r).setPosition(x, y, z),
      ),
    )
    mesh.computeBoundingSphere()
    scene.add(mesh)
  }
}
export function festoon(a, b, drop, n, style = 0, r = 0.177) {
  const point = (u) =>
    a.map((p, i) => p + (b[i] - p) * u - (i === 1 ? 4 * drop * u * (1 - u) : 0))
  for (let j = 0; j < n; j++) {
    beam(point(j / n), point((j + 1) / n), 0.018, 0.018, timber)
    const [x, y, z] = point((j + 0.5) / n),
      type = (j + style) % 6
    silk(
      x,
      y - r * (type === 2 || type === 3 ? 2.24 : 1.83),
      z,
      r,
      type,
      j % 2 ? 0.21 : 0,
    )
  }
}
function aperture(text) {
  const c = canvas(256, 1024)
  c.fillStyle = '#c7814e'
  c.fillRect(0, 0, 256, 1024)
  c.strokeStyle = '#ffce78'
  c.lineWidth = 5
  c.strokeRect(12, 11, 232, 1002)
  c.strokeStyle = '#511d0e'
  c.lineWidth = 2
  c.strokeRect(20, 20, 216, 984)
  c.font =
    'bold ' +
    Math.min(168, 908 / text.length) +
    'px STKaiti,KaiTi,"Songti SC",serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (let i = 0; i < text.length; i++) {
    const y = 56 + ((i + 0.5) * 912) / text.length
    c.globalCompositeOperation = 'source-over'
    c.strokeStyle = '#581e0c'
    c.lineWidth = 9
    c.strokeText(text[i], 128, y)
    c.strokeStyle = '#ffc785'
    c.lineWidth = 4
    c.strokeText(text[i], 128, y + 2)
    c.globalCompositeOperation = 'destination-out'
    c.fillText(text[i], 128, y)
  }
  return texture(c)
}
export function poemRow(side) {
  const lines =
    side === 1
      ? ['天碧銀河欲下來', '月華如水照樓臺']
      : ['火樹銀花合', '星橋鐵鎖開']
  const lit = []
  for (let i = 0; i < 8; i++) {
    const z = 36 + i * 3
    const text = lines[i % 2],
      x = side * 14.52
    at(x, 0, z, (-side * pi) / 2, () => {
      // 木板镂空处露出后方绢层。框、铜边、罩灯和流苏分别建模。
      box(0, 1.804, -0.112, 0.753, 2.476, 0.15, dark)
      box(0, 1.8, 0.004, 0.632, 2.371, 0.05, 0xa9784d)
      quad(
        [-0.317, 2.984, 0.073],
        [0.317, 2.984, 0.073],
        [0.317, 0.616, 0.073],
        [-0.317, 0.616, 0.073],
        0x814937,
        0,
        aperture(text),
      )
      for (let s of [-1, 1]) {
        box(s * 0.349, 1.8, 0.037, 0.068, 2.434, 0.139, 0x843d22)
        box(s * 0.321, 1.8, 0.111, 0.014, 2.447, 0.014, brass)
        box(0, 1.8 + s * 1.232, 0.031, 0.912, 0.123, 0.246, red)
        box(0, 1.8 + s * 1.212, 0.159, 0.892, 0.018, 0.014, brass)
        beam([s * 0.295, 3.07, 0], [s * 0.295, 3.621, 0], 0.014, 0.014, brass)
        tassel(s * 0.307, 0.529, 0.006, 0.385)
      }
      light(0, 1.78, 0.47, 0.61, 0.22)
      for (const s of [-1, 1])
        silk(s * 0.894, 2.88, 0.068, 0.201, (i + s + 5) % 6, 0.46)
    })
    const glow = moving(scene, x, 0, z, () =>
      box(0, 1.8, 0.044, 0.635, 2.369, 0.025, 0xffda82, 14),
    )
    glow.rotation.y = (-side * pi) / 2
    glow.visible = i % 4 !== 0
    lit.push(glow)
    targets.push({
      x,
      z,
      prompt: '点亮诗牌 · 连句',
      activate() {
        const j = i % 2 ? i - 1 : i + 1
        lit[i].visible = lit[j].visible = true
        for (let k = 0; k < lit.length; k++)
          if (k !== i && k !== j) lit[k].visible = k % 2 !== i % 2
        return lines.join('，') + '。'
      },
    })
  }
}
// 层瓣前后错开，外圈青叶托住亮芯。
export function lotus(r, c) {
  for (let j = 0; j < 2; j++)
    for (let k = 0; k < 8; k++)
      at(0, 0, 0, ((k + j * 0.5) * pi) / 4, () => {
        ball(
          0,
          r * (0.26 + 0.19 * j),
          r * (0.67 - 0.23 * j),
          r * 0.274,
          r * 0.103,
          r * 0.557,
          j ? 0xffd586 : c,
          14,
          [-0.41 - 0.399 * j, 0, 0],
          7,
        )
      })
  cyl(0, 0.355 * r, 0, 0.34 * r, 0.67 * r, 0xffe1a2, 0.31 * r, 6, 10)
  ball(0, 0.79 * r, 0, 0.087 * r, 0.229 * r, 0.084 * r, 0xffdd72, 3, null, 7)
}
