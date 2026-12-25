import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readdir,rm,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {defaultV1ManifestPath,loadV1Manifest,verifyGuideRelease} from '../tools/guide-release-check.mjs'

const regions=['body','chest','cage','core','reference','abdomen','hand','wrist','lobes','foot','face','head','torso','field']

async function withTempRelease(run,{omitHtml=false,omitMeshIndex=null,addDecoy=false,tamperMeshIndex=null,htmlMutate=null,extraHtmlMesh=null}={}){
 const dir=await mkdtemp(join(tmpdir(),'guanluo-guide-release-'))
 try{
   const meshes=[]
   const payloads=new Map()
   for(const [i,region] of regions.entries()){
     const data=Buffer.from(`guanluo-test-mesh-${region}-${i}`)
     const sha=createHash('sha256').update(data).digest('hex')
     const name=`mesh-${region}-${sha.slice(0,16)}.bin`
     meshes.push(name)
     payloads.set(name,data)
     if(i!==omitMeshIndex){
       const bytes=i===tamperMeshIndex?Buffer.concat([data,Buffer.from('X')]):data
       await writeFile(join(dir,name),bytes)
     }
   }
   if(addDecoy){
     await writeFile(join(dir,'mesh-decoy-0000000000000000.bin'),Buffer.from('decoy'))
   }
   const manifestPath=join(dir,'manifest.json')
   await writeFile(manifestPath,JSON.stringify({
     build:'3777a081bb',
     url:'https://michael2008s.github.io/TCMHolographic/guide-v1.html',
     meshes
   },null,2))
   let html='<!doctype html><head><meta charset="utf-8"><meta name="guanluo-build" content="3777a081bb"></head><body>'+
     [...meshes,...(extraHtmlMesh?[extraHtmlMesh]:[])].join(' ')+'</body></html>'
   if(htmlMutate)html=htmlMutate(html)
   if(!omitHtml)await writeFile(join(dir,'guide-v1.html'),html)
   return await run({dir,manifestPath,meshes})
 }finally{
   await rm(dir,{recursive:true,force:true})
 }
}

test('完整 14 个内容哈希匹配的模型与有效 guide-v1.html 通过预检',async()=>{
 await withTempRelease(async({dir,manifestPath})=>{
   const res=await verifyGuideRelease(dir,{manifestPath})
   assert.deepEqual(res,{htmlFile:'guide-v1.html',build:'3777a081bb',verifiedMeshes:14})
 })
})

test('缺少 guide-v1.html 时预检失败并指出文件名',async()=>{
 await withTempRelease(async({dir,manifestPath})=>{
   await assert.rejects(
     ()=>verifyGuideRelease(dir,{manifestPath}),
     /guide-v1\.html/
   )
 },{omitHtml:true})
})

test('缺少 1 个历史模型即使补齐同名数量诱饵文件也必须失败并点名缺失文件',async()=>{
 await withTempRelease(async({dir,manifestPath,meshes})=>{
   const binFiles=(await readdir(dir)).filter(f=>f.endsWith('.bin'))
   assert.equal(binFiles.length,14)
   const missing=meshes[6]
   await assert.rejects(
     ()=>verifyGuideRelease(dir,{manifestPath}),
     err=>{
       assert.ok(err.message.includes(missing),'错误信息应包含缺失模型名 '+missing)
       return true
     }
   )
 },{omitMeshIndex:6,addDecoy:true})
})

test('任意模型内容被篡改（文件名在但 sha256 不匹配）时预检失败并点名',async()=>{
 await withTempRelease(async({dir,manifestPath,meshes})=>{
   const tampered=meshes[3]
   await assert.rejects(
     ()=>verifyGuideRelease(dir,{manifestPath}),
     err=>{
       assert.ok(err.message.includes(tampered),'错误信息应包含被篡改模型名 '+tampered)
       assert.match(err.message,/哈希不匹配/)
       return true
     }
   )
 },{tamperMeshIndex:3})
})

test('guide-v1.html 泄漏 data-models= 或 api.deepseek.com 或缺少 build meta 时预检失败',async()=>{
 await withTempRelease(async({dir,manifestPath})=>{
   await assert.rejects(()=>verifyGuideRelease(dir,{manifestPath}),/data-models=/)
 },{htmlMutate:h=>h.replace('<body>','<body data-models="secret-token">')})

 await withTempRelease(async({dir,manifestPath})=>{
   await assert.rejects(()=>verifyGuideRelease(dir,{manifestPath}),/api\.deepseek\.com/)
 },{htmlMutate:h=>h.replace('</body>','https://api.deepseek.com/chat</body>')})

 await withTempRelease(async({dir,manifestPath})=>{
   await assert.rejects(()=>verifyGuideRelease(dir,{manifestPath}),/guanluo-build/)
 },{htmlMutate:h=>h.replace('<meta name="guanluo-build" content="3777a081bb">','')})
})

test('HTML 额外引用未落盘模型时也被并集校验捕获',async()=>{
 const extra='mesh-extra-0123456789abcdef.bin'
 await withTempRelease(async({dir,manifestPath})=>{
   await assert.rejects(
     ()=>verifyGuideRelease(dir,{manifestPath}),
     err=>err.message.includes(extra)
   )
 },{extraHtmlMesh:extra})
})

test('默认清单指向冻结 v1 receipt.json 且空目录报错列出全部 14 个历史模型',async()=>{
 const manifest=loadV1Manifest(defaultV1ManifestPath)
 assert.equal(manifest.build,'3777a081bb')
 assert.equal(manifest.file,'guide-v1.html')
 assert.equal(manifest.meshes.length,14)
 const emptyDir=await mkdtemp(join(tmpdir(),'guanluo-guide-empty-'))
 try{
   await assert.rejects(
     ()=>verifyGuideRelease(emptyDir),
     err=>{
       assert.ok(err.message.includes('guide-v1.html'))
       for(const mesh of manifest.meshes)assert.ok(err.message.includes(mesh),mesh)
       return true
     }
   )
 }finally{
   await rm(emptyDir,{recursive:true,force:true})
 }
})
