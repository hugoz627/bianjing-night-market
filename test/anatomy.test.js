import test from 'node:test'
import assert from 'node:assert/strict'
import data from '../src/anatomy.json' with { type: 'json' }

function numbers(value) {
  return new Int16Array(
    Uint8Array.from(atob(value), (c) => c.charCodeAt(0)).buffer,
  )
}

for (const [name, mesh, count, faces, shapes] of [
  ['头颈', data.head, 4409, 4382, 4],
  ['掌指', data.hand, 1709, 1698, 1],
]) {
  test(name + '各形变共享一张连通曲面', () => {
    assert.equal(mesh.p.length, shapes)
    for (const p of mesh.p) assert.equal(numbers(p).length, count * 3)
    const ids = numbers(mesh.f)
    assert.equal(ids.length, faces * 4)
    const links = Array.from({ length: count }, () => new Set())
    for (let i = 0; i < ids.length; i += 4)
      for (let j = 0; j < 4; j++) links[ids[i + j]].add(ids[i + ((j + 1) % 4)])
    const visited = new Set([0])
    for (const i of visited) for (const j of links[i]) visited.add(j)
    assert.equal(visited.size, count)
  })
}

test('颈部有渐变权重，五指共十五段影响掌指顶点', () => {
  const neck = numbers(data.head.neck)
  assert.equal(neck.length, 4409)
  assert.ok(neck.filter((x) => x > 0 && x < 1000).length > 100)
  assert.equal(data.hand.w.length, 1709)
  assert.deepEqual(
    new Set(data.hand.w.flat().map(([id]) => id)),
    new Set(Array.from({ length: 15 }, (_, i) => i)),
  )
})
