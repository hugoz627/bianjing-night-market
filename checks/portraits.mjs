// 两版以同样的固定步长运行原有的人物、灯光与交易逻辑。只在取样时绘制，节省回归时间。
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
const old = process.argv.includes('--old')
const root = process.env.DEST || 'docs/people/' + (old ? '915c728' : 'current')
await mkdir(root, { recursive: true })
const code = (
  await build({
    stdin: {
      resolveDir: process.cwd(),
      contents: `
import * as T from 'three'
import {actors,updateActors} from './src/people.js'
import {setup} from './src/render.js'
import {market} from './src/market.js'
import {festival,updateFair} from './src/festival.js'
import {useFair,views,visit} from './src/walk.js'
const fair=!!document.body.dataset.fair
const renderer = new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
const camera = new T.PerspectiveCamera(65,1,.043,230)
document.body.appendChild(renderer.domElement)
if(fair){useFair();festival()}else market()
const view=setup(renderer,camera,fair)
view.resize(1)
let tick=0
window.snap=([name,sec,spot,fov=65,cam])=>{
 let p=visit(spot)
 while (tick<Math.round(sec*20)){
 tick++
 if(fair)updateFair(tick/20)
 updateActors(tick/20,.05,p)
 }
 camera.position.set(p.x,1.6,p.z)
 camera.rotation.set(p.pitch,p.yaw+Math.PI,0,'YXZ')
 if(cam){camera.position.fromArray(cam);camera.lookAt(...cam.slice(3))}
 camera.fov=fov
 camera.updateProjectionMatrix()
 view.draw(tick/20)
 return actors.filter(a=>Math.hypot(a.root.position.x-p.x,a.root.position.z-p.z)<5).map(a=>[a.action,a.id,!!a.lamp,...a.root.position.toArray().map(x=>+x.toFixed(3)),+a.root.rotation.y.toFixed(3),+a.size.toFixed(3)])
}
`,
    },
    bundle: true,
    write: false,
    plugins: old
      ? [
          {
            name: 'baseline',
            setup(b) {
              b.onLoad({ filter: /\/src\/.*\.js$/ }, ({ path }) => ({
                contents: execFileSync(
                  'git',
                  ['show', '956ef4dfc65505ed02f706300aeb98aa99c1412c:' + relative(process.cwd(), path)],
                  { encoding: 'utf8' },
                ),
              }))
            },
          },
        ]
      : [],
  })
).outputFiles[0].text
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const [id, shots] of Object.entries(
    JSON.parse(await readFile('checks/lenses.json', 'utf8')),
  )) {
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 900 },
    })
    page.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) console.log(m.text())
    })
    page.on('pageerror', console.error)
    await page.setContent(
      '<style>body{margin:0}</style><body ' +
        (id.startsWith('fair') ? 'data-fair="1"' : '') +
        '>',
    )
    await page.addScriptTag({ content: code })
    for (const shot of shots) {
      const info = await page.evaluate((data) => window.snap(data), shot)
      if (process.env.INFO) console.log(shot[0], JSON.stringify(info))
      if (!process.env.ONLY || new RegExp(process.env.ONLY).test(shot[0]))
        await page.screenshot({
          path: root + '/' + shot[0] + '.jpg',
          quality: 96,
        })
    }
    await page.close()
  }
} finally {
  await browser.close()
}
