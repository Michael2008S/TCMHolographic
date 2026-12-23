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
