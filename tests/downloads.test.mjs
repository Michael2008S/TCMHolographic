import test from 'node:test'
import assert from 'node:assert/strict'
import {downloadSection,checkDocs} from '../tools/downloads.mjs'
import record from '../docs/published-preview.json' with {type:'json'}

test('源码独立更新时，两个下载入口仍与已发布版本的四份附件一致',async()=>{
 await checkDocs()
 const block=downloadSection(record)
 assert.equal((block.match(/\/releases\/download\//g)||[]).length,4)
 for(const change of [{version:'9.9.9-preview.1'},{tag:'latest'},{installers:record.installers.slice(1)}])assert.throws(()=>downloadSection({...record,...change}))
 for(const patch of [{url:'https://example.com'}, {name:'GuanLuo.dmg'}, {sha256:'0'}, {bytes:0}]){
   const next=structuredClone(record)
   Object.assign(next.installers[1],patch)
   assert.throws(()=>downloadSection(next))
 }
})
