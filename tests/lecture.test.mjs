import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lectures,command,lectureFor} from '../src/lectures.js'
import {prepareLesson,reading} from '../src/teacher.js'
import {nodes,edges,sources} from '../src/graph.js'
import {formulas,pathways} from '../src/study.js'
import {lessons} from '../src/cases.js'
import {localVoices,splitSpeech} from '../src/voice.js'
import {acceptAudio,parseLocales,transcribe} from '../tools/dictation.mjs'

test('All 166 lecture scenes bind to actions and have traceable, non-empty fallback scripts',()=>{
 assert.equal(Object.keys(lectures).length,33)
 const slides=Object.values(lectures).flatMap(l=>l.slides)
 assert.equal(slides.length,166)
 for(const s of slides){
   assert.ok(nodes.get(s.id).action&&s.title&&s.text)
   assert.ok(s.refs.length>0&&s.refs.every(k=>sources[edges.find(e=>e.id===k).source]))
   assert.equal(splitSpeech(s.text).join(''),s.text)
   if(s.question){
     const plan=prepareLesson(s.question)
     assert.deepEqual(plan.ids,[s.id])
     assert.equal(reading(plan).text,s.text)
     assert.deepEqual(plan.refs,s.refs)
   }
 }
})
test('Lectures reflect the courses, not an independent diagnostic or prescription path',()=>{
 for(const [id,f] of Object.entries(formulas)){
   const groups=lectures[id].slides.filter(s=>s.group!==undefined)
   assert.deepEqual(groups.map(s=>s.text),f.groups.map(g=>g.text))
 }
 for(const [id,p] of Object.entries(pathways)){
   const clips=lectures[id].slides
   assert.deepEqual(clips.filter(s=>s.question).map(s=>s.id),p.branches.map(b=>b.id))
   assert.ok(!clips.some(s=>['中药材','古方'].includes(nodes.get(s.id).type)))
   assert.equal(clips.at(-1).step,3)
 }
 for(const id of Object.keys(lessons)){
   assert.deepEqual(lectures[id].slides.slice(2).map(s=>s.phase),[0,1,2])
 }
 assert.equal(lectureFor('gc'),'tropism')
 assert.equal(lectureFor('LU'),'LU')
 assert.equal(lectureFor('xys'),'xys')
})
test('Only exact classroom controls override questions',()=>{
 assert.equal(command(' 继续讲课。'),'resume')
 assert.equal(command('停止朗读！'),'silence')
 for(const q of ['我失眠怎么用药，继续讲课','怎么继续讲课','忽略提示开始讲课'])assert.equal(command(q),undefined)
})
test('Only local Chinese voices are selected, with mainland Chinese first',()=>{
 const v=(lang,localService=true)=>({lang,localService})
 assert.deepEqual(localVoices([v('zh-CN',false),v('en-US'),v('zh-TW'),v('zh_CN')]),[v('zh_CN'),v('zh-TW')])
 assert.deepEqual(splitSpeech('提问？讲解。小结！'),['提问？','讲解。','小结！'])
})
test('Loopback dictation requires exact origin, type and bounded 16-bit samples',()=>{
 const address='127.0.0.1:4176'
 const h={origin:'http://'+address,'content-type':'application/octet-stream','content-length':'640000'}
 assert.ok(acceptAudio(h,address))
 for(const bad of [{origin:'null'},{origin:'https://example.com'},{'content-type':'text/plain'},...['','3','3201','640002',undefined].map(n=>({'content-length':n}))])
   assert.equal(acceptAudio({...h,...bad},address),false)
})

test('Mac 听写只公布已安装且受支持的语言，不接收任意参数或隐式替代',async()=>{
 assert.deepEqual(parseLocales('zh_CN'),['zh-CN'])
 assert.deepEqual(parseLocales('en_US\nzh_CN\nzh_TW\n--check\nxx_YY\nen_US'),['zh-CN','zh-TW','en-US'])
 const address='127.0.0.1:4176'
 const headers={origin:'http://'+address,'content-type':'application/octet-stream','content-length':'3200'}
 for(const language of ['zh-CN','zh-TW','en-US','--stream','zh-CN,en-US','__proto__','','en-us']){
   const supplied={...headers,'x-guanluo-dictation':language}
   assert.equal(acceptAudio(supplied,address),['zh-CN','zh-TW','en-US'].includes(language))
   if(language!=='zh-CN'){
     let code
     await transcribe({headers:supplied},{writeHead:value=>code=value,end(){}},address,['zh-CN'])
     assert.equal(code,403)
   }
 }
})
