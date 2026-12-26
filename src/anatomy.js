import * as T from 'three'
import data from './anatomy.json'
import { surface } from './render.js'
import { patch, ball, beam, ring, at, lathe, pi } from './model.js'
import { drape, mix } from './figure.js'
const { sin, cos, abs, sqrt, exp, min, max, hypot } = Math
const V = T.Vector3
const sat = (x) => min(1, max(x, 0))
const gauss = (x, y) => exp(-x * x - y * y)
const decode = (s) =>
  new Int16Array(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer)
const points = (s) => Array.from(decode(s), (v) => v * 0.01)
const { head, hand } = data
const morph = head.p.map(points),
  neck = decode(head.neck)
function triangles(quads) {
  const out = []
  for (let i = 0; i < quads.length; i += 4) {
    const [a, b, c, d] = quads.subarray(i, i + 4)
    out.push(a, b, c, c, d, a)
  }
  return out
}
const skull = triangles(decode(head.f)),
  fingers = triangles(decode(hand.f))
const template = new Map()
function geometry(pos, idx, tint, uv) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  g.setAttribute('tint', new T.Float32BufferAttribute(tint, 4))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return g
}
const rgb = (c) => [c >> 16, (c >> 8) & 255, c & 255].map((v) => v / 255)
// 曲面凹陷位置的环境遮蔽随头和掌指一起移动。
function shade(g, amount) {
  const pos = g.attributes.position.array,
    n = g.attributes.normal.array
  const idx = g.index.array,
    c = g.attributes.tint.array
  const totals = new Float32Array(pos.length / 3),
    count = new Uint16Array(totals.length)
  for (let i = 0; i < idx.length; i++) {
    const a = idx[i],
      b = idx[i % 3 === 2 ? i - 2 : i + 1]
    let sum = 0,
      d = 0
    for (let k = 0; k < 3; k++) {
      const t = pos[b * 3 + k] - pos[a * 3 + k]
      sum += t * n[a * 3 + k]
      d += t * t
    }
    totals[a] += sum / sqrt(d + 1e-12)
    count[a]++
  }
  for (let i = 0; i < count.length; i++) {
    const k =
      1 -
      Math.min(0.52, Math.max(-0.055, (totals[i] / (count[i] || 1)) * amount))
    for (let j = 0; j < 3; j++) c[i * 4 + j] *= k
  }
}
function shape(id, woman, skin, old, variant) {
  const key = [id, woman, skin, variant].join('-')
  if (template.has(key)) return template.get(key)
  const q = id + variant * 13.71,
    age = old ? 0.858 + 0.085 * cos(q) : 0.035 + 0.15 * (1 + sin(q * 1.63))
  const sex = woman ? 0.94 + 0.06 * cos(q * 3) : 0.07 + 0.07 * sin(q * 2.5)
  const wide = 1 + 0.065 * sin(q * 3.95 + 0.9),
    high = 1 + 0.048 * cos(q * 1.6)
  const gap = 2.3 * sin(2.3 * q + 1),
    jaw = 0.122 * cos(q * 2.44 + 0.3)
  const hues = rgb(skin),
    pos = [],
    tint = [],
    uv = [],
    weights = []
  for (let i = 0; i < neck.length; i++) {
    const sample = (k) => {
      const v = morph.map((p) => p[3 * i + k])
      return (
        (1 - age) * (v[0] * (1 - sex) + v[1] * sex) +
        age * (v[2] * (1 - sex) + v[3] * sex)
      )
    }
    let x = sample(0),
      y = sample(1),
      z = sample(2)
    const face = sat((z - 25) / 40)
    const bridge = gauss(x / 15, (y + 30) / 23) * face
    const eye = gauss((abs(x) - 30) / 20, y / 16) * face
    const cheek = gauss((abs(x) - 44) / 23, (y + 28) / 32) * face
    const nose = gauss(x / 18, (y + 40) / 10) * face
    const nearJaw = gauss((abs(x) - 40) / 35, (y + 86) / 29)
    const color =
      1 - 0.16 * eye - 0.26 * sat((-y - 89) / 42) - 0.145 * sat((y - 20) / 30)
    // 眼距、颧弓、下颌和鼻背分别调整，不对整张脸统一缩放。
    x =
      x * wide * (1 + jaw * nearJaw) +
      Math.sign(x) * (gap * eye + cheek * 3.8 * sin(q))
    z +=
      cheek * 3 * cos(q * 3) +
      bridge * (0.8 + 3.6 * sin(q * 1.3)) +
      nose * 1.45 * cos(q)
    y *= high
    const base = sat((-y - 92) / 55)
    z += base * 16
    x *= 1 - 0.118 * base
    const tuck = sat((-y - 123) / 33)
    x *= 1 - 0.52 * tuck
    z *= 1 - 0.56 * tuck
    pos.push(x * 0.001, (y + 24) * 0.001, z * 0.001)
    weights.push(min(1, max(0, neck[i] * 0.001)) * (1 - base * 0.91))
    tint.push(
      hues[0] * color,
      hues[1] * (color - 0.064 * cheek - 0.087 * nose),
      hues[2] * (color - 0.035 * cheek - 0.057 * nose),
      11,
    )
    uv.push(x, y)
  }
  const g = geometry(pos, skull, tint, uv)
  g.setAttribute('cranium', new T.Float32BufferAttribute(weights, 1))
  shade(g, 1.39)
  const mark = (i) =>
    new V().fromArray(pos, head.anchors[i] * 3).multiplyScalar(1000)
  const eye = mark(1).lerp(mark(44), 0.5)
  eye.x = abs(eye.x)
  const mouth = mark(474).y - 24
  const face = { g, eye, mouth, wide, high, age, q }
  template.set(key, face)
  return face
}
// 上颈随头转，颈根由上衣所在的胸椎坐标系带动，顶点与法线使用同一组权重。
export function bindNeck(a) {
  const mesh = a.parts.face.getObjectByName('skin')
  if (!mesh) return

  const uniforms = mesh.material.uniforms

  mesh.onBeforeRender = () => {
    mesh.material.uniformsNeedUpdate = true
    uniforms.closing.value = a.blink || 0
    const node = a.parts.face
    const matrix = uniforms.sternum.value
    matrix.copy(node.matrixWorld).invert().multiply(a.parts.body.matrixWorld)
    matrix.multiply(rest)
  }
}
const rest = new T.Matrix4().makeTranslation(0, 1.536, 0.013)
function skinMaterial(face, woman, beard) {
  const m = surface()
  const { q, age, mouth, eye } = face
  m.uniforms.closing = { value: 0 }
  m.uniforms.sternum = { value: new T.Matrix4() }
  m.uniforms.landmarks = { value: new T.Vector4(eye.x, eye.y - 24, mouth, age) }
  m.uniforms.style = {
    value: new T.Vector4(q, woman ? 1 : 0, beard, face.wide),
  }
  m.vertexShader =
    'attribute float cranium; uniform mat4 sternum; uniform float closing; uniform vec4 landmarks; varying vec3 local;\n' +
    m.vertexShader
      .replace(
        'p=(world*vec4(position,1.)).xyz;',
        `
 local=position*1000.;
 vec3 posed=position;
 vec2 delta=vec2(abs(local.x),local.y-24.)-landmarks.xy;
 float eyelid=smoothstep(69.,81.,local.z)*(1.-smoothstep(8.,14.,abs(delta.x)));
 float upperLid=smoothstep(-2.,2.,delta.y)*(1.-smoothstep(5.,13.,delta.y));
 posed.y-=.0088*upperLid*eyelid*closing;
 posed.z+=.002*eyelid*upperLid*closing;
 p=(world*mix(sternum*vec4(posed,1.),vec4(posed,1.),cranium)).xyz;`,
      )
      .replace(
        'mat3(world)*normal',
        'mat3(world)*mix(mat3(sternum)*normal,normal,cranium)',
      )
  m.fragmentShader =
    'varying vec3 local; uniform vec4 landmarks,style;\n' +
    m.fragmentShader
      .replace(
        'col*=stain;',
        `
 float x=abs(v.x),y=v.y,z=local.z;
 float cheek=smoothstep(40.,71.,z);
 float age=landmarks.w;
 float dx=x-landmarks.x,dy=y-landmarks.y;
 float arch=15.9+2.5*sin(style.x)+(.11+.08*cos(style.x))*dx-.012*dx*dx;
 float hairNoise=n(v*vec2(1.8,.36)+vec2(.13*y,0.));
 float pores=n(v*2.7);
 float brow=abs(dy-arch+.74*(hairNoise-.5));
 float width=(3.1-.83*style.y)*max(.01,1.-.0016*dx*dx)*(1.+.17*sin(style.x));
 float ink=(1.-smoothstep(.48*width,width+1.,brow))*(1.-smoothstep(16.,24.,abs(dx-1.)));
 float upper=dy-4.1+.033*dx*dx-.098*dx;
 float lash=exp(-upper*upper*1.4)*(1.-smoothstep(8.,13.,abs(dx)));
 float tired=dy+9.-.024*dx*dx-.04*dx;
 float crease=exp(-tired*tired*.67)*(1.-smoothstep(8.,16.,abs(dx)));
 float lip=y-landmarks.z-.006*x*x;
 float shapeL=5.8+1.8*exp(-pow(abs(x-6.)*.3,2.))-.012*x*x;
 float lips=(1.-smoothstep(max(0.,shapeL-1.6),max(.2,shapeL+1.4),abs(lip-.15)))*(1.-smoothstep(16.,25.,x));
 vec3 pigment=mix(col,vec3(.64,.232,.198)*(.79+style.y*.19),lips*.62);
 pigment*=1.-.23*exp(-lip*lip*.65)*(1.-smoothstep(16.,23.,x));
 pigment*=1.-.54*lash-(.074+.118*age)*crease;
 float folds=dx-(-13.+.43*(-y-45.));
 pigment*=1.-(.04+.12*age)*exp(-.37*folds*folds)*smoothstep(43.,54.,-y)*(1.-smoothstep(61.,82.,-y));
 float wrinkles=.5+.5*cos(.99*y+.002*x*x+pores*.38);
 float fan=smoothstep(9.,19.,dx)*(1.-smoothstep(19.,31.,dx))*exp(-dy*dy*.015);
 pigment*=1.-.25*age*fan*pow(.5+.5*sin(.011*dx*dx+dy*1.54),3.);
 pigment*=1.-(.057+.10*age)*exp(-.76*(upper-3.8)*(upper-3.8))*(1.-smoothstep(9.,15.,abs(dx)));
 pigment*=1.-.17*exp(-.016*(dx*dx*.19+(dy-6.)*(dy-6.)));
 pigment*=1.-.11*exp(-.012*(x*x+(y-landmarks.z+10.)*(y-landmarks.z+10.)));
 pigment*=1.-.128*age*wrinkles*exp(-.002*(y-34.)*(y-34.));
 vec3 hair=mix(vec3(.085,.049,.052),vec3(.62,.59,.58),age*age)*(.74+hairNoise*.53);
 float whisker=abs(lip-11.+.017*x*x+.3*cos(x*.3));
 float moustache=(1.-smoothstep(1.2,5.3,whisker+.078*x+2.7*(pores-.58)))*(.37+.63*smoothstep(.4,4.,x))*(1.-smoothstep(17.,27.,x));
 float beard=smoothstep(11.,22.,-lip+hairNoise*7.)*(1.-smoothstep(13.,30.+style.z*9.,x))*(1.-smoothstep(113.,130.,-y));
 float stubble=max(moustache,beard)*style.z*(.52+.45*hairNoise);
 pigment=mix(pigment,hair,clamp(max(stubble,ink*(.59+.34*hairNoise)),0.,.98));
 col=mix(col,pigment,cheek);
 float fringe=54.-64.*smoothstep(35.,78.,x/style.w)+4.*sin(.12*x+style.x);
 float line=min(fringe, -53.+112.*smoothstep(0.,56.,z));
 float scalp=smoothstep(line-2.,line+3.,y+4.*(pores-.5));
 scalp*=1.-smoothstep(63.,74.,x/style.w)*(1.-smoothstep(-8.,9.,y))*(1.-smoothstep(21.,40.,abs(z+3.)));
 col=mix(col,hair,scalp);
 stain=.913+.083*pores+.048*hairNoise+.037*n(v*.46);
 spec=.014+.028*pores+.009*lips;
 col*=stain;`,
      )
      .replace('result*=.87', 'result*=.847')
  return m
}
export function portrait(group, id, woman, skin, cap, old, variant) {
  const f = shape(id, woman, skin, old, variant)
  const beard = woman
    ? 0
    : id === 0
      ? 0.97
      : old
        ? 1.04
        : id === 8
          ? 0
          : [0.05, 0.68, 0.15, 0.03, 0.94][(id + variant) % 5]
  const m = skinMaterial(f, woman, beard)
  const mesh = new T.Mesh(f.g, m)
  mesh.name = 'skin'
  group.add(mesh)
  const { eye, wide, age } = f
  for (const s of [-1, 1]) {
    // 眼球使用弧面，虹膜随眼球的局部经纬定位。
    patch(
      32,
      20,
      (u, v) => {
        const a = (u - 0.5) * pi,
          b = (v - 0.5) * pi
        return [
          (s * eye.x + 15.5 * sin(a) * cos(b)) * 0.001,
          (eye.y + 13.6 * sin(b)) * 0.001,
          (eye.z - 16.8 + 15.9 * cos(a) * cos(b)) * 0.001,
        ]
      },
      0xf1e1cf,
      16,
    )
  }
  hairStyle(id, woman, cap, wide, age)
}
function hairStyle(id, woman, cap, wide, age) {
  const hair = mix(0x211920, 0xbcb7ae, age * age)
  // 发冠向脑后收束，前缘随额角降低，鬓发在面部材质中渐隐。
  patch(
    64,
    22,
    (u, v) => {
      const a = 2 * pi * (u - 0.5),
        front = cos(a)
      const temple = exp(-((front - 0.01) ** 2) / 0.067)
      const start =
        0.08 -
        0.117 * (1 - sat((front + 0.28) / 1.16)) -
        0.003 * cos(7 * a) +
        0.048 * temple
      const y = start + (0.143 - start) * v
      const w = sqrt(max(0.0001, 1 - ((y - 0.024) / 0.119) ** 2))
      const ripple = 0.0013 * sin(a * 40 + v * 4)
      return [
        sin(a) * wide * (0.084 * w + ripple - 0.01 * temple * (1 - v) ** 4),
        y,
        -0.009 + front * (0.118 * w + ripple),
        mix(hair, 0xc5ad95, 0.046 + 0.042 * sin(a * 29 + v * 3)),
      ]
    },
    hair,
    12,
  )
  if (woman || cap === 0) {
    const height = woman ? 0.198 : 0.179
    drape(
      [
        [0.103, 0.06, 0.064, -0.021],
        [0.134, 0.049, 0.049, -0.034, 0.003],
        [0.145, 0.034, 0.036, -0.04],
        [0.156, 0.051, 0.046, -0.041, 0.003],
        [height, 0.043, 0.04, -0.045, 0.002],
        [height + 0.016, 0.012, 0.011, -0.046],
        [height + 0.018, 0.001, 0.001, -0.047],
      ],
      hair,
      40,
      13,
    )
    ring(0, 0.147, -0.042, 0.042, 0.004, 0xae7940)
    beam(
      [-0.082, 0.153, -0.04],
      [0.089, 0.189, -0.04],
      0.002,
      0.003,
      0xeac080,
      13,
      true,
    )
    if (woman)
      for (let k = 0; k < 6; k++)
        ball(
          0.056 + sin(k * 1.047) * 0.012,
          0.16 + cos(k * 1.047) * 0.012,
          -0.009,
          0.009,
          0.007,
          0.008,
          id % 2 ? 0xb8493c : 0xffd5ad,
        )
  } else if (cap === 2) {
    drape(
      [
        [0.055, 0.085, 0.103, -0.009],
        [0.064, 0.09, 0.108, -0.009, 0.002],
        [0.093, 0.088, 0.104, -0.012, 0.003],
        [0.11, 0.074, 0.092, -0.012, 0.001],
      ],
      0x514639,
      38,
    )
    ring(0, 0.066, -0.009, 0.09, 0.003, 0x816745, 12, 1.2)
    for (const s of [-1, 1])
      beam(
        [s * 0.106, 0.117, 0.011],
        [s * 0.074, -0.01, 0.032],
        0.0026,
        0.0026,
        0x887354,
        12,
        true,
      )
    lathe(
      0,
      0.107,
      -0.01,
      [
        [0.249, 0],
        [0.247, 0.008],
        [0.08, 0.099],
        [0.032, 0.105],
        [0.001, 0.109],
      ],
      0xb6824d,
      0,
      32,
    )
    ring(0, 0.107, -0.01, 0.247, 0.005, 0x8f5630)
    for (let i = 0; i < 24; i++)
      at(0, 0.107, -0.01, (i * pi) / 12, () =>
        beam([0, 0, 0.245], [0, 0.099, 0.082], 0.005, 0.005, 0xdbac6d),
      )
  } else {
    const c = cap === 1 ? 0x292331 : cap === 3 ? 0x907856 : 0x34424e
    drape(
      [
        [0.059, 0.084 * wide, 0.106, -0.009],
        [0.064, 0.091 * wide, 0.111, -0.009, 0.001],
        [0.079, 0.089 * wide, 0.11, -0.009, 0.001],
        [0.091, 0.087 * wide, 0.109, -0.011, 0.002],
        [0.124, 0.081, 0.098, -0.018, 0.002],
        [0.149, 0.062, 0.074, -0.035, 0.002],
        [0.164, 0.043, 0.048, -0.043],
        [0.169, 0.001, 0.001, -0.049],
      ],
      c,
      46,
    )
    for (let i = 0; i < 2; i++)
      ring(
        0,
        0.064 + i * 0.009,
        -0.009,
        0.091 * wide,
        0.0019,
        mix(c, 0xe7d3b1, 0.23),
        12,
        1.22 / wide,
      )
    for (const s of [-1, 1])
      patch(
        6,
        14,
        (u, v) => [
          s *
            (0.023 +
              0.025 * v +
              (cap === 1 ? 0.142 : 0.013) * v * v +
              (u - 0.5) * 0.025),
          0.131 - (cap === 1 ? 0.077 : 0.211) * v + 0.007 * sin(pi * u),
          -0.092 - 0.061 * sin(v * 1.62) + 0.018 * v * v,
        ],
        c,
        12,
      )
  }
}
const restHand = points(hand.p[0]),
  joints = points(hand.j)
