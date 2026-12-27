import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {groupManifest} from '../tools/review-groups.mjs'
import {stampFacets} from '../tools/group-catalog.mjs'
import {mark,prepare,apply,blankWork,progress,exportChecks,groupStatus} from '../tools/group-work.mjs'
import {empty} from '../tools/functional-cases.mjs'
import {sheet} from '../tools/field-study.mjs'
import {envelope} from '../tools/review-notes.mjs'
const report=await reviewSnapshot()
const all=new Set(report.rows.map(r=>r.key))
const current=groupManifest(report,'1234567890','4.14.1-preview.1')
const previous=groupManifest(report,'0123456789','4.14.0-preview.1')
const read=(obj,work=blankWork(),catalog=current)=>prepare(JSON.stringify(obj),catalog,work,all)
const first=previous.groups[0]
test('只沿用未变的五项并保留来源版本，退回原因、冲突和过期项分别处理',async()=>{
 const old=blankWork()
 for(const f of first.facets)mark(previous,old,first,f,f.key==='source'?'source':'checked')
 const saved=exportChecks(previous,old)
 const next=structuredClone(current),group=next.groups[0]
 group.facets.find(f=>f.key==='en').rows[0][1]+='!'
 const stamps=stampFacets(group)
 for(const f of group.facets)f.stamp=stamps[f.key]
 const work=blankWork()
 mark(next,work,group,group.facets[0],'quote')
 const change=await read(saved,work,next)
 assert.equal(change.additions.length,4)
 assert.equal(change.conflicts.length,1)
 assert.equal(change.stale.size,2)
 apply(work,change)
 let summary=groupStatus(group,work)
 assert.equal(summary.reviewed,3)
 assert.equal(summary.returned,2)
 assert.equal(summary.unchecked,2)
 assert.equal(summary.stale,2)
 assert.equal(summary.test,'未测')
 assert.equal(summary.needsChanges,true)
 assert.equal(summary.checks.at(-1).outdated.origin.version,previous.version)
 assert.equal(summary.checks[0].origin.version,next.version)
 assert.equal(summary.checks[1].origin.version,previous.version)
 apply(work,await read(saved,work,next),true)
 assert.equal(groupStatus(group,work).reviewed,4)
 const reexport=exportChecks(next,work)
 assert.equal(reexport.checks.length,5)
 assert(reexport.checks.every(item=>item.build===previous.build))
 assert.equal((await read(reexport,blankWork(),next)).additions.length,5)
 assert.deepEqual(groupStatus(group,work).formalPending,first.pending)
})
test('拒绝跨大版、未来构建版本、夹带的签核或备注、重复项和不相符的摘要',async()=>{
 const before=blankWork()
 mark(previous,before,first,first.facets[0],'checked')
 const file=exportChecks(previous,before)
 for(const corrupt of [
   v=>v.version='3.8.0',v=>v.version='4.18.0',v=>v.version='4.14.1-preview.2',v=>v.version='4.14.0-preview.0',v=>v.build=current.build,
   v=>v.checks[0].digest='c'.repeat(64),v=>v.checks.push(v.checks[0]),v=>v.checks[0].choice='approved',
   v=>v.checks[0].stamp='bad',v=>v.checks[0].key='413-fingers/__proto__',v=>v.checks[0].reason='test',
   v=>v.signoff=true,v=>v.checks[0].version='4.14.1',v=>v.checks[0].key='invalid'
 ]){
   const copy=structuredClone(file)
   corrupt(copy)
   await assert.rejects(read(copy))
 }
 await assert.rejects(prepare('x'.repeat(8388609),current,before,all))
 await assert.rejects(prepare('{',current,before,all))
 const field=current.groups.find(g=>g.kind==='field')
 assert.throws(()=>mark(current,before,field,field.facets[0],'checked'))
 assert.deepEqual(exportChecks(previous,before),file)
})
test('功能只用当前构建，专业意见只用同摘要，试用不分摊，汇总排除原文和个人记录',async()=>{
 const work=blankWork(),g=current.groups[0]
 const wrong=empty(previous.version,previous.build)
 await assert.rejects(read(wrong))
 const tests=empty(current.version,current.build)
 tests.context=2
 ;[1,2,3].forEach((n,i)=>tests.results[current.groups[i].id]=n)
 apply(work,await read(tests))
 const pending=groupStatus(current.groups[2],work)
 assert(pending.unmeasured&&!pending.tested)
 assert(groupStatus(current.groups[1],work).needsChanges)
 const note={stage:'change',comment:'private-comment',basis:'private-source',updated:13}
 const notes=new Map([[g.keys[0],{...note,key:g.keys[0]}],['graph/G01',{...note,key:'graph/G01'}]])
 if(!all.has('graph/G01'))notes.delete('graph/G01')
 await assert.rejects(read(envelope('b'.repeat(64),notes)))
 apply(work,await read(envelope(current.digest,notes)))
 const questionnaire=sheet(current.version,current.build)
 Object.assign(questionnaire.people[0],{findPair:1,return:1,bookmark:1,continuePair:2})
 questionnaire.phones.android.pairSheet=2
 apply(work,await read(questionnaire))
 await assert.rejects(read({...questionnaire,build:'another'}))
 const summary=progress(current,work)
 assert(summary.groups[0].needsChanges&&summary.groups[0].tested)
 assert.equal(summary.groups.filter(s=>s.unmeasured).length,11)
 assert.deepEqual(summary.observation.tasks.find,[1,1])
 assert.deepEqual(summary.observation.tasks.next,[0,1])
 assert.equal(summary.observation.devices[1][2],'遇阻')
 assert.doesNotMatch(JSON.stringify([summary,exportChecks(current,work)]),/private-|people|comment|basis|reviewer|updated/)
 assert.equal(exportChecks(current,work).checks.length,0)
})

test('5.6 复核包可导入同版，拒绝跨大版、未来版本和错误格式',async()=>{
 const next=groupManifest(report,'bbbbbb0000','5.6.0-preview.1')
 const work=blankWork(),group=next.groups[0]
 mark(next,work,group,group.facets[0],'quote')
 const saved=exportChecks(next,work)
 assert.equal((await read(saved,blankWork(),next)).additions.length,1)
 await assert.rejects(read(exportChecks(current,blankWork()),blankWork(),next))
 await assert.rejects(read(saved))
 for(const version of ['5.6.0-preview.2','5.6.0','5.7.0','5.06.0','6.0.0','4.13.0']){
   await assert.rejects(read({...saved,version,build:'aaaabbbbcc'},blankWork(),next))
 }
})
