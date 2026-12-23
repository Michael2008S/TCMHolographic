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

import {localLesson} from '../src/localLesson.js'
import {findEntries} from '../src/atlasIndex.js'
import {shotKey} from '../src/shotOptions.js'
test('讲解与创作共用四镜、两处出处、时长与侧别选择',()=>{
 for(const text of [q,'用30秒讲解右腕后两线','Explain the two lines behind the right wrist in 30 seconds']){
   const entry=findEntries(text).matches[0]
   assert.equal(entry.kind,'shortDraft')
   const a=localLesson(entry.key,{},'zh-CN')
   assert.deepEqual(a.steps.map(shotKey),pack().data.scenes.map(s=>s.key))
   assert.equal(a.story.refs.length,2)
   assert.equal(a.steps.reduce((n,r)=>n+r.seconds,0),30)
 }
 assert.equal(localLesson('用30秒讲解腕后两线',{},'zh-CN').clarification.choices.length,2)
 for(const text of ['不要'+q,q+'再删除','用30秒讲解左右腕后两线'])assert.ok(!localLesson(text,{},'zh-CN').story)
})
