import * as T from 'three'
import {
  scale,
  elevation,
  useFair,
  visit,
  views,
  walk,
  nearest,
} from './walk.js'
import { targets } from './model.js'
import { setup } from './render.js'
import { actors, updateActors } from './people.js'
import { market } from './market.js'
import { audible, enableSound, listen } from './ambience.js'
import { festival, updateFair, fairPlace, timer } from './festival.js'
const fair = !!document.body.dataset.fair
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
  if (fair) {
    useFair()
    festival()
  } else market()
  const view = setup(renderer, camera, fair)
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
    until = 0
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
  let until = 0
  function inspect() {
    if (contact?.activate) {
      label($('feedback'), contact.activate())
      until = performance.now() + 4300
      return
    }
    if (contact)
      dialog(
        `<small>${contact.source}</small><h2>${contact.title}</h2><p>${contact.detail}</p><p>所在位置　${contact.x < 0 ? '西' : '东'} ${Math.abs(contact.x).toFixed(1)} 米　南 ${contact.z.toFixed(1)} 米</p>`,
      )
  }
  const resize = () => view.resize(level)
  resize()
  addEventListener('resize', resize)
  $('guide').onclick = () => {
    dialog(`<small>${fair ? '水灯池心' : '桥心'}坐标　/　米</small><h2>${fair ? '上元导览' : '街市导览'}</h2><p>x ${p.x.toFixed(2)}　z ${p.z.toFixed(2)}　已走 ${p.travel.toFixed(2)} 米${fair ? '　台高 ' + elevation(p.x, p.z).toFixed(2) + ' 米' : ''}</p>
  ${views.map(([name], index) => '<button data-spot="' + index + '">' + name + '</button>').join('')}
  <p>用 WASD 或方向键行走，拖动画面环顾。${fair ? '面向诗牌、青伞、水灯或乐棚，按 E 或点提示。可经两廊和塔院绕至殿后。' : '靠近并面向摊位，按 E 或点看摊。选「桥心南行」可沿街中线直走。'}触屏左下摇杆移动，另一指转向。点复位或按 R 回到起点，H 隐藏界面，Esc 关闭说明。</p>
  <label>画质　<select id="quality"><option>流畅</option><option>均衡</option><option>精细</option></select></label>　<label><input type="checkbox" id="sound" ${audible ? 'checked' : ''}> 本地环境声</label>`)
    for (const b of article.querySelectorAll('button'))
      b.onclick = () => go(Number(b.dataset.spot))
    $('sound').onchange = async (e) => {
      const input = e.target
      input.disabled = true
      try {
        await enableSound(input.checked)
        input.disabled = false
      } catch {
        input.checked = false
        input.parentElement.textContent = '当前浏览器不支持环境声'
      }
    }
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
          contact.prompt ||
            (contact.source.startsWith('街铺') ? '访店 · ' : '看摊 · ') +
              contact.title,
        )
      const place = fair
        ? fairPlace(p)
        : Math.abs(p.z) < 12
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
    $('feedback').hidden = now >= until
    if (fair) updateFair(elapsed)
    p.cull = true
    updateActors(elapsed, dt, p)
    listen(p, actors, elapsed, fair, timer())
    camera.position.set(p.x, scale.eye + elevation(p.x, p.z), p.z)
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
