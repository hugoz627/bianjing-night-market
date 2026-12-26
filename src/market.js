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
  light,
  vapor,
  shadow,
  obstacle,
  mark,
  finish,
} from './model.js'
import {
  windowPane,
  script,
  lantern,
  pole,
  shade,
  shop,
  timber,
  dark,
  red,
  brass,
} from './buildings.js'
import { free } from './walk.js'
import { actors, basket, person } from './people.js'
import { river, tree } from './river.js'
import { surface } from './render.js'
const foods = [
  [
    '水飯',
    '桥南当街有水饭。这里用青白瓷碗、饭粒、汤水与木勺表现夜食，配料及做法推定。',
  ],
  [
    '爊肉',
    '爊指以小火慢煮。桥南有爊肉，深锅、卤汁和案上切肉是对烹制过程的推想。',
  ],
  [
    '乾脯',
    '桥南当街售干脯。这里把肉脯做成条状悬挂，便于查看质地，晾架与刀工为推定。',
  ],
  [
    '梅花包子',
    '王楼山洞梅花包子在张家酒店以南。以笼屉、面皮和花瓣状褶口示意，原馅料与外形不详。',
  ],
  ['肉脯', '卷二另记王楼前有肉脯、鸡等，布在店前街边。未推定具体售价。'],
  [
    '香藥',
    '李家香铺在王楼之后。本摊用干花、香料和细口陶瓶示意，实际货品与陈列不详。',
  ],
  [
    '肉餅',
    '曹婆婆肉饼列在李家香铺以南。案上焦黄的圆饼和煎锅是烹饪场面的推定。',
  ],
  [
    '冰雪冷元子',
    '夏月市食。以瓷盏盛小圆子和碎冰，形色与桥南摊址均为夏市类比展示。',
  ],
  [
    '甘草涼水',
    '卷二记甘草冰雪凉水。用陶壶、碎冰与盏表现，短幌省写为甘草凉水。',
  ],
  [
    '梅紅匣兒',
    '夏月果品与零嘴用梅红匣儿盛贮。漆匣分格及其中杏片、梅子姜的装法均为推定。',
  ],
]
const clay = 0x704531,
  celadon = 0xbad7c9,
  steel = 0x3e4248
