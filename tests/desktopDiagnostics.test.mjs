import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import diagnostics from '../desktop/diagnostics.cjs'
import support from '../desktop/maintenance.cjs'
const {summary,preview,saveReport}=diagnostics
const meta={version:'3.6.0-preview.1',guanluoBuild:'43ea67c70d',stats:'private'}
test('只输出固定字段和空间区间，无路径、原始错误、环境或其他记录',async()=>{
 const report=summary({meta,platform:'darwin',arch:'arm64',electron:'45.8.2',code:'EADDRINUSE',bytes:1,password:'private'})
 assert.deepEqual(report,{format:'guanluo-desktop-diagnostics',schema:1,version:meta.version,build:meta.guanluoBuild,electron:'45.8.2',platform:'darwin',arch:'arm64',service:'unavailable',lastError:'PORT',freeSpace:'under-256MiB'})
 const value='/Users/private'
 const weird=summary({meta:{version:value,guanluoBuild:value},platform:value,arch:value,electron:value,code:value,bytes:value})
 assert(!JSON.stringify(weird).includes('private'))
 const missing=await preview({getPath:()=>{throw Error(value)}},meta,{ready:true})
 assert.equal(missing.freeSpace,'unknown')
 assert.equal(missing.service,'ready')
 assert.equal(missing.lastError,'none')
})
test('保存前需要预览确认，两步都可取消，输出与屏幕完全一致且不会覆盖文件',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-diagnostics-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const filePath=join(dir,'report.json'),report=summary({meta}),boxes=[]
 let response=0,canceled=true,requests=0
 const dialog={
   async showMessageBox(x){boxes.push(x);return {response}},
   async showSaveDialog(){requests++;return {canceled,filePath}}
 }
 assert.equal(await saveReport(dialog,report),false)
 assert.equal(requests,0)
 response=1
 assert.equal(await saveReport(dialog,report),false)
 await assert.rejects(readFile(filePath))
 canceled=false
 assert.equal(await saveReport(dialog,report),true)
 assert.equal(await readFile(filePath,'utf8'),boxes[2].detail)
 assert.equal(await saveReport(dialog,summary({meta,ready:true})),false)
 assert.match(boxes.at(-1).message,/已存在/)
 assert.deepEqual(JSON.parse(await readFile(filePath,'utf8')),report)
})
test('帮助菜单仅在主动选择时预览诊断，服务未就绪也可使用',async()=>{
 let menu,shown
 const app={getPath:()=>tmpdir()},dialog={async showMessageBox(x){shown=x.detail;return {response:0}}}
 const Menu={buildFromTemplate:t=>t,setApplicationMenu:t=>{menu=t}}
 support.maintenance({app,dialog,Menu},meta,()=>({code:'VERSION',ready:false})).install()
 assert.equal(shown,undefined)
 await menu.find(item=>item.role==='help').submenu.find(item=>item.id==='guanluo-diagnostics').click()
 assert.equal(JSON.parse(shown).lastError,'VERSION')
})
