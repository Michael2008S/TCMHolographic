import test from 'node:test'
import assert from 'node:assert/strict'
import {publicDestination,deckMode} from '../src/receiverPolicy.js'
import {publicAtlas} from '../src/shareLink.js'
import {wristMode,wristTarget} from '../src/wristLink.js'
import {verseDefault} from '../src/verseLink.js'
import record from '../data/public-receiver.json' with {type:'json'}

test('公开站与桌面记录解耦，离线和本机可发右腕反读、整组原文与多幅',()=>{
 for(const href of [publicAtlas,'file:///offline.html','http://localhost:4177/']){
   const d=publicDestination(href,record.version,record,Date.parse(record.observed))
   assert.equal(wristTarget({side:'R',reverse:true,step:3},wristMode(d)),publicAtlas+'#scene/1/wrist/1/R/back/G29')
   assert.equal(verseDefault(d),'group')
   assert.equal(deckMode(d),'group')
 }
})

import {seasonPlace,topicPassage} from '../src/seasonPlaces.js'
import {cultureReply} from '../src/cultureQuestions.js'
import {checkedTopic} from '../src/topicBook.js'
import {topicAt} from '../src/publicScene.js'
test('原文快照保留自选两季、节气来路和焦点，跨篇按本句给出处',()=>{
 const ask=(topic,k)=>cultureReply({kind:'anatomy',topic},k,'zh-CN')
 for(const section of ['opening','shape'])for(const kind of ['season','term']){
   const topic={kind,index:0,step:kind==='term'?0:2,pairSeason:2,focused:true,
     passage:seasonPlace(0,section,section==='shape'?0:1,2,kind==='term'?0:null,kind==='term'?undefined:0,section==='shape'?undefined:2)}
   const {topic:stored}=checkedTopic(topic,{selected:topicAt(topic).ids})
   assert.deepEqual(stored,topic)
   assert.match(ask(stored,'source').text,section==='shape'?/上古天真论/:/容平/)
   assert.match(ask(stored,'compare').text,section==='shape'?/形與神俱[\s\S]*缓形|形與神俱[\s\S]*緩形/:/發陳[\s\S]*容平/)
   assert.throws(()=>topicPassage({...topic,index:1}))
 }
})
