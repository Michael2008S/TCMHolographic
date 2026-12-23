import assert from 'node:assert/strict'
import test from 'node:test'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {digitRows} from '../src/verseDigits.js'
import {shapeReading,seasonReading} from '../src/seasonCulture.js'
import {courseSpace} from '../src/courseSpace.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {motionLesson} from '../src/motionLesson.js'
import {contentGroups} from '../tools/review-catalog.mjs'
import {stampFacets} from '../tools/group-catalog.mjs'

test('逐字检查三语新导读和空间参照，修订只使相关材料过期',async()=>{
 const report=await reviewSnapshot()
 const check=(key,s)=>{
   assert(s&&JSON.stringify(report.rows.find(r=>r.key===key))?.includes(s),key+' '+s)
 }
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const item of digitRows(lang))check('group/413-toes',item.note)
   for(const [pair,group] of [[1,'between'],[3,'eyes'],[4,'in-out'],[5,'foot'],[6,'limits']])for(const item of digitRows(lang,pair))check('group/413-'+group,item.note)
   for(const item of shapeReading(lang))check('season/0',item.note)
   for(const e of [0,1].flatMap(i=>seasonReading(i,lang).entries)){
     for(const text of [e.quote,e.gloss])check('season/'+e.index,text)
   }
   for(const l of [bridgeLesson('L',lang),bridgeLesson('R',lang),motionLesson('pulmonary',lang)]){
     const space=courseSpace(l,l.steps[0])
     const key='group/414-'+(l.side?'bridge':'pulmonary')
     check(key,space.intro)
     for(const [why] of space.groups)check(key,why)
   }
 }
 const copy=structuredClone(contentGroups)
 const g=copy.find(g=>g.id==='413-toes')
 const before=stampFacets(g)
 g.facets.find(f=>f.key==='en').rows.find(([k])=>k==='lu-thumb')[1]+='!'
 const after=stampFacets(g)
 assert.deepEqual(Object.keys(after).filter(k=>after[k]!==before[k]),['en','rights'])
})
