import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=p=>readFile(p,'utf8')
const {sha256}=JSON.parse(await read('data/anatomy.json'))
if(createHash('sha256').update(await readFile('data/anatomy.bin')).digest('hex')!==sha256)throw Error('解剖数据校验失败')
const js=(await build({entryPoints:['src/app.js'],format:'iife',bundle:true,write:false,loader:{'.glb':'binary','.bin':'binary'},target:'es2021',minify:true,legalComments:'none'})).outputFiles[0].text
const html=(await read('src/shell.html')).replace('/*CSS*/',await read('src/style.css')).replace('<!--LICENSE-->','<!-- Three.js\n'+await read('node_modules/three/LICENSE')+' -->').replace('/*JS*/',()=>js.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
console.log('观络 · dist/index.html  '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MB')
