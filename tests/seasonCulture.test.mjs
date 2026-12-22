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
import {seasonReading} from '../src/seasonCulture.js'
import {parseScene} from '../src/shareLink.js'
test('春冬摘句保留原字和同段上下文，交接只含公开出处和对应第一站',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const first of [0,1,2,3]){
   const {text,entries}=seasonReading(first,lang)
   assert.deepEqual(entries.map(e=>e.index),[first,3-first])
   assert.equal(text.split(seasonSource).length,3)
   if(first===1||first===2){
     assert.match(text,/此謂蕃秀。天地氣交/)
     assert.match(text,/此謂容平。天氣以急/)
   }else{
     assert.match(text,/此謂發陳。天地俱生/)
     assert.match(text,/此謂閉藏。水冰地坼/)
   }
   for(const e of entries){
     const s=parseScene(new URL(e.url).hash)
     assert.deepEqual([s.kind,s.index,s.step],['season',e.index,0])
     for(const k of ['url','task','ref','quote','gloss','scene'])assert(text.includes(e[k]))
   }
 }
})

import {textChoices} from '../src/readingMode.js'
import {findEntries} from '../src/atlasIndex.js'
test('全图和文字入口按章节与同段词义找回对读，保留歧义',()=>{
 for(const [q,keys] of [['春冬对读',[0,3]],['夏秋對讀',[1,2]],['四氣調神大論',[0,1,2,3]],['Suwen Chapter 2',[0,1,2,3]],['春三月，此谓发陈',[0]],['水冰地坼',[3]],['Summer opening',[1]],['天气以急',[2]]]){
   const rows=textChoices(q)
   assert.deepEqual(rows.map(r=>r.key),keys,q)
   assert(rows.every(r=>r.openPair&&r.choose===(keys.length>1)))
   assert.deepEqual(rows,findEntries(q).matches)
 }
 for(const [q,index] of [['表裏',5],['中焦',6],['Middle Jiao',6]])assert.equal(textChoices(q)[0].gloss,index)
 assert.equal(textChoices('立春')[0].kind,'term')
})
