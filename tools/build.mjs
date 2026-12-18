import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const formal=process.argv.includes('--public')
if(formal)await import('./review-status.mjs')
const read=p=>readFile(p,'utf8')
for(const [description,file] of [['anatomy','anatomy.bin'],['atlas','atlas.bin'],['paths','lung-meridian.glb']]){
 const {sha256}=JSON.parse(await read('data/'+description+'.json'))
 if(createHash('sha256').update(await readFile('data/'+file)).digest('hex')!==sha256)throw Error('数据版本不匹配 '+file)
}
const js=(await build({entryPoints:['src/app.js'],format:'iife',bundle:true,write:false,loader:{'.html':'text','.glb':'binary','.bin':'binary'},target:'es2021',minify:true,legalComments:'none'})).outputFiles[0].text
const html=(await read('src/shell.html')).replace('/*CSS*/',await read('src/style.css')+'\n'+await read('src/home.css')).replace('<!--LICENSE-->','<!-- Three.js\n'+await read('node_modules/three/LICENSE')+' -->').replace('/*JS*/',()=>js.replace(/<\/script/gi,'<\\/script'))
await mkdir('dist',{recursive:true})
const output=formal?'dist/approved.html':'dist/index.html'
await writeFile(output,html)
console.log('观络 · '+output+'  '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MB')
