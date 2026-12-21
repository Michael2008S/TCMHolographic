import test from 'node:test'
import assert from 'node:assert/strict'
import {receiverFeatures} from '../src/receiverPreview.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {describeShare} from '../src/shareLink.js'

const target=(root,end,choice)=>shareTarget(describeShare({kind:'network',root,end,mode:'2d',side:'R'}).hash,receiverPolicy('',choice))
test('同一公开编号按接收版本区分单点定位、关系图、播放、动态卡和整段创作',()=>{
 const versions=['4.0.0-preview.1','4.2.0','4.2.1','4.3.0','4.4.0','4.6.0','4.7.0']
 for(const [a,b,levels] of [
    ['LU','肺','play course course course course course course'],
    ['LU','大肠','partial graph graph graph graph graph graph'],
    ['LU7','肺','graph course course course course course course'],
    ['LU7','LU8','graph graph graph graph course course course'],
    ['LI20','LI19','crossing crossing graph graph course course course'],
    ['LU9','LU7','graph graph graph graph graph course course'],
    ['GV20','GV22','graph graph graph graph graph course course'],
    ['LU7','LU10','graph graph graph graph graph graph graph']]){
   const item=target(a,b)
   assert.deepEqual(versions.map(v=>receiverFeatures(item,v).level),levels.split(' '))
   for(const v of [null,undefined,'','4.6.0-preview.1?key=PRIVATE','4.x.0','5.0.0','3.8.0']){
     const result=receiverFeatures(item,v)
     assert.equal(result.level,'unknown')
     assert(!result.play&&!result.card&&!result.compose&&!result.text.includes('PRIVATE'))
   }
 }
 assert(!receiverFeatures(shareTarget('#scene/1/route/LU/LU7/R'),'4.7.0'))
 for(const [a,b] of [['LI20','LI18'],['LU9','LU7'],['GV20','GV22']])for(const position of ['start','end']){
   const sent=target(a,b,position)
   assert.equal(receiverFeatures(sent,'4.6.0').level,'location')
   assert.equal(receiverFeatures(sent,'4.6.0',true).level,'course')
   assert(!receiverFeatures(sent,'4.6.0',true).compose)
   assert(receiverFeatures(sent,'4.7.0',true).compose)
 }
})
