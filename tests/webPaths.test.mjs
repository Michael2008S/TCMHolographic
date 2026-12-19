import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {webPaths} from '../tools/web-paths.mjs'

const paths=JSON.parse(await readFile('data/paths.json','utf8'))
const {wrap}=await webPaths()
// esbuild emits an immediately invoked expression. Keep the initial '('
// to exercise the exact boundary between the data loader and the bundle.
const script=new vm.Script(wrap('(()=>{globalThis.index=__ATLAS_WEB_PATHS__})()'))
async function load(stream){
 const context=vm.createContext({atob,Response,Blob,DecompressionStream:stream})
 await script.runInContext(context)
 return JSON.parse(JSON.stringify(context.index))
}
test('在线图谱在启动应用前解压完整经络与穴位',async()=>{
 assert.deepEqual(await load(DecompressionStream),paths)
})
test('缺少解压支持时仍能浏览经络与穴位的文字索引',async()=>{
 const lite=await load(undefined)
 const index=data=>data.routes.map(r=>[r.id,r.name,r.sides?.map(s=>s.marks.map(m=>[m.id,m.name]))])
 assert.deepEqual(index(lite),index(paths))
 assert(lite.routes.some(r=>r.sides?.some(s=>s.marks.length)))
 assert(lite.routes.every(r=>!r.sides||r.sides.every(s=>!s.line.length)))
})
