import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogRows} from './compatCatalog.mjs'
import * as shots from '../src/shotOptions.js'
import * as links from '../src/shareLink.js'
import {publicReceiver,recommendedChoice,receiverPolicy,shareTarget} from '../src/shareTarget.js'

test('离线公开站记录与同版站点分别覆盖所有目录镜头',()=>{
 const old=publicReceiver('file:///atlas.html')
 const same=publicReceiver(links.publicAtlas+'?v=123#scene/1/home','4.2.1-preview.1')
 let reduced=0
 for(const {hash} of catalogRows(shots,links)){
   const full=shareTarget(hash)
   assert.equal(recommendedChoice([full],same),'exact')
   const choice=recommendedChoice([full],old)
   const sent=shareTarget(hash,receiverPolicy('',choice))
   assert.equal(sent.original,hash)
   assert.equal(sent.reduced,full.hasV40)
   if(sent.reduced)reduced++
 }
 assert.equal(reduced,1084)
})
test('未知接收版本不虚构降级，混合卡片照顾最高要求，手选保留原件',()=>{
 const targets=['route/LU/LU7/R','shot/belongs/G78/R/500'].map(k=>shareTarget('#scene/1/'+k))
 assert.equal(recommendedChoice(targets),'v40')
 for(const record of [null,{}, {url:links.publicAtlas,version:'4.10x.4'}]){
   const unknown=publicReceiver('','',record)
   assert.equal(unknown,null)
   assert.equal(recommendedChoice(targets,unknown),'exact')
 }
 assert.equal(recommendedChoice(targets,publicReceiver(links.publicAtlas,'4.10.0')),'exact')
 assert.equal(publicReceiver(links.publicAtlas+'.other','9.1.0').source,'公开站记录')
 assert.equal(shareTarget(targets[1].original,receiverPolicy('','exact')).reduced,false)
})