const hands = new Map()
// 每种握法用十五段指骨的静态姿态解算一次，再由腕骨逐帧定位。
// 手局部坐标的 Y 轴指向掌心一侧，Z 轴沿中指，X 轴朝拇指。
function makeHand(mode, s, skin) {
  const key = [mode, s, skin].join('/')
  if (hands.has(key)) return hands.get(key)
  const grip = mode === 'rod',
    cup = mode === 'cup',
    support = mode === 'up',
    loose = mode === 'rest'
  const matrices = []
  const pivot = (i) => new V().fromArray(joints, 3 * i)
  for (let i = 0; i < 5; i++) {
    let at = pivot(i * 4)
    for (let j = 0; j < 3; j++) {
      const a = pivot(i * 4 + j),
        b = pivot(i * 4 + j + 1),
        dir = b.clone().sub(a)
      let target
      if (i === 0) {
        const chain = grip
          ? [
              [0.4, 0.76, 0.42],
              [-0.29, 0.43, 0.85],
              [-0.65, -0.24, 0.81],
            ]
          : cup
            ? [
                [0.8, 0.46, 0.29],
                [0.67, 0.4, 0.6],
                [0.33, 0.4, 0.9],
              ]
            : [
                [0.74, 0.55, 0.4],
                [0.52, 0.35, 0.8],
                [0.24, 0.24, 0.9],
              ]
        target = new V(...chain[j]).normalize()
      } else {
        const flex =
          (grip
            ? [1.08, 2.51, 3.81]
            : cup
              ? [0.32, 0.72, 1.02]
              : support
                ? [0.09, 0.29, 0.41]
                : loose
                  ? [0.36, 0.74, 1.02]
                  : [0.08, 0.19, 0.24])[j] +
          (i - 2) * 0.043
        target = new V(
          (2.38 - i) * (grip ? 0.028 : 0.088),
          sin(flex),
          cos(flex),
        ).normalize()
      }
      const rot = new T.Quaternion().setFromUnitVectors(
        dir.clone().normalize(),
        target,
      )
      const tr = at.clone().sub(a.clone().applyQuaternion(rot))
      matrices.push(
        new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(tr),
      )
      at.addScaledVector(target, dir.length())
    }
  }
  const p = [],
    t = [],
    v = [],
    color = rgb(skin)
  const cupFrame = new T.Quaternion().setFromEuler(
    new T.Euler(-0.012, -0.045, 1.26, 'YXZ'),
  )
  const undo = cupFrame.clone().invert(),
    mount = new V(0, 12, 94)
  const vertex = new V(),
    temp = new V()
  for (let i = 0; i < hand.w.length; i++) {
    const base = new V().fromArray(restHand, 3 * i)
    vertex.copy(base)
    for (const [bone, w] of hand.w[i])
      vertex.addScaledVector(
        temp.copy(base).applyMatrix4(matrices[bone]).sub(base),
        w * 0.001,
      )
    // 手指沿瓷碗壁包拢。先把指垫放到碗坐标，再将曲率补偿带回掌骨。
    if (cup) {
      const grip = sat((base.z - 44) / 59)
      vertex.sub(mount).applyQuaternion(cupFrame)
      const dz = vertex.z,
        y = vertex.y + 38
      const fall = sat((59 - y) / 42)
      const target =
        (y < 16 ? 51 : 91 - 39 * fall * fall) + sat((y - 57) / 36) * 8
      const radius = hypot(105 + vertex.x, dz)
      const wrap = 1.4 + fall * 16 + Math.max(0, dz - 25) * 0.14
      const inset = sat((radius - target + 4) / 13)
      const gap = max(0, radius - target)
      const adjust = min(0.52 * gap, wrap) * grip * inset
      vertex.x -= adjust
      if (vertex.y > 39) vertex.x -= 12 * sat((vertex.y - 39) / 18)
      // 沿碗圈和口沿留出釉层的厚度，避免伸入盛饭的内壁。
      if (y > 5 && y < 100) {
        const rim =
          y < 16
            ? 43
            : y < 33
              ? 43 + (29 * (y - 16)) / 17
              : y < 57
                ? 72 + (17 * (y - 33)) / 24
                : y < 72
                  ? 89 + (9 * (y - 57)) / 15
                  : 99
        vertex.x = max(
          vertex.x,
          sqrt(max(0, (rim + 3.35) ** 2 - dz * dz)) - 105,
        )
      }
      vertex.applyQuaternion(undo).add(mount)
    }
    const tail = sat(-base.z / 48)
    const width = 1 - 0.32 * tail
    p.push(
      s * (vertex.x + tail * 1.7) * 0.001 * width,
      (vertex.y + tail * 3) * 0.001 * width,
      vertex.z * 0.001,
    )
    const warm = sat((base.z - 90) * 0.019)
    const knuckle = gauss((base.z - 94) / 11, (base.y + 8) / 12)
    const bed =
      hand.w[i].some(([bone]) => bone % 3 === 2) && base.y < 26 ? 0.12 : 0
    t.push(
      color[0] * (0.96 - 0.06 * knuckle + bed),
      color[1] * (0.96 - 0.096 * warm - 0.11 * knuckle + bed),
      color[2] * (0.96 - 0.072 * warm - 0.085 * knuckle + bed),
      11,
    )
    v.push(0, 0)
  }
  const g = geometry(p, s < 0 ? fingers.slice().reverse() : fingers, t, v)
  shade(g, 0.9)
  hands.set(key, g)
  return g
}
let palmMaterial
export function palm(group, s, skin, mode) {
  if (!palmMaterial) {
    palmMaterial = surface()
    palmMaterial.uniforms.arm = { value: new T.Matrix4() }
    palmMaterial.vertexShader =
      'uniform mat4 arm;\n' +
      palmMaterial.vertexShader
        .replace(
          'p=(world*vec4(position,1.)).xyz;',
          `
 float k=smoothstep(-.021,.031,position.z);
 p=(world*mix(arm*vec4(position,1.),vec4(position,1.),k)).xyz;`,
        )
        .replace(
          'mat3(world)*normal',
          'mat3(world)*mix(mat3(arm)*normal,normal,k)',
        )
  }
  const mesh = new T.Mesh(makeHand(mode, s, skin), palmMaterial)
  mesh.userData.mode = mode
  group.add(mesh)
}
export function gripType(action, s, lamp, porter) {
  if (
    (s === 1 && (lamp || porter || action === 'chop' || action === 'turn')) ||
    action === 'drum' ||
    (s === -1 && (action === 'rice' || action === 'serve'))
  )
    return 'rod'
  if (action === 'receive' || action === 'eat') return 'cup'
  if (action === 'rice' || action === 'show') return 'up'
  if (['chat', 'greet', 'vendor', 'buy', 'watch'].includes(action))
    return 'open'
  return 'rest'
}
