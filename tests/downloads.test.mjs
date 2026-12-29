import test from 'node:test'
import assert from 'node:assert/strict'
import {archiveRecord,archiveSection,downloadSection,checkDocs,verifyAssets} from '../tools/downloads.mjs'
import record from '../docs/published-preview.json' with {type:'json'}

test('本次 Mac 安装警示出现在链接前并随新版本自动撤下',()=>{
 const section=version=>{
   const tag='v'+version
   const files=archiveRecord(version,'12345678aa','a'.repeat(40)).files
   return downloadSection({version,tag,preview:true,build:'12345678aa',commit:'a'.repeat(40),
     installers:files.map(name=>({name,bytes:123,sha256:'b'.repeat(64),
       url:'https://github.com/Michael2008S/TCMHolographic/releases/download/'+tag+'/'+name}))})
 }
 const warning=section('5.132.0-preview.1')
 assert.match(warning,/> \[!WARNING\]\n> \*\*Apple 芯片 Mac 用户请暂缓使用本版 PKG。/)
 assert.ok(warning.indexOf('暂缓使用')<warning.indexOf('/download/'))
 assert.match(warning,/\[Apple 芯片 Mac PKG（暂缓使用）\]\(/)
 assert.match(warning,/离线便携版/)
 for(const version of ['5.96.0-preview.1','5.132.0-preview.2','5.133.0-preview.1']){
   assert.doesNotMatch(section(version),/暂缓使用|\[!WARNING\]/)
 }
})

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
