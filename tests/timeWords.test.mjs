import {traditionalText,simplifiedCommand} from '../src/chineseScript.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hours,hourReading,clockPage} from '../src/hours.js'
import {circadian} from '../src/circadian.js'
import {readings,readingLink,sourceCard} from '../src/readings.js'
import {readingWords,scienceWords,hourWords,hourSource} from '../src/timeWords.js'
test('十二时辰三语同源，译文不改时段、摘句、原始字序和来源',()=>{
 assert.equal(traditionalText('谷雨 · 合谷 · 丑时 · 臂丛'),'穀雨 · 合谷 · 丑時 · 臂叢')
 assert.equal(simplifiedCommand('穀雨與臂叢'),'谷雨与臂丛')
 assert.deepEqual(hours.map(h=>h.id),'LU LI ST SP HT SI BL KI PC TE GB LR'.split(' '))
 for(const lang of ['zh-CN','zh-Hant','en']){
   const page=clockPage(lang)
   assert(page.includes(hourSource))
   for(const [i,h] of hours.entries()){
     const moment=hourWords(h,lang),entry=hourReading(h.id)
     assert.equal(moment.start,h.start)
     assert.equal(moment.id,entry.id)
     assert(page.includes(moment.label)&&page.includes(moment.span)&&page.includes(moment.name))
     const science=scienceWords(circadian[i],i,lang)
     assert.equal(science.source.url,circadian[i].source.url)
     assert(science.title&&science.text)
     if(lang==='en')assert.doesNotMatch(science.title+science.text+moment.guide,/\p{Script=Han}/u)
   }
   for(const r of readings){
     const entry=readingWords(r,lang)
     assert.equal(entry.line,r.line)
     assert.equal(entry.start,r.start)
     assert.equal(entry.heading,r.heading)
     assert.equal(entry.review,'pending')
     assert(sourceCard(r,lang).includes(readingLink(r)))
     assert(entry.hint&&entry.plain)
     if(lang==='en')assert.doesNotMatch(entry.hint+entry.plain,/\p{Script=Han}/u)
   }
 }
})