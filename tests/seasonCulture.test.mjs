import test from 'node:test'
import assert from 'node:assert/strict'
import {termWords,seasonWords,culturePanel,seasonSource} from '../src/seasonCulture.js'
import {terms} from '../src/solarTerms.js'
import {tours} from '../src/seasonTours.js'

test('四季摘词、十二站和二十四节气在三种语言下使用同一来源、日期与结构',()=>{
 const hko='立春 雨水 驚蟄 春分 清明 穀雨 立夏 小滿 芒種 夏至 小暑 大暑 立秋 處暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ')
 const lines=['發陳','蕃秀','容平','閉藏']
 for(const lang of ['zh-CN','zh-Hant','en']){
   for(const [i,src] of terms.entries()){
     const t=termWords(i,lang)
     assert.equal(t.longitude,(315+i*15)%360)
     assert(t.name&&t.title&&t.prompt&&t.poem)
     assert.deepEqual(t.ids,src.ids)
     assert.equal(t.motif,src.motif)
     if(lang==='en')assert.doesNotMatch(t.name+t.prompt+t.poem,/\p{Script=Han}/u)
     if(lang==='zh-Hant')assert.equal(t.name,hko[i])
   }
   for(const [i,src] of tours.entries()){
     const t=seasonWords(i,lang),html=culturePanel(i,lang)
     assert.equal(t.line,lines[i])
     assert(html.includes(seasonSource)&&html.includes(t.question)&&html.includes(t.plain))
     assert.equal(t.terms.length,6)
     assert.equal(t.stops.length,3)
     if(lang==='en')assert.doesNotMatch(t.plain+t.question+t.name+t.lead,/\p{Script=Han}/u)
     for(const [j,s] of t.stops.entries()){
       assert.deepEqual(s.ids,src.stops[j].ids)
       assert(s.label&&s.prompt&&s.title)
     }
   }
 }
})