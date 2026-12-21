import test from 'node:test'
import assert from 'node:assert/strict'
import {publicAtlas} from '../src/shareLink.js'
import {deckMode,publicDestination} from '../src/receiverPolicy.js'

test('仅按同址版本或有效的公开站记录推荐整组，不传递自定义地址',()=>{
 const date=Date.parse('2026-12-22T00:30:00Z')
 const receipt={url:publicAtlas,observed:'2026-12-21',version:'4.0.0-preview.1',build:'014f9d445c'}
 const v='4.12.1-preview.1'
 const from=(url,r=receipt,now=date)=>publicDestination(url,v,r,now)
 assert.equal(deckMode(from(publicAtlas+'?user=PRIVATE#abc')),'group')
 for(const url of ['file:///test.html','http://localhost','https://private.example.org/atlas.html?key=PRIVATE']){
   assert.equal(deckMode(from(url)),'exact')
   assert.equal(deckMode(from(url,{...receipt,version:v})),'group')
   for(const changes of [{observed:'2026-11-15'},{observed:'2027-01-29'},{observed:'2026-11-31'},{build:'bad'},{url},{version:'x'}]){
     const state=from(url,{...receipt,version:v,...changes})
     assert.equal(deckMode(state),'legacy')
     assert(!state.receiver)
   }
   assert.equal(deckMode(from(url,null)),'legacy')
 }
 for(const [version,mode] of [['3.3.0','legacy'],['3.8.0','v38'],['3.8.1','holds'],['3.9.0','holds'],['4.0.0','exact'],['4.8.0','exact'],['4.11.0','exact'],['4.12.0','group']]){
   assert.equal(deckMode(publicDestination(publicAtlas,version)),mode)
 }
})
