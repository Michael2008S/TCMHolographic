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

import {atlasFamilies,familyVersion} from '../src/releaseFamilies.js'
import {receivers} from './compatCatalog.mjs'
import pkg from '../package.json' with {type:'json'}
test('已验证的 4.x、5.6、5.12、5.24、5.42、5.66、5.96、5.132、5.258 和本机版本共享目录，未来关系课程仍需确认',()=>{
 const expected=[...receivers.map(([version])=>version).filter(v=>v.startsWith('4.')||v.startsWith('5.')),pkg.version]
 assert.deepEqual(atlasFamilies.map(familyVersion),[...new Set(expected.map(v=>v.split('-')[0]))])
 const full=target('LU7','LU9')
 for(const v of expected.filter(v=>Number(v.split('.')[1])>=6))assert.equal(receiverFeatures(full,v).level,'course',v)
 for(const v of ['4.38.0','5.0.0','5.5.0','5.7.0','5.11.0','5.13.0','5.23.0','5.25.0','5.41.0','5.43.0','5.65.0','5.67.0','5.95.0','5.97.0','5.99.0','5.100.0','5.101.0','5.131.0','5.133.0','5.150.0','5.186.0','5.222.0','5.223.0','5.257.0','5.258.1','5.259.1','5.260.0','6.0.0'])assert.equal(receiverFeatures(full,v).level,'unknown')
 assert.equal(receiverFeatures(target('LI20','LI18'),pkg.version).compose,true)
 assert.equal(receiverFeatures(target('LU7','LU10'),pkg.version).level,'graph')
})
