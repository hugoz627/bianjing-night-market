import test from 'node:test'
import assert from 'node:assert/strict'
import {
  scale,
  views,
  visit,
  walk,
  nearest,
  block,
  blocks,
  free,
} from '../src/walk.js'
test('朝南的右侧为西，平移、斜行均按米制步速', () => {
  const p = visit(8)
  assert.equal(scale.eye, 1.6)
  walk(p, 0, 1, 1)
  assert.ok(Math.abs(p.x + 1.45) < 1e-9)
  walk(p, 1, 1, 1)
  assert.ok(Math.abs(p.travel - 2.9) < 1e-9)
})
test('桥心往返，南桥头到南界正好 120 米', () => {
  const p = visit(8)
  walk(p, 1, 0, 12 / scale.speed)
  assert.ok(Math.abs(p.z - 12) < 1e-8)
  walk(p, 1, 0, 120 / scale.speed)
  assert.ok(p.z > 131.9 && p.z <= 132)
  walk(p, -1, 0, p.z / scale.speed)
  assert.ok(Math.abs(p.z) < 1e-8)
})
test('桥栏和岸线会挡住相机，不能抄近路进水里', () => {
  const p = visit(8)
  walk(p, 0, -1, 20)
  assert.ok(p.x > 8.3 && p.x < 8.43)
  assert.equal(free(12, 11.9), false)
  assert.equal(free(26, 12.2), false)
  assert.equal(free(26, 14), true)
  assert.equal(free(26, 19), false)
  assert.equal(free(26, 43), true)
  assert.equal(free(26, 95), true)
  assert.equal(free(26, 100), false)
})
test('斜撞摊架可以贴边退开，超大位移也不会越过薄墙', () => {
  block(0, 1, 4, 0.06)
  const p = visit(8)
  walk(p, 1, 0, 10)
  assert.ok(p.z > 0.6 && p.z < 0.72)
  walk(p, 1, 1, 1)
  assert.ok(p.x < -1)
  walk(p, -1, 0, 1)
  assert.ok(p.z < 0)
  blocks.length = 0
})
test('移动行人挡路后可继续，复位清零里程', () => {
  const p = visit(8)
  walk(p, 1, 0, 2, [[0, 1]])
  assert.ok(p.z < 0.57)
  walk(p, 1, 0, 2)
  assert.ok(p.z > 3)
  assert.equal(visit(0).travel, 0)
  assert.ok(views.every((_, i) => free(visit(i).x, visit(i).z)))
})
test('近处面向的商品优先，身后和远处不触发', () => {
  const p = visit(8)
  const far = { x: 0, z: 3.5 },
    back = { x: 0, z: -0.1 },
    near = { x: 0.4, z: 1 }
  assert.equal(nearest(p, [far, back, near]), near)
  assert.equal(nearest(p, [far, back]), undefined)
})
