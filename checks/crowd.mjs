import { build } from 'esbuild'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const fair of [false, true]) {
    const p = await browser.newPage({ offline: true })
    p.on('pageerror', console.error)
    const code = (
      await build({
        stdin: {
          resolveDir: process.cwd(),
          contents: `
import {market} from './src/market.js'
import {festival,updateFair} from './src/festival.js'
import {actors,updateActors} from './src/people.js'
import {views,free,useFair} from './src/walk.js'
import {targets} from './src/model.js'
if(${fair}){useFair();festival()}else market()
const pos=actors.map(a=>a.center)
const invalid=views.filter(([,x,z])=>!free(x,z,pos))
// 寺院实景碰撞网格上四向搜索。以 0.25 米网格验证门、台面及两塔院连通。
const unreachable=[]
if(${fair}){
 const queue=[[0,324]], visited=new Set(['0,324'])
 for(let k=0;k<queue.length;k++){
  const [x,z]=queue[k]
  for(const [u,v] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
   const key=u+','+v
   if(!visited.has(key)&&free(u/4,v/4)){
    visited.add(key)
    queue.push([u,v])
   }
  }
 }
 for(const [name,x,z] of views)
 if(!visited.has(Math.round(x*4)+','+Math.round(z*4)))unreachable.push(name)
}
const walkers=actors.filter(a=>a.walk)
const overlap=new Set(),moving=[]
let min=100
for(let step=0;step<900;step++){
 const t=step/20
 if(${fair})updateFair(t)
 updateActors(t,.05,{x:views[0][1],z:views[0][2]})
 if(step%5)continue
 if(step%100===0)moving.push(walkers.filter(a=>a.speed>.1).length)
 for(let i=0;i<actors.length;i++)for(let j=0;j<i;j++){
   const a=actors[i],b=actors[j]
   if(Math.abs(a.root.position.y-b.root.position.y)>.6)continue
   const d=a.root.position.distanceTo(b.root.position)
   min=Math.min(d,min)
   if(d<.619)overlap.add([a.action,a.center,b.action,b.center].join('/'))
 }
}
const stuck=walkers.filter(a=>a.steps<6).map(a=>a.center)
window.result={actors:actors.length,walkers:walkers.length,targets:targets.length,unreachable,invalid,overlap:[...overlap],min,moving,stuck}
`,
        },
        bundle: true,
        write: false,
      })
    ).outputFiles[0].text
    await p.addScriptTag({ content: code })
    const report = await p.evaluate(() => window.result)
    console.log({ fair, ...report })
    assert.deepEqual(report.unreachable, [])
    assert.deepEqual(report.invalid, [])
    assert.deepEqual(report.overlap, [])
    assert.deepEqual(report.stuck, [])
    assert.ok(report.moving.at(-1) > 0.65 * report.walkers)
    await p.close()
  }
} finally {
  await browser.close()
}
