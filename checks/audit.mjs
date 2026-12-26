import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chrome' })
try {
  const p = await b.newPage()
  const code = (
    await build({
      stdin: {
        contents: `
import * as T from 'three'
import {market} from './src/market.js'
import {actors} from './src/people.js'
import {views,free,blocks} from './src/walk.js'
import {targets,groups} from './src/model.js'
market()
const levels=[]
for(const a of actors) {
 const bounds=new T.Box3().setFromObject(a.root,true)
 levels.push(bounds.max.y)
}
const positions=actors.map(a=>a.center)
window.result={actors:actors.length,static:actors.filter(a=>!a.walk).length,observations:targets.length,
height:[Math.min(...levels),Math.max(...levels)],groupCount:groups.length,invalid:views.filter(([,x,z])=>!free(x,z,positions)),
stuck:actors.filter(a=>!free(...a.center)&&a.center[1]<132&&a.action==='stand').map(a=>[a.action,a.center]),
overlap:actors.filter((a,i)=>positions.some(([x,z],j)=>i!==j&&Math.hypot(x-a.center[0],z-a.center[1])<.62)).map(a=>[a.action,a.center]),
blocks:blocks.length}
`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
    })
  ).outputFiles[0].text
  await p.addScriptTag({ content: code })
  const r = await p.evaluate(() => window.result)
  console.log(r)
  assert.equal(r.observations, 27)
  assert.ok(r.height[0] > 1.53 && r.height[1] < 1.86)
  assert.deepEqual(r.invalid, [])
  assert.deepEqual(r.overlap, [])
  assert.deepEqual(r.stuck, [])
} finally {
  await b.close()
}
