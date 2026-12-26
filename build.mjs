import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'

const output = await build({
  entryPoints: ['src/main.js'],
  format: 'iife',
  write: false,
  bundle: true,
  minify: true,
  supported: { 'template-literal': false },
  legalComments: 'none',
  target: 'es2020',
})
const read = (path) => readFile(path, 'utf8')
const source = await read('src/page.html')
const license = await read('docs/three-LICENSE.txt')
const notes = await read('src/notes.html')
const fair = source
  .replace('<body>', '<body data-fair="1">')
  .replaceAll('州桥夜市', '大相国寺元宵庙会')
  .replace('夏<br>夜', '上<br>元')
  .replace('lantern.html">赴元宵庙会', 'index.html">回州桥夜市')
  .replace('E 看摊　·　R 回桥', 'E 赏灯　·　R 回山门')
  .replace(/<template[^]*?<\/template>/, () => notes)
for (const [name, page] of [
  ['index', source],
  ['lantern', fair],
])
  await writeFile(
    name + '.html',
    page.replace(
      '<!--runtime-->',
      () =>
        `<!--\n${license}-->\n<!-- 头颈及掌指改编自 MakeHuman hm08 核心数据，CC0，版本 a8bc2d54ff0ac92e78ff71431b1023eda42bf482。使用清单见 docs/people/model.md。 -->\n<script>${output.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`,
    ),
  )
