import test from 'node:test'
import assert from 'node:assert/strict'
import {answer} from '../src/pocket.js'
import {sceneConversation,sceneIntent} from '../src/sceneContext.js'

function start(){
 let state={kind:'route',path:{id:'ST',point:2,side:'L'}},rev=0
 const move=path=>{state={kind:'route',path};rev++}
 const c=sceneConversation({capture:()=>state,revision:()=>rev,act:move,restore:s=>{move(s.path);return true}})
 return {c,move,ask:q=>c.run(sceneIntent(q)),scene:()=>state.path}
}
test('屏幕上的巨髎与上一问点名的中府各自保留，归属、描述和限时讲解一致',()=>{
 const {c,ask,scene}=start()
 c.mention(answer('右侧中府属于哪条经'))
 for(const q of ['它和肺经有什么关系','它属于哪条经','它是什么穴位','这个穴位是什么','它是什么','请问它属于哪一条经脉']){
   const {reference}=c.lesson(q)
   assert.match(reference,/右侧中府/,q)
   const a=answer(reference)
   assert.equal(a.id,'LU1')
   assert.equal(a.anchor.side,'R')
 }
 const steps=c.lesson('用25秒讲解它').steps
 assert.deepEqual([steps[0].id,steps[0].side],['LU1','R'])
 assert.equal(steps.reduce((a,s)=>a+s.seconds,0),25)
 assert.equal(c.lesson('用25秒讲解当前画面').steps[0].id,'ST3')
 assert.equal(c.lesson('当前画面是什么').reference,undefined)
 assert.match(ask('当前画面是什么').text,/巨髎/)
 assert.deepEqual(scene(),{id:'ST',side:'L',point:2})
 ask('看看右侧中府')
 c.mention(answer('右侧中府'))
 assert.equal(c.lesson('它属于哪条经').reference,undefined)
 assert.match(ask('它属于哪条经').text,/右侧中府/)
 assert.equal(scene().point,null)
 assert(ask('回到刚才').restored)
 assert.equal(scene().point,0)
})

test('两穴位保留顺序和各自侧别，前者后者、选择、清空和手动切换都受约束',()=>{
 for(const [pair,a,b,channel,sideA,sideB] of [
   ['右侧列缺和太渊','LU7','LU9','肺经','R','R'],['右侧太渊和列缺','LU9','LU7','肺经','R','R'],
   ['右侧迎香和扶突','LI20','LI18','大肠经','R','L'],['百会和囟会','GV20','GV22','督脉','M','M']
 ]){
   const {c,move}=start()
   const q='和'+channel+'有什么关系'
   const initial=answer(pair+'有什么关系')
   c.mention(initial)
   for(const raw of ['它'+q,'用25秒讲解它','它属于哪条经','它是什么穴位']){
     const r=c.lesson(raw)
     assert.deepEqual(r.clarification?.choices.map(v=>v.id),[a,b],raw)
     assert(!r.steps.length&&!r.reference)
   }
   for(const [word,id,side] of [['前者',a,sideA],['后者',b,sideB]]){
     assert.equal(answer(c.lesson(word+q).reference).id,id)
     const plan=c.lesson('用25秒讲解'+word+'和'+channel+'的关系').steps
     assert.equal(plan[0].id,id)
     assert.equal(plan[0].side,side)
     assert.equal(plan.reduce((a,s)=>a+s.seconds,0),25)
     assert.equal(c.lesson('用25秒讲解'+word).steps[0].id,id)
     assert.equal(c.lesson('用25秒讲解它').steps[0].id,id)
   }
   c.mention(initial)
   const choices=c.lesson('它'+q).clarification.choices
   assert(choices[1].choose())
   assert.equal(c.lesson('用25秒讲解它').steps[0].id,b)
   move({id:'LU',point:2,side:'L'})
   assert(!choices[0].choose())
   assert.equal(c.lesson('用25秒讲解它').steps[0].id,'LU3')
   c.mention(initial)
   const stale=c.lesson('它属于哪条经').clarification.choices[0]
   c.clear()
   assert(!stale.choose())
   assert(!c.lesson('后者'+q).reference)
 }
})
test('未知对象、缺失的后者和越界问法不能被替换成可执行讲解',()=>{
 const {c}=start()
 c.mention(answer('右侧中府属于哪条经'))
 for(const q of ['后者和肺经的关系','讲解后者','不要讲解它','我胸痛它是什么穴位','用25秒讲解它和未知的关系','用1秒讲解它','讲解它和左侧鱼际的关系','它是什么穴位<test>']){
   const r=c.lesson(q)
   assert(!r.reference&&!r.steps.length,q)
 }
})
