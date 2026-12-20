import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {build} from 'esbuild'
import pkg from '../package.json' with {type:'json'}
import {buildInfo} from './build-info.mjs'

const html=await readFile('dist/index.html','utf8')
const {version,id}=buildInfo(html,pkg.version)
const script=(await build({entryPoints:['tools/field-form.mjs'],bundle:true,format:'iife',write:false,target:'es2020'})).outputFiles[0].text
const checklist=(await build({entryPoints:['tools/functional-ui.mjs'],bundle:true,format:'iife',write:false,target:'es2020'})).outputFiles[0].text
const functional=await readFile('tools/functional-page.html','utf8')
const sheet=await readFile('tools/field-sheet.html','utf8')
const folder='release/acceptance/'
await mkdir(folder,{recursive:true})
await copyFile('docs/acceptance.md',folder+'acceptance.md')
await copyFile('docs/review.md',folder+'review.md')
await writeFile(folder+'atlas.html',html)
await writeFile(folder+'functional.html',functional.replace('@VERSION@',version).replace('@ID@',id).replace('@SCRIPT@',()=>checklist))
await writeFile(folder+'index.html',sheet.replace('@VERSION@',version).replace('@ID@',id).replace('@SCRIPT@',()=>script))
console.log('匿名试用与真机验收 ·',version,id,folder+'index.html')
