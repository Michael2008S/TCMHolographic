import test from 'node:test'
import assert from 'node:assert/strict'
import {findEntries} from '../src/atlasIndex.js'
import {resultLabel} from '../src/atlasNames.js'
import {readings} from '../src/readings.js'
import {readingWords} from '../src/timeWords.js'
import {versePair,pairCount} from '../src/versePairs.js'
import {seasonWords} from '../src/seasonCulture.js'

const simplified=['循鱼际，出大指之端','出合谷两骨之间','下循鼻外','起于大指之端','下出腋下','起于小指之端','起于目内眦','斜走足心','入肘中','上出两指之间','起于目锐眦','上循足跗上廉','起于中焦，下络大肠','从腕后直出次指内廉']
const languages=['zh-CN','zh-Hant','en']
test('原摘句和简体输入都能回原文、找到同组，保留整理稿字形',()=>{
 assert.equal(simplified.length,readings.length)
 for(const r of readings){
   for(const q of [r.line,simplified[r.index],'「'+simplified[r.index].replace('，','')+'」']){
     const result=findEntries(q).matches
     const hit=result[0]
     assert.equal(hit.kind,'reading',q)
     assert.equal(hit.key,r.index)
     for(const language of languages)assert.equal(resultLabel(hit,language)[0],r.line)
     const pair=result.find(v=>v.kind==='verse')
     assert(versePair(pair.key,'zh-CN').lines.some(l=>l.reading.key===r.key))
   }
   for(const lang of languages){
     const s=readingWords(r,lang).plain.slice(0,34)
     assert(findEntries(s,'漫游').matches.some(x=>x.kind==='reading'&&x.key===r.index),s)
   }
 }
})
test('七组标题、提问、季节摘词和古今词汇可以找到实际入口',()=>{
 for(const lang of languages)for(let i=0;i<pairCount;i++){
   const pair=versePair(i,lang)
   for(const q of [pair.title,pair.question]){
     const hit=findEntries(q).matches.find(x=>x.kind==='verse')
     assert.equal(hit?.key,i,q)
     assert.equal(resultLabel(hit,lang)[0],pair.title)
   }
 }
 for(let i=0;i<4;i++)for(const q of [seasonWords(i,'zh-CN').line,['发陈','蕃秀','容平','闭藏'][i]]){
   const hit=findEntries(q).matches[0]
   assert.equal(hit.kind,'season')
   assert.equal(hit.key,i)
 }
 assert.equal(findEntries('两种之间').matches[0].key,1)
 assert.equal(findEntries('食指内侧').matches[0].key,13)
 assert.equal(findEntries('大指和次指').matches[0].kind,'verse')
 assert.equal(findEntries('原典对读','漫游').matches.filter(r=>r.kind==='verse').length,7)
 assert.equal(findEntries('两根手指','人体').matches.length,0)
 assert.equal(findEntries('针刺合谷').matches.length,0)
 assert.equal(findEntries('「」').matches.length,0)
})

import {textChoices} from '../src/readingMode.js'
import {digitGroups,digitRows} from '../src/verseDigits.js'
import {wristGlosses} from '../src/wristGuide.js'
import {termWords} from '../src/seasonCulture.js'
test('三语逐词、节气与公开编号在全图及文字端保留语境',()=>{
 for(const search of [textChoices,q=>findEntries(q).matches]){
   for(const lang of languages){
     for(const key of [0,...Object.keys(digitGroups).map(Number)]){
       const rows=key?digitRows(lang,key):wristGlosses(lang)
       for(const [i,row] of rows.entries())for(const q of [row.term,row.question]){
         assert(search(q).some(e=>e.kind==='verse'&&e.key===key&&e.gloss===i),q)
       }
     }
     for(let i=0;i<24;i++)assert(search(termWords(i,lang).name).some(e=>e.kind==='term'&&e.key===i),termWords(i,lang).name)
   }
   assert.deepEqual(search('形').map(e=>e.shape),[0,1])
   for(const [q,index] of [['故能形與神俱',0],['上古天真论',0],['被髮緩形',1]])assert.equal(search(q)[0].shape,index)
   for(const q of ['G22','G31','FJ2943','ZA-874085510','wrist-R-2'])assert(search(q).length,q)
   assert.equal(search('我想看春冬对读').length,2)
 }
})
