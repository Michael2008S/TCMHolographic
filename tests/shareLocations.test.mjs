import assert from 'node:assert/strict'
import test from 'node:test'
import {channels} from '../src/routes.js'
import {spacedExamples,readingPath,neighborSides} from '../src/relationPath.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {shareTarget,receiverPolicy,recommendedChoice} from '../src/shareTarget.js'
import {relationCard} from '../src/relationCard.js'

test('同侧和正中双点可逐端定位，默认保留完整图，跨侧仍按接收端兼容级别推荐',()=>{
 const list=Object.values(channels).flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i].id,p.id]))
 let count=0
 for(const [x,y] of list.concat(spacedExamples()))for(const [root,end] of [[x,y],[y,x]])for(const side of ['L','R']){
   const {hash}=describeShare({kind:'network',root,end,side,mode:'2d'})
   const full=shareTarget(hash)
   const places=neighborSides(readingPath(root,end),side)
   const crossing=!!full.endpoints
   assert.equal(recommendedChoice([full],{major:4,minor:0,patch:0}),crossing?'start':'exact')
   assert.equal(new URL(full.url).hash,hash)
   assert.equal(!!full.locations,!crossing)
   for(const [i,choice] of ['start','end'].entries()){
     const reduced=shareTarget(hash,receiverPolicy('',choice))
     const url=new URL(reduced.url),s=parseScene(url.hash)
     assert.equal(reduced.original,hash)
     assert(reduced.reduced)
     assert.equal(channels[s.id].points[s.point].id,[root,end][i])
     assert.equal(s.side,places[i])
     count++
   }
 }
 assert.equal(count,2816)
})
test('同侧手选终点时离线关系卡优先列出终点并保留起点和图谱编号',()=>{
 const {hash}=describeShare({kind:'network',root:'LU9',end:'LU7',side:'R',mode:'2d'})
 const card=relationCard(hash,'zh-CN',receiverPolicy('','end'),()=>null)
 assert.match(card,/route\/LU\/LU7\/R.*route\/LU\/LU9\/R/s)
 assert(card.includes(hash))
 assert(!card.includes('旧版网络会混用侧别'))
})
