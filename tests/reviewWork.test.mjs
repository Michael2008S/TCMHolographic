import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {domains,reviewers,openRefs,domainText,progressMatches,evidenceGap,nextEntry,noteSubset} from '../tools/review-work.mjs'
import {parseNotes,envelope} from '../tools/review-notes.mjs'
import {groups} from '../tools/review-focus.mjs'

const {rows}=reviewCatalog({},'digest')
const all=new Map(rows.map(row=>[row.key,row]))
test('所有条目均按专业分工，既有专项范围不改，首批包括新增结构与动态',()=>{
 for(const row of rows){
   assert(row.roles.length&&row.roles.every(k=>Object.hasOwn(domains,k)))
   if(row.scope)assert.equal(domainText(row),row.scope,row.key)
 }
 assert.throws(()=>reviewers('unexpected/test'))
 const first=new Set(groups.flatMap(g=>g[2]))
 for(const key of ['parts/registration','parts/lobe-fit','motion/valves','motion/study-breath','symbol/qi','motion/qi-compare']){
   assert(first.has(key)&&all.get(key).roles.includes('spatial'),key)
 }
 const row=all.get('shot/relation/G31')
 assert(openRefs(row,all).includes('graph/G31'))
 assert(progressMatches(row,new Map(),'reference',all))
 assert(!progressMatches(all.get('graph/G31'),new Map(),'reference',all))
})
test('筛选移出当前行后按原次序继续，导出的子集保留摘要与意见，不能改变审核状态',()=>{
 const list=rows.slice(1,4),order=new Map(list.map((r,i)=>[r.key,i]))
 const [a,b,c]=list
 assert.equal(nextEntry([a,c],b,order),c)
 assert.equal(nextEntry([a,b],c,order),a)
 assert.equal(nextEntry([],a,order),null)
 assert.equal(nextEntry([a],a,order),null)
 const notes=new Map(list.map(({key})=>[key,{key,stage:'check',basis:'示例',comment:'示例',updated:1}]))
 notes.get(b.key).basis=' '
 const subset=noteSubset([a,b],notes)
 assert.deepEqual(parseNotes(JSON.stringify(envelope('digest',subset)),'digest',all),subset)
 assert(!subset.has(c.key))
 assert.equal(evidenceGap(notes.get(b.key)),'待补依据')
 assert(progressMatches(b,notes,'evidence',all))
 assert(!progressMatches(b,notes,'handoff',all))
 assert(progressMatches(a,notes,'handoff',all))
 assert(!a.ready)
})
