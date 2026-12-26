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
await writeFile(
  'index.html',
  source.replace(
    '<!--runtime-->',
    () =>
      `<!--\n${license}-->\n<script>${output.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`,
  ),
)
