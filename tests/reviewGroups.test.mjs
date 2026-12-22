import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {groupManifest} from '../tools/review-groups.mjs'
import {stampFacets,facetNames} from '../tools/group-catalog.mjs'
import {parseVerse} from '../src/verseLink.js'
import {parseScene} from '../src/shareLink.js'
import {readings,readingLink} from '../src/readings.js'
import {motionLesson} from '../src/motionLesson.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {cases} from '../tools/functional-cases.mjs'
const report=await reviewSnapshot(),build='0123456789'
const manifest=groupManifest(report,build)
const {groups}=manifest
const facet=(g,k)=>g.facets.find(f=>f.key===k)
test('13 组验收项与专业索引逐项绑定，转录的 14 段可按出处反查',()=>{
 assert.deepEqual(['verse','field','motion','bridge'].map(k=>groups.filter(g=>g.kind===k).length),[7,2,3,1])
 assert.equal(new Set(groups.map(g=>g.id)).size,13)
 assert.equal(groups.flatMap(g=>g.facets.filter(f=>!f.absent)).length,86)
 const rows=new Map(report.rows.map(r=>[r.key,r]))
 for(const g of groups){
   assert.deepEqual(g.task,cases.find(([id])=>id===g.id))
   assert(g.keys.includes('group/'+g.id))
   assert(g.keys.every(k=>rows.has(k)))
   assert.deepEqual(g.pending,g.keys.filter(k=>!rows.get(k).ready))
   assert.deepEqual(g.facets.map(f=>f.key),Object.keys(facetNames))
   for(const f of g.facets){
     assert.match(f.stamp,/^[0-9a-f]{64}$/)
     if(f.absent)assert(g.kind==='field'||g.kind==='motion')
     else assert(f.rows.length)
     for(const [k,v,url] of f.rows){
       assert(k&&v&&!/undefined|\[object /.test(v))
       if(url)assert.equal(new URL(url).protocol,'https:')
     }
   }
   assert(facet(g,'model').files.length)
   assert(facet(g,'source').rows.every(([,val,url])=>val&&url))
   if(g.hash)assert(parseVerse(g.hash)||parseScene(g.hash))
 }
 const verses=groups.filter(g=>g.kind==='verse')
 // 中焦 reuses LU-deep and the hand-foot lesson reuses LU-surface.
 const occurrences=verses.flatMap(g=>facet(g,'quote').rows)
 assert.equal(occurrences.length,readings.length+2)
 assert.equal(new Set(occurrences.map(([k])=>k)).size,readings.length)
 assert.deepEqual(occurrences.map(([k])=>k).filter((k,i,a)=>a.indexOf(k)!==i),['LU-surface','LU-deep'])
 for(const g of verses)for(const [key,line] of facet(g,'quote').rows){
   const r=readings.find(r=>r.key===key)
   assert.equal(r.line,line)
   assert(g.keys.includes('reading/'+r.key))
   assert(facet(g,'source').rows.some(([k,v,url])=>k===key&&v.includes('第 '+r.start+' 字')&&url===readingLink(r)))
 }
 for(const r of readings){
   const g=verses.find(g=>facet(g,'quote').rows.some(([key,line])=>r.key===key&&line===r.line))
   assert(g?.keys.includes('reading/'+r.key))
   assert(facet(g,'source').rows.some(([key,v,url])=>key===r.key&&v.includes('第 '+r.start+' 字')&&url===readingLink(r)))
 }
 assert.match(facet(verses.at(-1),'model').rows.at(-1)[1],/没有模型坐标/)
})
test('双侧来源号、三语试读和工作分工取自内置内容，复核底稿不含凭据',()=>{
 for(const g of groups.filter(g=>g.kind==='field')){
   const codes=facet(g,'model').rows.map(r=>r[0])
   assert.equal(new Set(codes).size,g.id==='414-wrist'?10:4)
   for(const code of codes){
     assert.match(code,/^ZA-[0-9]+$/)
     assert(JSON.stringify(facet(g,'en')).includes(code))
   }
   assert.match(JSON.stringify(facet(g,'rights')),/CC BY-SA 4.0/)
 }
 for(const g of groups.filter(g=>g.kind==='motion'||g.kind==='bridge')){
   for(const lang of ['zh-CN','zh-Hant','en']){
     const sample=g.kind==='bridge'?bridgeLesson('L',lang):motionLesson(g.id.slice(4),lang)
     const s=JSON.stringify(facet(g,lang==='zh-CN'?'script':lang).rows)
     assert(s.includes(sample.limit))
     for(const step of sample.steps){
       assert(s.includes(step.text)&&s.includes(step.cue))
       assert(JSON.stringify(facet(g,'model')).includes(step.hash))
       for(const [,key] of step.reviews)assert(g.keys.includes(key))
     }
   }
 }
 const copy=structuredClone(report)
 copy.rows[0].reviewer='test-reviewer-private'
 copy.rows[0].reference='test-reference-private'
 assert.doesNotMatch(JSON.stringify(groupManifest(copy,build)),/test-.*-private/)
 copy.rows=copy.rows.filter(r=>r.key!=='signoff/rights')
 assert.throws(()=>groupManifest(copy,build),/缺项/)
})
test('译文、原文、模型和授权范围分别失效，未变化的依据仍可对照',()=>{
 const g=groups[0]
 const effects=(f,asset=false)=>{
   const changed=structuredClone(g),item=facet(changed,f)
   if(asset)item.files[0][1]='0'.repeat(64)
   else item.rows[0][1]+='*'
   const stamps=stampFacets(changed)
   return g.facets.filter(f=>stamps[f.key]!==f.stamp).map(f=>f.key)
 }
 assert.deepEqual(effects('en'),['en','rights'])
 assert.deepEqual(effects('rights'),['rights'])
 assert.deepEqual(effects('source'),['source','script','zh-Hant','en','rights'])
 assert.deepEqual(effects('quote'),['quote','source','script','zh-Hant','en','rights'])
 assert.deepEqual(effects('model',true),['script','zh-Hant','en','model','rights'])
})
