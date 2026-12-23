import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {groupManifest} from '../tools/review-groups.mjs'
import {contribution,checkedContribution,proposedGroup,impact,example,fields,revision} from '../tools/contribution.mjs'
import {stampFacets} from '../tools/group-catalog.mjs'
import {blankWork,mark,exportChecks,prepare} from '../tools/group-work.mjs'

const report=await reviewSnapshot(),keys=new Set(report.rows.map(r=>r.key)),catalog=groupManifest(report,'0123456789')
const template=contribution(catalog)
const read=v=>checkedContribution(JSON.stringify(v),catalog)
test('同一版腕后模板只接受七个可编辑字段，锁定原文、出处、版本和共享资料',()=>{
 assert.match(template.line,/從腕後直出次指內廉/)
 assert.equal(template.id,'LU-fork')
 assert.deepEqual(read(template),template)
 for(const patch of [{line:'x'},{revision:'x'},{asset:'../user'},{group:'413-limits'},{digest:'0'},{signed:true},
   {format:'guanluo-group-checks/1'},{proposed:null},{url:'https://other.example'}])assert.throws(()=>read({...template,...patch}))
 for(const patch of [{model:'<script>'},{en:''},{en:'x'.repeat(501)},{rights:5},{approved:true},{'zh-Hant':'\u202etest'}])
   assert.throws(()=>read({...template,proposed:{...template.proposed,...patch}}))
 assert.throws(()=>checkedContribution(' '.repeat(16385),catalog))
})
test('贡献预览与 13 组真实复核摘要一致，既有核对意见只按相同依据保留，原记录不变',async()=>{
 const before=JSON.stringify(catalog),work=blankWork()
 for(const g of catalog.groups)for(const f of g.facets)if(!f.absent)mark(catalog,work,g,f,'checked')
 const saved=exportChecks(catalog,work)
 assert.equal(saved.checks.length,86)
 for(const group of ['413-fingers','413-toes'])for(const mask of [...Array.from({length:16},(_,i)=>i),16,32,64,127]){
   const value=contribution(catalog,group)
   fields.forEach((k,i)=>{if(mask&1<<i)value.proposed[k]=example(catalog,k,group).proposed[k]})
   const {groups}=impact(JSON.stringify(value),catalog)
   const changed={...catalog,groups:catalog.groups.map((g,i)=>{
     const next=proposedGroup(g,value)
     const stamps=stampFacets(next)
     assert.deepEqual(groups[i].affected,g.facets.filter(f=>!f.absent&&stamps[f.key]!==f.stamp).map(f=>f.key))
     return {...next,facets:next.facets.map(f=>({...f,stamp:stamps[f.key]}))}
   })}
   const pending=await prepare(JSON.stringify(saved),changed,blankWork(),keys)
   assert.deepEqual(new Set(pending.stale.keys()),new Set(groups.flatMap(g=>g.affected.map(k=>g.id+'/'+k))))
   assert.equal(pending.additions.length,groups.reduce((n,g)=>n+g.same.length,0))
   const count=groups.filter(g=>g.affected.length).length
   if(mask===0)assert.equal(count,0)
   if(mask===1||mask===2){assert.equal(count,1);assert.deepEqual(groups.find(g=>g.id===group).affected,[mask===1?'en':'zh-Hant','rights'])}
   if(mask===4&&group==='413-fingers')assert.deepEqual(groups.filter(g=>g.affected.length).map(g=>g.id),['413-fingers','414-bridge'])
   if(mask===8)assert.equal(count,11)
 }
 assert.equal(JSON.stringify(catalog),before)
})

test('退回及再提交同时锁定两稿，拒绝跨组、旧稿、伪签核和空改动',()=>{
 const check=v=>revision(JSON.stringify(v),catalog)
 for(const id of ['413-fingers','413-toes']){
   const before=example(catalog,'gloss',id)
   const item={format:'guanluo-revision/1',reason:'复查段名',before,after:null}
   assert.deepEqual(check(item),{value:before,record:item})
   const after=example(catalog,'source',id)
   assert.deepEqual(check({...item,after}).value,after)
   for(const patch of [{before:{...before,build:'old'}},{after:{...after,digest:'other'}},{after:before},{approved:true},
     {after:contribution(catalog,id==='413-toes'?'413-fingers':'413-toes')},{reason:'<img>'},{reason:'  '}]){
     assert.throws(()=>check({...item,...patch}))
   }
 }
})

import {adoption} from '../tools/contribution.mjs'
test('连续两次退回锁定上一稿，逐项预览只改选中字段，新构建重核',()=>{
 for(const group of ['413-fingers','413-toes','413-eyes','413-limits']){
   const before=contribution(catalog,group),mid=example(catalog,'en',group)
   const previous={format:'guanluo-revision/1',before,reason:'请改英文',after:mid}
   const after=structuredClone(mid)
   after.proposed.gloss='待核对的词义'
   const current={format:'guanluo-revision/2',before:mid,previous,reason:'请改词义',after}
   const text=JSON.stringify(current)
   const preview=adoption(text,catalog,['gloss'])
   assert.equal(preview.value.proposed.en,before.proposed.en)
   assert.equal(preview.value.proposed.gloss,after.proposed.gloss)
   assert(preview.recheck.some(g=>g.affected.includes('script')))
   for(const keys of [[],['en','en'],['signed'],['model']])assert.throws(()=>adoption(text,catalog,keys))
   for(const patch of [{previous:{...previous,after:null}},{before},{approved:true},{previous:current}])assert.throws(()=>revision(JSON.stringify({...current,...patch}),catalog))
   assert.throws(()=>revision(text,{...catalog,build:'2222222222'}))
 }
})

import {handoff,verifyHandoff} from '../tools/contribution.mjs'
test('落稿清单按原稿复算，未选改动不进入差异，匹配仍须重核',()=>{
 const before=contribution(catalog),after=example(catalog,'en')
 after.proposed.rights='复查分发'
 const text=JSON.stringify({format:'guanluo-revision/1',before,reason:'英文重提',after})
 const packet=handoff(adoption(text,catalog,['en']),catalog)
 assert.deepEqual(packet.changes.map(c=>[c.key,c.file]),[['en','src/timeWords.js']])
 assert.throws(()=>verifyHandoff(packet,catalog,catalog))
 const current={...catalog,build:'9876543210'}
 assert.throws(()=>verifyHandoff({...packet,approved:true},catalog,current))
 assert.throws(()=>verifyHandoff({...packet,recheck:[]},catalog,current))
 assert.equal(verifyHandoff(packet,catalog,current).fields[0].status,'check-difference')
 current.groups=catalog.groups.map(g=>proposedGroup(g,after))
 const result=verifyHandoff(packet,catalog,current)
 assert.equal(result.fields[0].status,'text-matches')
 assert(result.recheck.every(g=>g.state==='pending'))
 const manual=handoff(adoption(text,catalog,['rights']),catalog)
 assert.equal(verifyHandoff(manual,catalog,current).fields[0].status,'manual')
})
