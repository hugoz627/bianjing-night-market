import * as T from 'three'
const reduced = new WeakMap(),
  refined = new WeakMap()
// 按空间格聚类，保留原来的肤色、关节权重及局部材质坐标。
export function reduceMesh(g, cell) {
  if (!reduced.has(g)) reduced.set(g, new Map())
  const cache = reduced.get(g)
  if (cache.has(cell)) return cache.get(cell)
  const map = new Map(),
    groups = [],
    id = [],
    { position } = g.attributes
  for (let i = 0; i < position.count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)]
      .map((v) => Math.round(v / cell))
      .join('/')
    if (!map.has(key)) {
      map.set(key, groups.length)
      groups.push([])
    }
    const group = map.get(key)
    id.push(group)
    groups[group].push(i)
  }
  const simple = new T.BufferGeometry()
  for (const [name, attr] of Object.entries(g.attributes)) {
    const n = attr.itemSize,
      arr = new Float32Array(groups.length * n)
    groups.forEach((list, i) => {
      for (let j = 0; j < n; j++)
        for (const k of list)
          arr[n * i + j] += attr.array[k * n + j] / list.length
      if (name === 'tint') arr[n * i + 3] = attr.array[n * list[0] + 3]
    })
    simple.setAttribute(name, new T.BufferAttribute(arr, n))
  }
  const idx = g.index.array,
    tri = []
  for (let i = 0; i < idx.length; i += 3) {
    const a = id[idx[i]],
      b = id[idx[i + 1]],
      c = id[idx[i + 2]]
    if (a !== b && a !== c && b !== c) tri.push(a, b, c)
  }
  simple.setIndex(tri)
  cache.set(cell, simple)
  return simple
}
// 近看时沿共享边细分，在两端切平面上拟合弧线，保留原有眼睑、唇线等位置。
export function refineMesh(g) {
  if (refined.has(g)) return refined.get(g)
  const result = new T.BufferGeometry(),
    idx = g.index.array
  const { position, normal } = g.attributes
  const pairs = [],
    ids = new Map(),
    tri = []
  function mid(a, b) {
    const key = Math.min(a, b) * 65536 + Math.max(a, b)
    if (!ids.has(key)) {
      ids.set(key, position.count + pairs.length)
      pairs.push([a, b])
    }
    return ids.get(key)
  }
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2]
    const ab = mid(a, b),
      bc = mid(b, c),
      ca = mid(c, a)
    tri.push(a, ab, ca, ab, b, bc, bc, c, ca, ca, ab, bc)
  }
  for (const [name, attr] of Object.entries(g.attributes)) {
    const n = attr.itemSize,
      data = new Float32Array(n * (attr.count + pairs.length))
    data.set(attr.array)
    pairs.forEach(([a, b], i) => {
      const j = (attr.count + i) * n
      for (let k = 0; k < n; k++)
        data[j + k] = (data[a * n + k] + data[b * n + k]) * 0.5
      if (name !== 'position') return
      let u = 0,
        v = 0
      for (let k = 0; k < 3; k++) {
        const delta = data[b * 3 + k] - data[a * 3 + k]
        u += delta * normal.array[a * 3 + k]
        v += delta * normal.array[b * 3 + k]
      }
      for (let k = 0; k < 3; k++)
        data[j + k] +=
          0.117 * (v * normal.array[b * 3 + k] - u * normal.array[a * 3 + k])
    })
    result.setAttribute(name, new T.BufferAttribute(data, n))
  }
  result.setIndex(tri)
  result.computeVertexNormals()
  refined.set(g, result)
  return result
}
export function detailMesh(mesh, d, face) {
  const lod = (mesh.detail ??= mesh.geometry)
  if (d < (mesh.level === 0 ? 2.67 : 2.4)) {
    if (mesh.level !== 0) mesh.geometry = refineMesh(lod)
    mesh.level = 0
  } else if (d > (mesh.level === 3 ? 15.8 : 17)) {
    if (mesh.level !== 3) mesh.geometry = reduceMesh(lod, face ? 0.014 : 0.018)
    mesh.level = 3
  } else if (d > (mesh.level === 2 ? 6.4 : 7.1)) {
    if (mesh.level !== 2) mesh.geometry = reduceMesh(lod, face ? 0.006 : 0.009)
    mesh.level = 2
  } else {
    mesh.geometry = lod
    mesh.level = 1
  }
}
