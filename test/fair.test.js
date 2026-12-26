import test from 'node:test'
import assert from 'node:assert/strict'
import {
  scale,
  useFair,
  free,
  views,
  visit,
  walk,
  elevation,
} from '../src/walk.js'
useFair()
test('寺门在水池之南，直行向北，复位回到灯市', () => {
  const p = visit(0)
  assert.equal(views.length, 19)
  walk(p, 1, 0, 17 / scale.speed)
  assert.ok(Math.abs(p.z - 64) < 1e-8)
  assert.equal(visit(0).z, 81)
  assert.equal(free(29.5, 41), false)
  assert.equal(free(0, 88.25), false)
})
test('前后各十级石阶共升降一米六，平台两侧塔院保持地面标高', () => {
  const p = visit(8)
  for (let i = 0; i <= 10; i++) {
    assert.ok(Math.abs(elevation(0, 36 - 0.4 * i) - 0.16 * i) < 1e-8)
    assert.ok(Math.abs(elevation(0, 10 + 0.4 * i) - 0.16 * i) < 1e-8)
  }
  walk(p, 1, 0, 5 / scale.speed)
  assert.equal(elevation(p.x, p.z), 1.6)
  assert.equal(elevation(14, 22), 0)
})
