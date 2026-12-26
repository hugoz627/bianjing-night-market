import * as T from 'three'
import { scale, visit, views, walk, nearest } from './walk.js'
import { targets } from './model.js'
import { setup } from './render.js'
import { actors, updateActors } from './people.js'
import { market } from './market.js'
const $ = (id) => document.getElementById(id)
function label(element, text) {
  if (element.textContent !== text) element.textContent = text
}
const world = $('world'),
  panel = $('panel'),
  article = panel.querySelector('article')
function fail() {
  $('status').hidden = false
  $('ui').hidden = true
  $('status').textContent =
    '三维画面未能载入。请使用支持 WebGL 2 的浏览器，开启硬件加速后刷新。'
}
world.addEventListener('webglcontextlost', fail)
function init() {
  const renderer = new T.WebGLRenderer({
    canvas: world,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(65, 1, 0.043, 230)
  market()
  const view = setup(renderer, camera)
  let p = visit(0),
    level = 1
  let contact = null,
    drag = null,
    stick = null,
    right = 0,
    forward = 0
  const keys = new Set(),
    pad = $('joystick')
  const resetInput = () => {
    drag = stick = null
    right = forward = 0
    keys.clear()
    pad.firstChild.style.transform = ''
  }
  function go(i) {
    resetInput()
    p = visit(i)
    contact = nearest(p, targets)
    panel.close()
  }
  function dialog(html) {
    resetInput()
    article.innerHTML = html
    panel.showModal()
    panel.scrollTop = 0
  }
  function inspect() {
    if (contact)
      dialog(
        `<small>${contact.source}</small><h2>${contact.title}</h2><p>${contact.detail}</p><p>所在位置　${contact.x < 0 ? '西' : '东'} ${Math.abs(contact.x).toFixed(1)} 米　南 ${contact.z.toFixed(1)} 米</p>`,
      )
  }
  const resize = () => view.resize(level)
  resize()
  addEventListener('resize', resize)
  $('guide').onclick = () => {
    dialog(`<small>桥心坐标　/　米</small><h2>街市导览</h2><p>x ${p.x.toFixed(2)}　z ${p.z.toFixed(2)}　已走 ${p.travel.toFixed(2)} 米</p>
  ${views.map(([name], index) => '<button data-spot="' + index + '">' + name + '</button>').join('')}
  <p>用 WASD 或方向键行走，拖动画面环顾。靠近并面向摊位，按 E 或点看摊。选「桥心南行」可沿街中线直走。触屏左下摇杆移动，另一指转向。点复位或按 R 回到州桥，H 隐藏界面，Esc 关闭说明。</p>
  <label>画质　<select id="quality"><option>流畅</option><option>均衡</option><option>精细</option></select></label>`)
    for (const b of article.querySelectorAll('button'))
      b.onclick = () => go(Number(b.dataset.spot))
    $('quality').selectedIndex = level
    $('quality').onchange = (e) => {
      level = e.target.selectedIndex
      resize()
    }
  }
  $('research').onclick = () => dialog($('notes').innerHTML)
  $('close').onclick = () => panel.close()
  $('inspect').onclick = inspect
  $('hide').onclick = $('restore').onclick = () => {
    resetInput()
    $('restore').hidden = !$('restore').hidden
    $('ui').hidden = !$('ui').hidden
  }
  $('reset').onclick = () => go(0)
  addEventListener('blur', resetInput)
  document.addEventListener('visibilitychange', resetInput)
  addEventListener('keydown', (e) => {
    if (panel.open || e.metaKey || e.altKey || e.ctrlKey) return
    keys.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyR') go(0)
    if (e.code === 'KeyH') $('hide').click()
    if (e.code === 'KeyE') inspect()
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  function joystick(e) {
    const rect = pad.getBoundingClientRect(),
      x = e.clientX - rect.x - rect.width / 2,
      y = e.clientY - rect.y - rect.height / 2
    const length = Math.max(35, Math.hypot(x, y))
    right = x / length
    forward = -y / length
    pad.firstChild.style.transform =
      'translate(' + right * 35 + 'px,' + -forward * 35 + 'px)'
  }
  pad.onpointerdown = (e) => {
    stick = e.pointerId
    pad.setPointerCapture(stick)
    joystick(e)
  }
  pad.onpointermove = (e) => {
    if (stick === e.pointerId) joystick(e)
  }
  pad.onlostpointercapture = pad.onpointercancel = () => {
    stick = null
    right = forward = 0
    pad.firstChild.style.transform = ''
  }
  world.onpointerdown = (e) => {
    if (drag !== null || e.button !== 0) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
    world.setPointerCapture(e.pointerId)
  }
  world.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const rate = 3.4 / Math.max(480, innerWidth)
    p.yaw -= (e.clientX - drag.x) * rate
    p.pitch = Math.max(
      -1.34,
      Math.min(1.29, p.pitch - (e.clientY - drag.y) * rate),
    )
    drag.x = e.clientX
    drag.y = e.clientY
  }
  world.onlostpointercapture = world.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) drag = null
  }
  $('status').hidden = true
  $('ui').hidden = false
  let last = performance.now(),
    elapsed = 0
  const has = (a, b) => Number(keys.has(a) || keys.has(b))
  function frame(now) {
    const dt = Math.max(0, Math.min(0.1, (now - last) * 0.001))
    last = now
    elapsed += dt
    if (!panel.open) {
      const nearby = []
      for (const a of actors) {
        const { x, z } = a.root.position
        if (Math.abs(p.z - z) < 2) {
          const add = (a, b) => {
            if (Math.hypot(a - p.x, b - p.z) > 0.44) nearby.push([a, b])
          }
          add(x, z)
          if (a.porter)
            for (const s of [-1, 1])
              add(
                x +
                  0.19 * Math.cos(a.root.rotation.y) +
                  s * 0.85 * Math.sin(a.root.rotation.y),
                z +
                  s * 0.85 * Math.cos(a.root.rotation.y) -
                  0.19 * Math.sin(a.root.rotation.y),
              )
        }
      }
      walk(
        p,
        forward + has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'),
        right + has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'),
        dt,
        nearby,
      )
      contact = nearest(p, targets)
      $('inspect').hidden = !contact
      if (contact)
        label(
          $('inspect'),
          (contact.source.startsWith('街铺') ? '访店 · ' : '看摊 · ') +
            contact.title,
        )
      const place =
        Math.abs(p.z) < 12
          ? '州桥'
          : p.z < 17
            ? '汴河沿岸'
            : Math.abs(p.x) > 9 && [43, 95].some((z) => Math.abs(p.z - z) < 2)
              ? '支巷'
              : p.z < 78
                ? '桥南市集'
                : '夏月市食'
      const bearing = ['南', '东南', '东', '东北', '北', '西北', '西', '西南'][
        ((Math.round((p.yaw * 4) / Math.PI) % 8) + 8) % 8
      ]
      label($('location'), place + '　/　朝' + bearing)
    }
    updateActors(elapsed, dt, p)
    camera.position.set(p.x, scale.eye, p.z)
    camera.rotation.set(p.pitch, p.yaw + Math.PI, 0, 'YXZ')
    view.draw(elapsed)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
try {
  init()
} catch (error) {
  fail()
  console.error(error)
}
