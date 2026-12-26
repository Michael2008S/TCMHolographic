import test from 'node:test'
import assert from 'node:assert/strict'
import {archiveRecord,archiveSection,downloadSection,checkDocs,verifyAssets} from '../tools/downloads.mjs'
import record from '../docs/published-preview.json' with {type:'json'}

test('源码独立更新时，两个下载入口仍与已发布版本的四份附件一致',async()=>{
 await checkDocs()
 if(record.scope==='archive'){
   assert.match(archiveSection(record),/本包待审预览/)
   await assert.rejects(verifyAssets('.',record),/已发布/)
   return
 }
 const block=downloadSection(record)
 const giteeRelease='https://gitee.com/michael2008s/tcmholographic/releases/tag/'+record.tag
 assert.doesNotMatch(downloadSection({...record,giteeRelease:undefined}),/gitee/i)
 assert.ok(downloadSection({...record,giteeRelease}).includes('('+giteeRelease+')'))
 for(const value of [giteeRelease+'0','https://example.com/',null])assert.throws(()=>downloadSection({...record,giteeRelease:value}))
 assert.equal((block.match(/\/releases\/download\//g)||[]).length,4)
 for(const change of [{version:'9.9.9-preview.1'},{tag:'latest'},{installers:record.installers.slice(1)}])assert.throws(()=>downloadSection({...record,...change}))
 for(const patch of [{url:'https://example.com'}, {name:'GuanLuo.dmg'}, {sha256:'0'}, {bytes:0}]){
   const next=structuredClone(record)
   Object.assign(next.installers[1],patch)
   assert.throws(()=>downloadSection(next))
 }
})

test('归档说明只能展示同版本与预期文件名，不能作为已发布的附件凭据',async()=>{
 const m=archiveRecord('4.0.1-preview.1','12345678aa','a'.repeat(40))
 const text=archiveSection(m)
 assert.match(text,/releases\/tag\/v4\.0\.1-preview\.1\)/)
 assert(!text.includes('releases/download'))
 assert(!text.includes('已发布'))
 assert.equal(m.files.length,4)
 assert(m.files.every(name=>text.includes(name)))
 assert.match(text,/mac-arm64\.pkg/)
 assert.match(text,/win-x64-setup\.exe/)
 assert.throws(()=>downloadSection(m))
 await assert.rejects(verifyAssets('.',m),/已发布/)
 for(const patch of [{scope:'release'},{tag:'latest'},{version:'5.0.0-preview.1'},{files:m.files.slice(1)},{files:[...m.files,'other']},{installers:[]},{commit:'?'},{build:''}]){
   assert.throws(()=>archiveSection({...m,...patch}))
 }
})
