import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lectures} from '../src/lectures.js'
import {bank,byCourse,choices,quizCommand} from '../src/quiz.js'
import {learning,sectionCount,storageKey,read} from '../src/learning.js'
import {edges,sources} from '../src/graph.js'
import {detector} from '../src/realtime.js'

test('Every question has one fixed answer, two distractors, and traceable slide evidence',()=>{
 assert.equal(sectionCount,166)
 assert.equal(bank.size,145)
 assert.deepEqual(Object.keys(byCourse),Object.keys(lectures))
 for(const [id,list] of Object.entries(byCourse)){
   assert.ok(list.length>=2)
   for(const q of list){
     const slide=lectures[id].slides[q.index]
     assert.equal(bank.get(q.id),q)
     assert.equal(q.refs,slide.refs)
     assert.ok(q.refs.length>0)
     for(const key of q.refs)assert.ok(sources[edges.find(e=>e.id===key)?.source],key)
     assert.ok(!q.others.includes(q.answer))
     assert.doesNotMatch(q.prompt+q.answer+q.explain,/undefined|null/)
     for(const x of [0,.35,.7,.999]){
       const answers=choices(q,()=>x)
       assert.equal(new Set(answers).size,3)
       assert.ok(answers.includes(q.answer))
     }
   }
 }
})
test('Speech controls use whole utterances and avoid accidentally grading a question',()=>{
 for(const q of ['选择A','第1个','我选第一项。','一','答案是 a'])assert.equal(quizCommand(q),0)
 for(const q of ['选二','第二个选项','B','我选2'])assert.equal(quizCommand(q),1)
 assert.equal(quizCommand('选三'),2)
 assert.equal(quizCommand('我选列缺。',['中府','列缺','少商']),1)
 assert.equal(quizCommand('列缺属于哪条经',['列缺']),undefined)
 assert.equal(quizCommand('下一题。'),'next')
 assert.equal(quizCommand('回到讲课'),'exit')
 assert.equal(quizCommand('开始随堂测验'),'start')
 assert.equal(quizCommand('我想知道为什么选一'),undefined)
 assert.equal(quizCommand('第三项对吗'),undefined)
})
function mock(initial){
 let raw=initial
 return ()=>({getItem(k){assert.equal(k,storageKey);return raw},setItem(k,s){assert.equal(k,storageKey);raw=s}})
}
test('Saved progress de-duplicates sections and returns to skipped sections after reaching the end',()=>{
 const store=mock(),s=learning(store)
 s.visit('LU',0,2);s.complete('LU',0);s.complete('LU',0)
 s.visit('LU',2,1)
 assert.deepEqual(learning(store).position('LU'),{index:2,line:1})
 s.visit('LU',3,0);s.complete('LU',3)
 assert.equal(s.stats().finished,0)
 assert.equal(s.stats().done,2)
 assert.deepEqual(learning(store).position('LU'),{index:1,line:0})
 for(const i of [1,2]){s.visit('LU',i,0);s.complete('LU',i)}
 assert.equal(s.stats().finished,1)
})
test('Recommendations adapt to focus and mistakes, remediation preserves cumulative counts',()=>{
 const store=mock(),s=learning(store)
 const q=byCourse.LU[1]
 s.record(q.id,false)
 assert.equal(s.practice('LU',1)[0],q)
 assert.equal(s.checkpoint('LU',q.index),undefined)
 s.set('reviewOnPlay',true)
 assert.equal(s.checkpoint('LU',q.index),q)
 assert.equal(s.recommend().index,q.index)
 s.set('focus','方剂配伍')
 assert.equal(s.recommend().course,'sjzt')
 assert.deepEqual(s.practice(),[q])
 s.record(q.id,true)
 const r=learning(store)
 assert.equal(r.stats().accuracy,'50%')
 assert.equal(r.stats().wrong,0)
 assert.equal(r.stats('LU').tries,2)
 assert.deepEqual(r.practice(),[])
 assert.equal(r.prefs.focus,'方剂配伍')
 r.clear()
 assert.equal(learning(store).stats().tries,0)
})
test('Invalid, old or unavailable storage is isolated from classroom state',()=>{
 const s=learning(()=>{throw Error('blocked')})
 assert.equal(s.persistent,false)
 s.visit('LU',2,0);s.record(byCourse.LU[0].id,true)
 assert.equal(s.stats().hits,1)
 const junk=learning(mock(JSON.stringify({version:1,prefs:{rate:'fast',autoQuiz:'yes',focus:'???'},
   courses:{LU:{done:[0,1,1,-4,88],index:2,line:-1},bad:{index:1,done:[]}},
   scores:{bad:{tries:4,hits:4},'LU/LU1':{hits:9,tries:0}}})))
 assert.equal(junk.stats().done,2)
 assert.equal(junk.stats().tries,0)
 assert.equal(junk.prefs.rate,'1')
 assert.equal(junk.prefs.autoQuiz,false)
 assert.equal(junk.position('LU').line,0)
 assert.equal(learning(mock('{bad')).stats().done,0)
})
test('Sensitivity controls speech onset during playback and pause tolerance controls endpoint',()=>{
 function replay(sensitivity,silence){
   const events=[]
   const d=detector({sensitivity,silence,speaking:()=>true,start:()=>events.push('start'),chunk(){},finish:()=>events.push('finish')})
   for(let i=0;i<100;i++)d.push(new Float32Array(128).fill(i<25?.021:0))
   return events
 }
 assert.deepEqual(replay('灵敏',500),['start','finish'])
 assert.deepEqual(replay('灵敏',1100),['start'])
 assert.deepEqual(replay('抗干扰',500),[])
})

test('旧版默认保存的朗读状态不自动启用声音，新版保留手动课堂选择',()=>{
 assert.equal(read().prefs.captionsOnly,true)
 const prior=read({version:1,prefs:{silent:false,rate:'1.2'}})
 assert.equal(prior.prefs.captionsOnly,true)
 assert.equal(prior.prefs.rate,'1.2')
 prior.prefs.captionsOnly=false
 assert.equal(read(prior).prefs.captionsOnly,false)
})
