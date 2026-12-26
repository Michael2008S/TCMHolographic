import {test} from 'node:test'
import assert from 'node:assert/strict'
import {verifyReceiver,verifyRecord} from '../tools/check-receiver.mjs'
import {publicAtlas} from '../src/shareLink.js'
const preview={version:'4.0.0-preview.1',build:'014f9d445c'}
const record={...preview,url:publicAtlas,observed:'2026-12-21'}
const progress={...preview,format:'guanluo-review-progress',schema:1}
const html='<meta name="guanluo-version" content="4.0.0-preview.1"><meta name="guanluo-build" content="014f9d445c">'
test('公开发布、站点页面与进度文件必须指向同一构建',()=>{
 verifyRecord(record,preview)
 assert.deepEqual(verifyReceiver(html,progress,preview),preview)
 for(const diff of [{version:'4.1.0'},{build:'1234567890'}]){
   assert.throws(()=>verifyRecord({...record,...diff},preview))
   assert.throws(()=>verifyReceiver(html,{...progress,...diff},preview))
   assert.throws(()=>verifyReceiver(html,progress,{...preview,...diff}))
 }
 assert.throws(()=>verifyRecord({...record,url:'https://example.com/'},preview))
 assert.throws(()=>verifyReceiver('',progress,preview))
 assert.throws(()=>verifyReceiver(html,{},preview))
})

import receipt from '../data/public-receiver.json' with {type:'json'}
import published from '../docs/published-preview.json' with {type:'json'}
import {publicDestination} from '../src/receiverPolicy.js'
import {delivery,shortInput} from '../src/lessonReceiver.js'

test('离线制作端按实测公开站保留有新引文的整课，真实旧站和过期记录仍降级',()=>{
 if(published.scope!=='archive')verifyRecord(receipt,published)
 const scenes=[{key:'route:LU:R',citation:'w0b',seconds:6},{key:'reading:t1d0',citation:'t1d0',seconds:8}]
 const pack={format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',
   title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}}
 const send=(r,date=Date.parse(r.observed))=>delivery(pack,publicDestination('file:///offline.html','',r,date))
 const current=send(receipt)
 assert.equal(current.full,true)
 assert.deepEqual(shortInput(current.url).sequence.scenes.map(s=>s.citation),['w0b','t1d0'])
 const old=send({...receipt,version:'4.28.0-preview.1'})
 assert.equal(old.full,false)
 assert.equal(old.url,publicAtlas+'#scene/1/shot/route/LU/R/0')
 assert.equal(send(receipt,Date.parse(receipt.observed)+32*86400000).url,null)
})
