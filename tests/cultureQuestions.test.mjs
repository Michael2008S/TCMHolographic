import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cultureIntent,culturePrompt,cultureReply} from '../src/cultureQuestions.js'
import {sceneConversation,sceneIntent} from '../src/sceneContext.js'
import {readingLink,readings} from '../src/readings.js'
import {pairingFor} from '../src/versePairs.js'
import {hourWords,readingWords,hourSource} from '../src/timeWords.js'
import {seasonWords,termWords,seasonSource} from '../src/seasonCulture.js'
import {calendarSource,positionSource} from '../src/solarTerms.js'
import {hourReading,moment,minuteText} from '../src/hours.js'

const urls=a=>a.references.map(v=>v.url)
for(const lang of ['zh-CN','zh-Hant','en']){
 test(lang+' · 14 篇目问答按整理稿定位，两句对读各有一处来源',()=>{
   for(const key of ['plain','picture','source','compare','hour','season','peer','term']){
     const value=sceneIntent(culturePrompt(key,lang))
     assert.equal(value.op,'culture')
     assert.equal(value.key,key)
     assert.equal(value.language||'zh-CN',lang)
   }
   for(const r of readings){
     const scene={kind:'reading',reading:{key:r.key,tab:'plain'}}
     const peer=pairingFor(r.key,lang).lines.find(t=>t.reading!==r)
     for(const key of ['plain','picture','source','compare']){
       const answer=cultureReply(scene,key,lang)
       assert(answer.text.includes('「'+r.line+'」'))
       assert.equal(answer.language,lang)
       assert(answer.references[0].label.includes(r.heading))
       assert(answer.references[0].label.includes(String(r.start)))
       assert.deepEqual(urls(answer),[readingLink(r),...(key==='compare'?[readingLink(peer.reading)]:[])])
       if(key==='compare')assert(answer.text.includes(peer.plain))
       if(key==='plain'||key==='picture')assert(answer.text.includes(readingWords(r,lang)[key==='picture'?'hint':'plain']))
       assert.equal(answer.prompts.length,3)
       for(const prompt of answer.prompts)assert.notEqual(cultureIntent(prompt).key,key)
     }
   }
 })
 test(lang+' · 一天 1440 分钟分别核对配属与经文',()=>{
   for(let minute=0;minute<1440;minute++){
     const hour=hourWords(moment(minute).item,lang)
     const answer=cultureReply({kind:'clock',minute},'hour',lang)
     const reading=hourReading(hour.id)
     assert(answer.text.startsWith(minuteText(minute)+' · '+hour.label+' '+hour.span))
     assert(answer.text.includes(reading.line))
     assert.deepEqual(urls(answer),[hourSource,readingLink(reading)])
   }
 })
 test(lang+' · 十二站、四季摘词、节气依据和当前画面各归其位',()=>{
   for(let i=0;i<4;i++){
     const season=seasonWords(i,lang)
     for(let step=0;step<3;step++){
       const s={kind:'anatomy',topic:{kind:'season',index:i,step}}
       assert(cultureReply(s,'picture',lang).text.includes(season.stops[step].prompt))
       assert(cultureReply(s,'season',lang).text.includes(season.plain))
       assert(cultureReply(s,'peer',lang).text.includes(seasonWords((i+1)%4,lang).line))
       assert.deepEqual(urls(cultureReply(s,'source',lang)),[seasonSource])
     }
   }
   for(let i=0;i<24;i++){
     const term=termWords(i,lang)
     const s={kind:'anatomy',topic:{kind:'term',index:i}}
     const date=cultureReply(s,'term',lang)
     assert(date.text.includes(term.name))
     assert(date.text.includes(term.longitude+'°'))
     assert.deepEqual(urls(date),[calendarSource,positionSource])
     assert(cultureReply(s,'picture',lang).text.includes(term.prompt))
     assert(cultureReply(s,'source',lang).text.includes(seasonWords(term.season,lang).line))
     assert(!cultureReply(s,'source',lang).text.includes(term.name))
   }
 })
}
test('重复问句现场读取，不改动视图、不沿用失效篇目和时刻',()=>{
 let scene={kind:'reading',reading:{key:'LU-fork'}}
 const chat=sceneConversation({capture:()=>scene,restore:assert.fail,act:assert.fail})
 const reply=q=>chat.run(sceneIntent(q))
 assert.match(reply('这句怎么读').text,/從腕後/)
 scene={kind:'clock',minute:25}
 assert.match(reply('这句怎么读').text,/目銳眥/)
 assert.deepEqual(urls(reply('和下一季对读')),[])
 scene={kind:'anatomy',topic:{kind:'season',index:2,step:1}}
 assert.match(reply('这句怎么读').text,/容平/)
 for(const q of ['这个节气怎么来的','这个时辰怎么来的？','两句怎么对读'])assert.deepEqual(urls(reply(q)),[])
 for(const invalid of [null,{kind:'clock',minute:-1},{kind:'clock',minute:1440},{kind:'reading',reading:{key:'missing'}},{kind:'anatomy',topic:{kind:'term',index:24}},{kind:'route',topic:{kind:'season',index:0}}]){
   scene=invalid
   assert.deepEqual(urls(reply('原文出自哪里')),[])
 }
})
test('只匹配完整问题，个人描述、拼接命令和网页标记不由文化问答接管',()=>{
 for(const text of ['请问这句怎么读？','Please compare the two lines','原文出自哪裡？','這句是什麼意思？'])assert.equal(cultureIntent(text)?.op,'culture')
 for(const text of [null,42,'','这句怎么读，帮我开药','这个时辰怎么来的？我胸痛','换到右侧再问图中哪些是示意','<b>这句话什么意思</b>','原文出自哪里\n','toString','__proto__'])assert.equal(cultureIntent(text),undefined)
})
