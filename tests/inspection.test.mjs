import assert from 'node:assert/strict'
import test from 'node:test'
import {channels} from '../src/routes.js'
import {sceneCatalog,sceneLinks,inspectionFor} from '../src/inspection.js'
import {reviewCatalog} from '../tools/review-catalog.mjs'

const digest='0a'.repeat(32)
const prefix='#inspect/'+digest+'/'
test('所有复核链接能解析回已登记目标，左右分开、正中单列',()=>{
 const catalog=sceneCatalog()
 const seen=new Set()
 for(const {key} of reviewCatalog({},digest).rows){
   for(const {token,label} of sceneLinks(key,catalog)){
     assert.equal(catalog.get(token)?.label,label)
     seen.add(token)
   }
 }
 assert.deepEqual(seen,new Set(catalog.keys()))
 for(const side of ['L','R']){
   assert.equal(inspectionFor(prefix+'clip/fork/LU.hands/'+side,digest).key.hands,true)
   assert.equal(inspectionFor(prefix+'clip/fork/LU/'+side,digest).key.hands,undefined)
 }
 for(const r of Object.values(channels)){
   const marks=sceneLinks('route/'+r.id,catalog).slice(1)
   assert.equal(marks.length,r.points.length*(r.midline?1:2))
   for(const link of marks){
     const {kind,key,index,side}=catalog.get(link.token)
     assert.equal(kind,'point')
     assert.equal(key,r.id)
     assert.equal(link.token,'point/'+r.points[index].id+'/'+side)
     assert(r.midline?side==='M':side==='L'||side==='R')
   }
 }
 assert.equal(inspectionFor(prefix+'point/GV24+/M',digest).key,'GV')
 assert.equal(inspectionFor(prefix+encodeURI('graph/SJ-人参'),digest).kind,'graph')
 assert.equal(inspectionFor(prefix+'graph/G62',digest),null)
})
test('普通链接、失配摘要、任意指令、未知编号与错误侧别不会产生操作',()=>{
 for(const url of ['','file:///abc','javascript:1','#inspect/old/route/LU',prefix+'point/LU7/M',prefix+'play/audio',prefix+'point/CV1/L',prefix+'%ZZ',prefix+'__proto__',prefix+'route/LU?run=1',prefix+'reading/<p>']){
   assert.equal(inspectionFor(url,digest),null)
 }
})
