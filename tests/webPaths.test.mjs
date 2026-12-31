import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {webPaths,webStyle} from '../tools/web-paths.mjs'

const paths=JSON.parse(await readFile('data/paths.json','utf8'))
const {plugin,wrap}=await webPaths()
// esbuild emits an immediately invoked expression. Keep the initial '('
// to exercise the exact boundary between the data loader and the bundle.
const contents="import paths from './data/paths.json' with {type:'json'}; globalThis.index=paths"
const bundle=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,plugins:[plugin],
 format:'iife',write:false,minify:true,charset:'utf8',legalComments:'none'})
const script=new vm.Script(wrap(bundle.outputFiles[0].text))
async function load(stream){
 let decodes=0
 const context=vm.createContext({TextDecoder,atob:value=>{decodes++;return atob(value)},Response,Blob,DecompressionStream:stream})
 await script.runInContext(context)
 assert.equal(decodes,stream===DecompressionStream?1:2)
 return JSON.parse(JSON.stringify(context.index))
}
test('在线图谱在启动应用前解压完整经络与穴位',async()=>{
 assert.deepEqual(await load(DecompressionStream),paths)
})
test('缺少解压支持时仍能浏览经络与穴位的文字索引',async()=>{
 const lite=await load(undefined)
 assert.deepEqual(await load(class {constructor(){throw Error('unavailable')}}),lite)
 assert(!wrap('').includes(JSON.stringify(lite.routes[0])))
 const index=data=>data.routes.map(r=>[r.id,r.name,r.sides?.map(s=>s.marks.map(m=>[m.id,m.name]))])
 assert.deepEqual(index(lite),index(paths))
 assert(lite.routes.some(r=>r.sides?.some(s=>s.marks.length)))
 assert(lite.routes.every(r=>!r.sides||r.sides.every(s=>!s.line.length)))
})

test('网页内嵌索引、时间图和样式逐字还原，不要求浏览器解压流或额外请求',async()=>{
 const files=['data/za-field-names.json','data/atlas.json','data/anatomy.json','src/timeAtlas.html','src/timeAtlas.css','src/timeAtlasYi.css','src/timeAtlasStudy.css','src/teacherReading.css','src/observation.css','src/agentMode.css','src/guideUI.css','src/bodyRings.css',
  'data/teacher-readings.json','data/za-wrist.json','data/pulmonary.json','data/hand-muscles.json','data/addon-samples.json','src/staticAudioManifest.json','src/timeAtlasLibraryData.json']
 const contents=files.map((f,i)=>`import f${i} from './${f}'${f.endsWith('.json')?" with {type:'json'}":''}`).join('\n')+
  '\nglobalThis.values=['+files.map((_,i)=>'f'+i).join(',')+']'
 const {outputFiles}=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,plugins:[plugin],write:false,minify:true,charset:'utf8',legalComments:'none'})
 const ctx=vm.createContext({TextDecoder,atob,Uint8Array,Uint16Array,Int32Array,Uint32Array,ArrayBuffer})
 new vm.Script(outputFiles[0].text).runInContext(ctx)
 let bytes=0
 for(const [i,file] of files.entries()){
   const source=await readFile(file,'utf8')
   bytes+=Buffer.byteLength(source)
   if(file.endsWith('.json'))assert.deepEqual(JSON.parse(JSON.stringify(ctx.values[i])),JSON.parse(source))
   else assert.equal(ctx.values[i],source)
 }
 assert(outputFiles[0].contents.length<bytes*.66)
 assert.match(wrap(''),/pako 2\.1\.0/)
})

test('网页内嵌的研读索引与桌面三种语言逐项相同',async()=>{
 const desktop=await import('../src/readingEdition.js')
 const contents="import * as edition from './src/readingEdition.js';globalThis.edition=edition"
 const output=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,plugins:[plugin],format:'iife',write:false,minify:true,charset:'utf8'})
 const sandbox=vm.createContext({TextDecoder,atob})
 new vm.Script(output.outputFiles[0].text).runInContext(sandbox)
 for(const lang of ['zh-CN','zh-Hant','en','unknown'])for(const method of ['textEdition','sourceEdition']){
   assert.deepEqual(JSON.parse(JSON.stringify(sandbox.edition[method](lang))),desktop[method](lang))
 }
})

test('网页图谱在载入正文前还原样式，不依赖联网、解压流或外部脚本',async()=>{
 const css=(await readFile('src/home.css','utf8'))+'\n:root{--label:"教学 · 线索</script>"}'
 const markup=await webStyle(css)
 assert.equal(await webStyle(css),markup)
 const scripts=markup.match(/^<style><\/style><script data-atlas-style>([\s\S]+)<\/script>$/)
 assert(scripts)
 assert(!/<\/script|\beval\(|new Function\(/i.test(scripts[1]))
 const style={textContent:''}
 new vm.Script(scripts[1]).runInNewContext({TextDecoder,atob,document:{currentScript:{previousElementSibling:style}}})
 assert.equal(style.textContent,css)
 assert(Buffer.byteLength(markup)<Buffer.byteLength(css))
 await assert.rejects(webStyle('html{--version:"@@BUILD@@"}'),/占位符/)
})
