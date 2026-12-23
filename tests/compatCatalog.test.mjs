import assert from 'node:assert/strict'
import test from 'node:test'
import {createHash} from 'node:crypto'
import * as shots from '../src/shotOptions.js'
import * as links from '../src/shareLink.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {catalogRows} from './compatCatalog.mjs'

const digest=list=>createHash('sha256').update(JSON.stringify(list.sort())).digest('hex')
test('锁定经旧接收端实测的 3.3 至 3.8 默认镜头与兼容目标，快速测试无需 Git 历史',()=>{
 const original=[],unchanged=[],current=[]
 const policy=receiverPolicy('','exact')
 for(const {hash,key,entry} of catalogRows(shots,links)){
   const full=shareTarget(hash,policy),out=shareTarget(hash,receiverPolicy('','legacy'))
   assert.equal(new URL(full.url).hash,hash,key)
   assert.equal(out.original,hash)
   const token=new URL(out.url).hash
   const parsed=links.parseScene(token)
   assert(parsed&&parsed.kind!=='home',key)
   if(entry.side)assert.equal(parsed.side,entry.side,key)
   if(entry.kind==='belongs'){
     assert.equal(parsed.kind,'route')
     assert(parsed.point!=null)
     assert.match(full.caption,/4\.2/)
     assert.equal(new URL(shareTarget(hash,receiverPolicy('','v40')).url).hash,token)
     continue
   }
   if(entry.hands){
     assert(out.reduced&&!out.withoutFrame)
     assert.match(full.caption,/4\.1/)
     assert.match(out.caption,/手骨/)
     assert.equal(parsed.kind,entry.side?'route':'shot')
     continue
   }
   if(entry.kind==='frame'){
     assert(out.reduced&&out.withoutFrame)
     assert.match(full.caption,/^cage\.(9|23)\./.test(entry.id)?/4\.26/:entry.id.startsWith('pulmonary.19.')?/4\.20/:entry.id.endsWith('.solo')?/4\.1/:/3\.9/)
     continue
   }
   if(entry.kind==='chain'){
     assert.match(full.caption,entry.side?/4\.2/:/4\.0/)
     assert.equal(parsed.kind,'net')
     assert.equal(new URL(shareTarget(hash,receiverPolicy('','v38')).url).hash,token)
     continue
   }
   if(entry.id.startsWith('ankle.')){
     assert.match(full.caption,/4\.0/)
     assert.equal(parsed.kind,'parts')
     assert.equal(parsed.closeup,'foot')
     assert.equal(new URL(shareTarget(hash,receiverPolicy('','v38')).url).hash,token)
     continue
   }
   current.push([hash,token])
   if(!out.reduced)unchanged.push([hash,token])
   const [id,n]=entry.id.split('.')
   const oldCount={wrist:54,cage:45,cardiac:15,pulmonary:22}
   if(['detail','solo'].includes(entry.kind)&&!(+n<oldCount[id]))continue
   original.push([hash,token])
 }
 assert.equal(current.length,1900)
 assert.equal(digest(current),'7b48afcad3418b40a8077e16fcfdfb0734eb917d5477d2ca26c7b3d6ccc26b6e')
 assert.equal(unchanged.length,399)
 assert.equal(digest(unchanged),'223c9d2e493f081a203e14cefa75feebb097ae8589de33bf0da1dc55e2049b44')
 assert.equal(original.length,1782)
 assert.equal(digest(original),'c29ac8fe220b6c88af2c92f6dc3654cb304bd373f1b36e6ff121273d8fa2d313')
})
