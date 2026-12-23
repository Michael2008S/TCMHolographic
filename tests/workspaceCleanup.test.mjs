import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,readFile,readdir,rm,symlink,writeFile,utimes} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {cleanup,recordRun,scratch} from '../tools/workspace-cleanup.mjs'

const silent={log:()=>{}}
async function setup(t){
 const root=await mkdtemp(join(tmpdir(),'guanluo-clean-'))
 t.after(()=>rm(root,{recursive:true,force:true}))
 const work=join(root,'.work')
 await mkdir(work)
 const deps=join(root,'node_modules')
 await mkdir(deps)
 await writeFile(join(deps,'keep'),'original')
 async function complete(name,success=true){
   const dir=join(work,name)
   await mkdir(dir)
   await symlink(deps,join(dir,'node_modules'),process.platform==='win32'?'junction':'dir')
   await writeFile(join(dir,'results.json'),JSON.stringify({jobs:[{name:'unit',status:success?0:1}],results:[],success}))
   await writeFile(join(dir,'test.txt'),'original')
   await recordRun(work,dir)
   return dir
 }
 return {work,root,complete}
}
test('按结束顺序保留两次完整运行，预览只读，清理后保留摘要、真实依赖和验收包',async t=>{
 const {work,root,complete}=await setup(t)
 const kit=join(root,'release')
 await mkdir(kit)
 await writeFile(join(kit,'latest-acceptance.zip'),'retained')
 const old=await complete('validation-zzzzzz')
 await new Promise(resolve=>setTimeout(resolve,10))
 const kept=[await complete('validation-BBBBBB',false),await complete('validation-AAAAAA')]
 await utimes(kept[0],new Date(0),new Date(0))
 assert.deepEqual(await cleanup(work,silent),['validation-zzzzzz'])
 assert(existsSync(old))
 assert.deepEqual(await cleanup(work,{apply:true,...silent}),['validation-zzzzzz'])
 assert(!existsSync(old))
 assert(kept.every(existsSync))
 assert.equal(await readFile(join(root,'node_modules/keep'),'utf8'),'original')
 assert.equal(await readFile(join(kit,'latest-acceptance.zip'),'utf8'),'retained')
 const entry=JSON.parse(await readFile(join(work,'validation-history/validation-zzzzzz.json')))
 assert.equal(entry.report.jobs[0].status,0)
 assert.deepEqual(await cleanup(work,{apply:true,...silent}),[])
})
test('未登记、仅有结果文件、事后编辑、加入资料、替换成链接的目录都不动',async t=>{
 const {work,root,complete}=await setup(t)
 const changed=await complete('validation-111111')
 const extra=await complete('validation-222222')
 const linked=await complete('validation-333333')
 await writeFile(join(changed,'test.txt'),'modified')
 await writeFile(join(extra,'notes.md'),'manual')
 await rm(linked,{recursive:true})
 await symlink(root,linked,process.platform==='win32'?'junction':'dir')
 for(const name of ['validation-444444','validation-555555','iter46','road-pages-335','mac-notary']){
   await mkdir(join(work,name))
 }
 await writeFile(join(work,'validation-444444/results.json'),'{}')
 await complete('validation-666666')
 await complete('validation-777777')
 const before=await readdir(work)
 assert.deepEqual(await cleanup(work,{apply:true,...silent}),[])
 assert.deepEqual(await readdir(work),before)
 assert.equal(await readFile(join(changed,'test.txt'),'utf8'),'modified')
 assert.equal(await readFile(join(extra,'notes.md'),'utf8'),'manual')
 await assert.rejects(recordRun(work,root))
})
test('桌面并行打包和失败退出各清理自己的目录，不碰其他任务',async t=>{
 const {work}=await setup(t)
 const stage=fn=>scratch(work,'desktop-darwin-arm64-',fn)
 await stage(async first=>{
   await writeFile(join(first,'keep'),'running')
   await assert.rejects(stage(async second=>{
     assert.notEqual(first,second)
     throw Error('simulated')
   }),/simulated/)
   assert.equal((await readdir(work)).length,1)
   assert.equal(await readFile(join(first,'keep'),'utf8'),'running')
 })
 assert.deepEqual(await readdir(work),[])
 await assert.rejects(scratch(work,'../escape-',()=>{}))
})
test('拒绝重定向清理根和登记目录，未知条目不获得清理权限',async t=>{
 const {work,root}=await setup(t)
 const junction=process.platform==='win32'?'junction':'dir'
 await symlink(root,join(work,'validation-history'),junction)
 await assert.rejects(cleanup(work,{apply:true,...silent}),/非普通目录/)
 const link=join(root,'link')
 await symlink(work,link,junction)
 await assert.rejects(cleanup(link,{apply:true,...silent}),/非普通目录/)
})
test('损坏的记录不能挤占最近两次回归的名额',async t=>{
 const {work,complete}=await setup(t)
 for(const id of ['111111','222222','333333'])await complete('validation-'+id)
 const path=join(work,'validation-history/validation-333333.json')
 const record=JSON.parse(await readFile(path,'utf8'))
 delete record.digest
 await writeFile(path,JSON.stringify(record))
 assert.deepEqual(await cleanup(work,{apply:true,...silent}),[])
 assert.ok(existsSync(join(work,'validation-111111')))
})

