import test from 'node:test'
import assert from 'node:assert/strict'
import {delivery,shortInput} from '../src/lessonReceiver.js'
import {publicDestination} from '../src/receiverPolicy.js'
import {publicAtlas} from '../src/shareLink.js'
import {wristStory} from '../src/wristStory.js'
import receipt from '../data/public-receiver.json' with {type:'json'}
const q='用30秒讲解右手腕的两条线'
const pack=()=>{const {title,source,scenes}=wristStory(q,'zh-CN')
 scenes[2].start=true
 return {format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title,source,author:'local',license:'CC-BY-4.0',data:{scenes}}}
test('同址、异址、过期及未知接收端分别保留整课或同版编号',()=>{
 const date=Date.parse(receipt.observed)
 for(const href of [publicAtlas,'file:///tmp/index.html','https://other.example.org']){
   const data=delivery(pack(),publicDestination(href,'4.28.0-preview.1',receipt,date))
   assert.ok(data.full&&shortInput(data.url).sequence.scenes[2].start)
 }
 for(const record of [receipt,null])assert.equal(delivery(pack(),publicDestination('','',record,date+32*86400000)).url,null)
})
