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
