import {test} from 'node:test'
import assert from 'node:assert/strict'
import {learning,topics} from '../src/learning.js'
import {byCourse,quizCommand} from '../src/quiz.js'
import {reading,prepareLesson} from '../src/teacher.js'
import {likelyEcho} from '../src/realtime.js'
function shared(){
 let value
 return ()=>({getItem:()=>value,setItem:(k,v)=>{value=v}})
}
test('Changing rate in an older tab preserves another tab’s scores, sections, and reset',()=>{
 const store=shared(),a=learning(store),b=learning(store),id=byCourse.LU[0].id
 a.visit('LU',1,1);a.complete('LU',1);a.record(id,false)
 b.set('rate','1.2')
 const c=learning(store)
 assert.equal(c.stats().wrong,1)
 assert.equal(c.stats().done,1)
 a.record(id,true)
 assert.equal(learning(store).prefs.rate,'1.2')
 c.clear();b.set('focus','方剂配伍')
 assert.equal(learning(store).stats().tries,0)
})
test('First quiz never spoils a later lesson and skips unseen chapters',()=>{
 const s=learning(shared())
 for(const course of topics){
   const pool=s.practice(course,0)
   assert.ok(pool.length&&pool.every(q=>q.index===0),course)
 }
 s.visit('LU',1,0);s.complete('LU',1)
 assert.ok(s.practice('LU',3).every(q=>[1,3].includes(q.index)))
})
test('Repeated errors require two correct attempts before leaving review',()=>{
 const s=learning(shared()),id=byCourse.LU[0].id
 for(let i=0;i<4;i++)s.record(id,false)
 s.record(id,true)
 assert.equal(s.stats().wrong,1)
 s.record(id,true);assert.equal(s.stats().wrong,0)
})
test('Conversational ordinal questions use the actual point, and follow-ups retain context',()=>{
 const plan=prepareLesson('肺经的第三个穴位叫什么？')
 assert.deepEqual(plan.ids,['LU3'])
 assert.match(reading(plan).text,/LU3/)
 assert.deepEqual(prepareLesson('可以再讲一遍吗？',['LU3']).ids,['LU3'])
 assert.match(reading(prepareLesson('肺经第99个穴位')).text,/超出/)
})
test('Short option echoes cannot submit a quiz, explicit corrections take priority',()=>{
 assert.equal(likelyEcho('列缺','第2项，列缺。'),true)
 assert.equal(likelyEcho('第二项','第2项，列缺。'),true)
 assert.equal(likelyEcho('我选列缺','第2项，列缺。'),false)
 assert.equal(quizCommand('我选第二个，不对，我选第三个'),2)
})