import {recordFocus,rotateFocus} from '../tools/workspace-cleanup.mjs'

async function focus(work,n,success=true){
 const dir=join(work,'focus-'+String(n).padStart(6,'0'))
 await mkdir(dir)
 for(const name of ['dist','release','src','.work','logs']){
   await mkdir(join(dir,name))
   await writeFile(join(dir,name,'test.txt'),'keep evidence')
 }
 await symlink(join(work,'..','node_modules'),join(dir,'node_modules'),process.platform==='win32'?'junction':'dir')
 await writeFile(join(dir,'results.json'),JSON.stringify({jobs:[{}],results:[],success,mode:'changed'}))
 await writeFile(join(dir,'summary.json'),JSON.stringify({jobs:1,success}))
 await writeFile(join(dir,'report.md'),'report')
 return dir
}

test('增量轮换保留最近五份、最近失败、未登记、后改动及所有历史报告',async t=>{
 const {work,root}=await setup(t)
 const pending=await focus(work,0)
 const dirs=[]
 for(let i=1;i<=9;i++){
   const dir=await focus(work,i,i>2)
   dirs.push(dir)
   await recordFocus(work,dir)
 }
 await writeFile(join(dirs[2],'src/test.txt'),'edited')
 const expected=['focus-000004','focus-000001']
 assert.deepEqual(await rotateFocus(work,silent),expected)
 assert(existsSync(join(dirs[0],'dist')))
 assert.deepEqual(await rotateFocus(work,{...silent,apply:true}),expected)
 assert.deepEqual(await rotateFocus(work,silent),[])
 for(const dir of [pending,...dirs]){
   const retained=![dirs[0],dirs[3]].includes(dir)
   for(const file of ['src','dist','release','node_modules'])assert.equal(existsSync(join(dir,file)),retained)
   for(const file of ['report.md','results.json','summary.json','logs/test.txt','.work/test.txt'])assert(existsSync(join(dir,file)))
 }
 assert.equal(await readFile(join(root,'node_modules/keep'),'utf8'),'original')
})

test('增量登记拒绝不完整报告、外部路径与非依赖链接',async t=>{
 const {work,root}=await setup(t)
 const dir=await focus(work,1)
 await assert.rejects(recordFocus(work,join(root,'focus-111111')))
 await writeFile(join(dir,'summary.json'),'{}')
 await assert.rejects(recordFocus(work,dir))
 await writeFile(join(dir,'summary.json'),'{"jobs":1,"success":true}')
 await symlink(join(root,'node_modules'),join(dir,'dist','outside'),process.platform==='win32'?'junction':'dir')
 await assert.rejects(recordFocus(work,dir))
 assert.deepEqual(await rotateFocus(work,{...silent,apply:true}),[])
})