function bowl(x, y, z, f) {
  const glaze = pick([celadon, 0xede3cd, 0xa7bdab])
  cyl(x, y + 0.003, z, 0.057, 0.006, 0x825231, 0.057, 10)
  lathe(
    x,
    y,
    z,
    [
      [0.04, 0],
      [0.05, 0.016],
      [0.088, 0.055],
      [0.106, 0.099],
      [0.098, 0.098],
      [0.075, 0.055],
      [0.023, 0.018],
    ],
    glaze,
  )
  ring(x, y + 0.096, z, 0.099, 0.004, 0x7c8267)
  cyl(x, y + 0.078, z, 0.091, 0.005, f === 8 ? 0xcb9245 : 0xe2c99e)
  if (f !== 8)
    for (let j = 0; j < (f === 7 ? 11 : 27); j++) {
      const a = j * 2.4,
        r = Math.sqrt(j) * (f === 7 ? 0.021 : 0.015)
      ball(
        x + Math.cos(a) * r,
        y + 0.086,
        z + Math.sin(a) * r,
        f === 7 ? 0.018 : 0.008,
        f === 7 ? 0.017 : 0.01,
        f === 7 ? 0.018 : 0.014,
        f === 7 ? 0xfff4df : pick([0xffe3af, 0xffebcc, 0xa3ab55]),
        2,
        null,
        6,
      )
    }
}
function jar(x, y, z, col = clay) {
  cyl(x, y + 0.004, z, 0.105, 0.008, 0x573b27, 0.105, 10)
  lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [0.093, 0],
      [0.133, 0.064],
      [0.156, 0.21],
      [0.129, 0.288],
      [0.069, 0.311],
      [0.063, 0.377],
      [0.072, 0.382],
      [0.071, 0.403],
      [0.051, 0.399],
      [0.05, 0.352],
    ],
    col,
    2,
  )
  ring(x, y + 0.263, z, 0.142, 0.009, brass)
  cyl(x, y + 0.4, z, 0.049, 0.064, timber)
}
function pot(x, z, f) {
  const y = 0.863
  cyl(x, y, z, 0.282, 0.006, 0x472d1b, 0.282, 10)
  cyl(x, y + 0.104, z, 0.271, 0.202, 0x554237, 0.256, 1)
  ring(x, y + 0.187, z, 0.257, 0.016, steel)
  ring(x, y + 0.028, z, 0.272, 0.012, steel)
  box(x, y + 0.098, z + 0.266, 0.209, 0.138, 0.04, 0x1e0c0a)
  for (let j = 0; j < 6; j++)
    cyl(
      x - 0.071 + j * 0.028,
      y + 0.081,
      z + 0.296,
      0.021,
      0.062 + 0.052 * Math.sin(j * 0.71),
      j % 2 ? 0xff6722 : 0xffb343,
      0.004,
      3,
      6,
    )
  for (let i of [-1, 1])
    beam(
      [x + 0.027 * i, y + 0.042, z + 0.276],
      [x + 0.049 * i, y + 0.027, z + 0.356],
      0.022,
      0.02,
      dark,
      0,
      true,
    )
  light(x, 1, z + 0.343, 0.33, 0.29)
  lathe(
    x,
    y + 0.183,
    z,
    [
      [0.117, 0],
      [0.244, 0.065],
      [0.29, 0.186],
      [0.298, 0.207],
      [0.266, 0.222],
      [0.25, 0.168],
    ],
    steel,
  )
  for (let s of [-1, 1])
    box(x + 0.315 * s, y + 0.343, z, 0.112, 0.037, 0.09, steel)
  cyl(x, y + 0.356, z, 0.255, 0.019, f === 1 ? 0x984522 : 0xe4cfa5)
  for (let i = 0; i < (f === 1 ? 31 : 72); i++) {
    const a = i * 2.4,
      r = Math.sqrt(i) * (f === 1 ? 0.039 : 0.027)
    ball(
      x + Math.cos(a) * r,
      y + 0.371,
      z + Math.sin(a) * r,
      f === 1 ? 0.043 : 0.017,
      0.013,
      f === 1 ? 0.035 : 0.009,
      f === 1
        ? pick([0x88391d, 0xa5491c, 0xe2a456])
        : pick([0xebdabb, 0xf0e5cf, 0x849244]),
      2,
      null,
      7,
    )
  }
  vapor(x, y + 0.391, z, 1.25)
  vapor(x - 0.105, y + 0.391, z - 0.03, 0.72)
}
function dumplings(x, z) {
  const y = 0.863
  for (let j = 0; j < 3; j++) {
    cyl(x, y + 0.055 + j * 0.11, z, 0.255, 0.102, 0xdb9658)
    ring(x, y + 0.115 + j * 0.11, z, 0.25, 0.013, timber)
  }
  cyl(x, y + 0.333, z, 0.241, 0.009, timber)
  for (let i = 0; i < 8; i++) {
    const a = (i * 2 * pi) / 7,
      r = i === 7 ? 0 : 0.16
    const u = x + Math.cos(a) * r,
      v = z + Math.sin(a) * r
    ball(u, y + 0.372, v, 0.064, 0.048, 0.062, 0xffdda1)
    for (let j = 0; j < 5; j++)
      ball(
        u + Math.cos(j * 1.257) * 0.026,
        y + 0.405,
        v + Math.sin(j * 1.257) * 0.026,
        0.021,
        0.018,
        0.019,
        0xffefc6,
        2,
        null,
        7,
      )
  }
  vapor(x, y + 0.423, z, 0.97)
}
function plate(x, z, f) {
  const y = 0.862
  const pan = x > 0 && f === 6
  cyl(x, y + 0.034, z, 0.202, 0.058, pan ? steel : celadon, 0.243)
  if (pan) {
    ring(x, y + 0.062, z, 0.247, 0.023, steel)
    beam(
      [x - 0.221, y + 0.05, z],
      [x - 0.47, y + 0.105, z],
      0.03,
      0.03,
      dark,
      0,
      true,
    )
    vapor(x, y + 0.13, z, 0.66)
  }
  for (let j = 0; j < 10; j++) {
    const u = x + 0.111 * ((j % 3) - 1),
      v = z + 0.1 * (Math.floor(j / 3) - 1.34)
    if (f === 6) {
      cyl(u, y + 0.087, v, 0.056, 0.044, pick([0xcb712a, 0xe99837]), 0.053, 2)
      for (let i = 0; i < 8; i++)
        ball(
          u + rand(-0.031, 0.031),
          y + 0.111,
          v + rand(-0.032, 0.032),
          0.006,
          0.002,
          0.004,
          0xffd995,
          2,
          null,
          5,
        )
    } else
      box(
        u,
        y + 0.086,
        v,
        0.086,
        0.052,
        0.07,
        pick([0x91431e, 0xbe612f, 0x9c4826]),
        2,
        [0, rand(-0.4, 0.4), 0],
      )
  }
}
function oil(x, y, z) {
  cyl(x, y + 0.093, z, 0.049, 0.182, brass, 0.025)
  cyl(x, y + 0.191, z, 0.051, 0.039, clay, 0.115)
  lathe(
    x,
    y + 0.245,
    z,
    [
      [0.01, -0.035],
      [0.026, -0.022],
      [0.029, 0.011],
      [0.014, 0.049],
      [0, 0.121],
    ],
    0xffda68,
    3,
    9,
    1,
    [0, 0, -0.12],
  )
  light(x, y + 0.289, z, 0.35, 0.33)
}
function stall(x, z, side, f, canopy = true, customer = true) {
  at(x, 0, z, (-side * pi) / 2, () => {
    const [title, detail] = foods[f]
    const color = pick([0x3f5b68, 0x9c4934, 0xe7bc7e, 0x536560, 0x824038])
    mark(
      0,
      0.12,
      title,
      detail,
      f > 6 ? '卷二 · 夏市类比，摊址推定' : '卷二 · 桥南街市，摊址推定',
    )
    shadow(0, -0.19, 2.3, 1.45, 0.97)
    obstacle(0, -0.36, 2.62, 1.6)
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
    box(0, 0.642, 0, 2.4, 0.234, 0.68, timber)
    for (let s of [-1, 1]) {
      for (let k of [-1, 1])
        box(s * 1.139, 0.417, k * 0.291, 0.107, 0.834, 0.103, dark)
      box(s * 1.22, 1.238, -0.64, 0.074, 2.476, 0.085, timber)
      beam([s * 1.22, 2.42, -0.94], [s * 1.22, 2.36, 0.65], 0.061, 0.08, timber)
      beam([s * 1.22, 1.833, -0.64], [s * 1.22, 2.38, 0.27], 0.061, 0.06, dark)
    }
    box(0, 2.328, 0.447, 2.72, 0.081, 0.086, dark)
    if (canopy) {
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
    lantern(-0.909, 1.935, 0.305, 0.169, f % 3, 1.07)
    script(
      title,
      0.96,
      1.77,
      0.42,
      0.41,
      1.04,
      f % 2 ? '#8e3924' : '#eac383',
      f % 2 ? '#fee7b8' : '#351d13',
      4,
    )
    box(0.96, 2.308, 0.41, 0.508, 0.047, 0.049, dark)
    oil(-1.091, 0.861, 0.186)
    if (f === 0 || f === 1) pot(0.141, 0, f)
    if (f === 0 || f === 3 || f === 8) {
      cyl(-0.814, 0.945, -0.135, 0.067, 0.164, timber, 0.072)
      for (let j = 0; j < 13; j++) {
        const u = rand(-0.048, 0.048),
          v = rand(-0.041, 0.041)
        beam(
          [-0.814 + u, 0.98, -0.135 + v],
          [-0.814 + 1.6 * u, rand(1.154, 1.209), -0.135 + v],
          0.008,
          0.008,
          0xe6ae72,
        )
      }
    }
    if (f === 3) {
      dumplings(0.162, 0)
      dumplings(-0.54, -0.035)
    }
    if (f === 2 || f === 4) {
      box(-0.146, 2.045, -0.265, 1.32, 0.052, 0.057, timber)
      for (let i = -3; i <= 3; i++) {
        const len = rand(0.27, 0.48),
          u = i * 0.16 - 0.15
        cyl(u, 1.944, -0.265, 0.008, 0.219, timber)
        ball(
          u,
          1.893 - len / 2,
          -0.265,
          0.059,
          len / 2,
          0.036,
          pick([0x9b4321, 0x80351c, 0xb35322]),
          2,
          [0, 0, rand(-0.22, 0.22)],
        )
      }
      plate(0.25, 0.02, f)
    }
    if (f === 6 || f === 1 || f === 2 || f === 4) {
      plate(-0.556, 0, f)
      if (f === 6) plate(0.195, 0, f)
      box(0.842, 0.903, 0, 0.51, 0.079, 0.52, 0xe4b076)
      if (f !== 6)
        box(0.861, 0.986, 0.02, 0.033, 0.123, 0.255, steel, 2, [0, 0.35, 0.21])
      else
        for (let i = 0; i < 5; i++)
          box(0.692 + i * 0.059, 0.973, -0.08, 0.054, 0.043, 0.122, 0xd87a43)
    } else if (f === 5 || f === 9) {
      for (let i = -2; i <= 2; i++) {
        const u = i * 0.379
        box(u, 0.939, 0.062, 0.357, 0.159, 0.48, 0xaa292e)
        box(u, 1.02, 0.062, 0.327, 0.005, 0.444, red)
        for (let j = 0; j < 23; j++)
          ball(
            u + rand(-0.124, 0.124),
            1.047 + rand(0, 0.047),
            0.066 + rand(-0.187, 0.187),
            0.038,
            0.041,
            0.036,
            [0xf2ae49, 0xbf5233, 0x95a449, 0xe28734, 0xaa2736][i + 2],
            2,
            null,
            7,
          )
        if (f === 5) jar(u, 0.86, -0.258)
      }
    } else if (f !== 3) {
      for (let j = -3; j <= 3; j++) {
        if (f === 0 && j >= -1 && j <= 1) continue
        bowl(j * 0.277, 0.86, 0.206, f)
      }
      jar(0.776, 0.86, -0.119, f === 8 ? celadon : clay)
      if (f === 7 || f === 8) {
        jar(-0.466, 0.86, -0.129)
        jar(-0.806, 0.86, -0.148, celadon)
      }
    } else jar(0.914, 0.861, 0)
    basket(-1.51, 0.01, -0.21, 0.236, 0.39)
    obstacle(-1.51, -0.21, 0.47, 0.47)
    for (let j = 0; j < 13; j++)
      ball(
        -1.51 + rand(-0.144, 0.144),
        rand(0.379, 0.438),
        -0.21 + rand(-0.138, 0.138),
        0.068,
        0.06,
        0.068,
        pick([0x89a349, 0xeaa74c, 0xe4c48a]),
      )
    person(
      f === 6 ? 0.702 : -0.18,
      -0.65,
      0,
      f === 0 || f === 1 ? 'serve' : f === 6 ? 'chop' : 'buy',
    )
    if (customer) person(-0.891, 1.026, pi - 0.281, 'buy')
  })
}
function table(x, z) {
  at(x, 0, z, 0, () => {
    box(0, 0.746, 0, 1.44, 0.086, 0.86, timber)
    for (let i of [-1, 1])
      for (let j of [-1, 1])
        box(0.59 * i, 0.36, 0.333 * j, 0.102, 0.72, 0.105, dark)
    obstacle(0, 0, 1.44, 0.86)
    shadow(0, 0, 1.6, 1.15)
    jar(0, 0.796, -0.19)
    oil(-0.51, 0.79, 0.154)
    for (let i of [-1, 1]) bowl(i * 0.31, 0.79, 0.064, 0)
  })
}
const east = [
  '車家炭',
  '張家酒店',
  null,
  '王樓',
  '李家香鋪',
  null,
  '曹婆婆肉餅',
  null,
  '李四分茶',
]
const west = [
  '茶坊',
  null,
  '湯餅',
  null,
  '腳店',
  '雜貨',
  null,
  '果子',
  '分茶',
  null,
  '香藥',
]
export function market() {
  river()
  {
    for (let i = -5; i <= 5; i++) {
      if (!i || i === -1) continue
      if (i !== 1 && i !== -2)
        shop(
          (i + 0.5) * 8.4,
          -17.15,
          0,
          8.28,
          null,
          i % 2 ? 1 : 2,
          i + 5,
          false,
        )
      if (i !== 1 && i !== -2)
        shop((i + 0.5) * 8.4, 17.35, pi, 8.3, null, i % 3 ? 2 : 1, i + 6, false)
    }
    finish(surface)
  }
  for (const s of [-1, 1]) {
    const names = s === 1 ? east : west
    for (let i = 0; i < 16; i++) {
      const z = 21 + i * 8 + (i >= 3 ? 4 : 0) + (i >= 9 ? 4 : 0)
      const title = names[i]
      shop(
        s * 9,
        z,
        (-s * pi) / 2,
        7.96,
        title,
        [1, 3, 8].includes(i) || rand() > 0.54 ? 2 : 1,
        i + (s === 1 ? 0 : 5),
      )
      if (i % 4 === 0) finish(surface)
      if (i > 0 && i % 3 !== 1) {
        person(s * 7.64, z + 0.11, (-s * pi) / 2, 'stand')
        person(s * 6.52, z - 0.49, (s * pi) / 2, 'buy')
      }
      if (i % 4 === 1) {
        table(s * 11.78, z)
        person(s * 11.78, z - 0.89, 0, 'eat')
      }
    }
    for (const z of [43, 95]) {
      for (let j = 0; j < 3; j++)
        for (const side of [-1, 1]) {
          const x = s * (20 + j * 7.2)
          box(x, 2, z + side * 4.1, 7.2, 4, 4, 0xb29b7c)
          obstacle(x, z + side * 4.1, 7.2, 4)
          box(x, 4, z + side * 4.1, 7.2, 0.31, 4.94, dark)
          box(x, 1.35, z + side * 2.05, 1.67, 2.7, 0.217, timber)
          lantern(x + 1, 2.42, z + side * 1.64, 0.149, 0, 0.91)
          at(x, 0, z + side * 1.92, side === 1 ? pi : 0, () => {
            box(0, 2.79, 0, 2.18, 0.24, 0.3, dark)
            box(0, 0.094, 0.03, 1.86, 0.182, 0.24, 0x786d60, 1)
            for (let i = -5; i <= 5; i++)
              box(i * 0.159, 1.37, 0.041, 0.021, 2.5, 0.035, dark)
            for (let i of [-1, 1]) {
              box(0.872 * i, 1.37, 0.066, 0.142, 2.74, 0.18, dark)
              for (let k of [0.46, 2.14])
                box(0.42 * i, k, 0.084, 0.82, 0.13, 0.062, 0x63381d)
              for (let k of [0.17, 0.65])
                for (let u of [0.48, 2.16])
                  ball(k * i, u, 0.126, 0.036, 0.036, 0.024, brass, 2, null, 6)
              box(i * 0.126, 1.37, 0.073, 0.148, 0.162, 0.061, 0x54412f)
              ring(i * 0.126, 1.354, 0.118, 0.055, 0.008, brass)
              windowPane(
                i * 2.25,
                1.85,
                0.005,
                1.42,
                1.19,
                (j + side) % 2 ? 0xaf724d : 0x685348,
              )
            }
            box(0, 0.331, -0.07, 7.16, 0.644, 0.069, 0x695955, 1)
            for (let i = -3; i <= 3; i++)
              box(i, 3.37, -0.064, 0.131, 1.08, 0.113, timber)
            box(0, 3.12, -0.068, 7.21, 0.117, 0.151, dark)
            if (j === 1 || side === -1) {
              basket(-1.9, 0, 0.306, 0.24, 0.38)
              jar(-2.35, 0, 0.256)
              obstacle(-2.12, 0.295, 0.95, 0.49)
            }
            shadow(0, 0, 4.85, 1.36)
          })
        }
    }
    // 街区背面以墙院围合，保留横巷与沿河步道。
    for (const [a, b] of [
      [17, 41],
      [45, 93],
      [97, 145],
    ]) {
      box(s * 15.9, 1.86, (a + b) / 2, 0.39, 3.72, b - a, 0x967d63)
      obstacle(s * 15.9, (a + b) / 2, 0.39, b - a)
    }
    finish(surface)
  }
  // 河街后排与主街尽端。
  for (let i = -7; i <= 7; i++) {
    if (Math.abs(i) < 2) continue
    const x = i * 9
    box(x, 3, -34, 8.83, 6, 9, 0x54423e)
    box(x, 2.1, 165, 8.83, 4.2, 9, 0x54423e)
    for (let j = -3; j <= 3; j++)
      box(x + j, 3.6, -29.38, 0.63, 1, 0.3, 0xee984d, 9)
  }
  for (const s of [-1, 1]) {
    for (const z of [-29, -37, -45, -53, -61, 157, 165, 173]) {
      shop(s * 9, z, (-s * pi) / 2, 7.95, null, z % 3 ? 2 : 1, 3, false)
      if (z < 0) pole(s * 6, z, 0)
    }
    for (const z of [43, 95]) {
      shop(s * 37, z, (-s * pi) / 2, 8, null, 2, 2, false)
      for (let j = 0; j < 4; j++)
        box(s * (21 + j * 4), 2, z + 2, 0.15, 4, 0.27, timber)
    }
    for (const x of [49, 57, -49, -57]) {
      shop(x, 17.2 * s, s === 1 ? pi : 0, 7.97, null, 1, 4, false)
    }
    finish(surface)
  }
  for (const side of [-1, 1]) {
    at(0, 0, side === 1 ? 183 : -68, 0, () => {
      for (let i = -2; i <= 2; i++) {
        box(i * 4, 3, 0, 3.8, 6, 4, 0x745843)
        for (let k of [-1, 0, 1])
          box(i * 4 + k * 1.04, 4, -side * 2.12, 0.6, 1, 0.2, 0xffbf79, 9)
      }
    })
  }
  for (const [x, z, h] of [
    [14.7, 15.81, 4.49],
    [-13.9, 15.16, 4.52],
    [22.5, -15.8, 4.8],
    [-19, -14.4, 4.8],
    [-27, 15.3, 4],
    [29, 14.8, 4.45],
    [-6.1, 38.8, 4.4],
    [5.97, 58.4, 4],
    [6, 92, 4.2],
    [-6, 108, 5],
    [-5.2, -26, 6],
    [7, -33, 6],
    [5, 139, 5],
    [-5, 144, 6],
  ]) {
    tree(x, z, h)
    finish(surface)
  }
  for (let s of [-1, 1]) {
    pole(s * 6.54, -14, 0, 0.22)
    for (let z of [
      19.3, 29.4, 34.7, 41.7, 53.7, 63.35, 80.3, 93.4, 99.8, 114.8, 128.8,
    ]) {
      at(s * 8.13, 0, z, (-s * pi) / 2, () => {
        if (z === 29.4 || z === 53.7 || z === 114.8) return
        obstacle(0, 0.1, 1.16, 0.82)
        shadow(0, 0, 1.3, 0.91)
        for (let i of [-1, 0, 1]) jar(0.352 * i, 0, 0.078)
        basket(0.254, 0, 0.454, 0.203, 0.34)
      })
    }
  }
  const sites = [
    [3.69, 20, 0],
    [-3.94, 22.54, 1],
    [4.08, 25.36, 2],
    [-4.43, 31.65, 6],
    [4.52, 35, 0],
    [-4.74, 39, 5],
    [4.17, 48.89, 3],
    [4.6, 52.82, 4],
    [-4.37, 50, 1],
    [4.6, 57.4, 5],
    [-4.89, 62, 2],
    [4.51, 73, 6],
    [-4.6, 77.2, 1],
    [4.49, 82, 7],
    [-4.57, 86.78, 8],
    [4.68, 90.2, 9],
    [-4.37, 99, 7],
    [4.6, 104, 8],
    [-4.37, 116, 9],
    [4.39, 121, 7],
    [-4.4, 127, 0],
  ]
  for (const [x, z, f] of sites) {
    stall(x, z, Math.sign(x), f, rand() > 0.22, z !== 20)
    finish(surface)
  }
  for (let j = 0; j < 10; j++) {
    person(-1.36, rand(1, 9) + j * 13, 0, j % 3 === 1 ? 'carry' : 'walk', [
      j * 13 - 0.4,
      j * 13 + 11.4,
    ])
    person(1.33, rand(1, 8) + j * 13, pi, j % 4 === 2 ? 'carry' : 'walk', [
      j * 13,
      j * 13 + 11,
    ])
  }
  for (let x of [-5.4, 4.68]) {
    person(x, -7, 0, 'walk', [-11.4, 14.9])
    person(x + 1.07, -4.8, pi, 'carry', [-11, 14.9])
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = rand(8.5, 29) * s,
        z = rand(13.13, 15.95) * (i % 2 ? 1 : -1)
      const occupied = actors.map((a) => a.center)
      let place = x
      for (let k = 0; k < 28; k++) {
        place = s * (10 + ((Math.abs(x) - 10 + k * 1.13 + 20) % 20))
        if (
          free(place, z) &&
          occupied.every(([u, v]) => Math.hypot(u - place, v - z) > 0.84)
        )
          break
      }
      person(place, z, rand(-2.2, 2.2))
    }
    for (const z of [26, 34, 44, 54, 66, 77, 89, 103, 111, 126]) {
      const x = s * rand(2.64, 3.08)
      if (!sites.some(([u, v]) => Math.abs(v - z) < 2.4 && Math.sign(u) === s))
        person(x, z, -s * 1.23)
    }
  }
  person(7.54, 10.3, 1.38)
  person(-7.78, 3, -1.267)
  person(3.36, 9.42, -0.17, 'buy')
  person(3.03, 10.34, pi - 0.32, 'stand')
  person(-3.72, 15.77, 0.118, 'buy')
  person(-3.3, 16.59, pi, 'buy')
  finish(surface)
}
