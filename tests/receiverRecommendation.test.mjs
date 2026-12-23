import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPart} from '../src/publicScene.js'
import {catalogRows} from './compatCatalog.mjs'
import * as shots from '../src/shotOptions.js'
import * as links from '../src/shareLink.js'
import {publicReceiver,recommendedChoice,receiverPolicy,shareTarget} from '../src/shareTarget.js'

test('离线公开站记录与同版站点分别覆盖所有目录镜头',()=>{
 const old=publicReceiver(links.publicAtlas,'4.0.0')
 const same=publicReceiver(links.publicAtlas+'?v=123#scene/1/home','4.26.0-preview.1')
 let reduced=0
 for(const {hash} of catalogRows(shots,links)){
   const full=shareTarget(hash)
   assert.equal(recommendedChoice([full],same),'exact')
   assert.equal(recommendedChoice([full],publicReceiver('file:///atlas.html')),full.minimum==='4.26'?'v40':'exact')
   const choice=recommendedChoice([full],old)
   const sent=shareTarget(hash,receiverPolicy('',choice))
   assert.equal(sent.original,hash)
   assert.equal(sent.reduced,full.hasV40)
   if(sent.reduced)reduced++
 }
 assert.equal(reduced,1096)
})
test('未知接收版本不虚构降级，混合卡片照顾最高要求，手选保留原件',()=>{
 const targets=['route/LU/LU7/R','shot/belongs/G78/R/500'].map(k=>shareTarget('#scene/1/'+k))
 assert.equal(recommendedChoice(targets,publicReceiver(links.publicAtlas,'4.0.0')),'v40')
 for(const record of [null,{}, {url:links.publicAtlas,version:'4.10x.4'}]){
   const unknown=publicReceiver('','',record)
   assert.equal(unknown,null)
   assert.equal(recommendedChoice(targets,unknown),'exact')
 }
 assert.equal(recommendedChoice(targets,publicReceiver(links.publicAtlas,'4.10.0')),'exact')
 assert.equal(publicReceiver(links.publicAtlas+'.other','9.1.0').source,'公开站记录')
 assert.equal(shareTarget(targets[1].original,receiverPolicy('','exact')).reduced,false)
})

test('4.2.1 之前以及版本未知时，跨侧网络分别发两个准确的定位',()=>{
 for(const [root,end] of [['LI19','LI20'],['LI20','LI19'],['LI20','LI'],['LI','LI20']]){
   for(const side of ['L','R']){
     const hash='#scene/1/'+publicPart({kind:'network',root,end,side,mode:'3d'})
     const full=shareTarget(hash)
     assert.equal(full.url,links.publicAtlas+hash)
     for(const v of ['3.3.0','4.0.0','4.2.0',null,'4.2.1','4.3.0','5.0.0']){
       const r=v&&publicReceiver(links.publicAtlas,v)
       assert.equal(recommendedChoice([full],r),v&&v>='4.2.1'?'exact':'start')
     }
     for(const choice of ['start','end','legacy','v40','v38']){
       const target=shareTarget(hash,receiverPolicy('',choice))
       const index=Number(choice==='end')
       const a=[root,end][index],b=[root,end].find(x=>x!=='LI')
       const expected=a===b?side:side==='R'?'L':'R'
       assert.equal(target.url,links.publicAtlas+'#scene/1/route/LI/'+(a==='LI'?'-':a)+'/'+expected)
       assert.equal(target.original,hash)
       assert(target.reduced)
     }
   }
 }
 const full=(root,end)=>shareTarget('#scene/1/'+publicPart({kind:'network',root,end,side:'R',mode:'2d'}))
 assert(full('LI20','大肠').endpoints)
 for(const row of [['LU7','LU8'],['GV1','GV2'],['LI18','LI19'],['肺','大肠']]){
   assert.equal(recommendedChoice([full(...row)]),'exact')
   assert(!full(...row).endpoints)
 }
})
