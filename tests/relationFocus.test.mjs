import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneConversation,sceneIntent} from '../src/sceneContext.js'
import {answer} from '../src/pocket.js'
import {resolveLesson} from '../src/lecture.js'
import {membershipSubjects} from '../src/relationFocus.js'
import {channels,routeSide} from '../src/routes.js'

function flow(path){
 let state={kind:'route',path,camera:{zoom:5},pose:{paused:true},layers:{}},generation=0
 const control=sceneConversation({capture:()=>state,revision:()=>generation,restore:s=>{generation++;state=s;return true},
   act:a=>{generation++;state={kind:'route',path:a}}})
 const previous=structuredClone(state)
 const ask=q=>control.run(sceneIntent(q))
 ask('它属于哪条经脉')
 return {control,ask,previous,get:()=>state,move:()=>generation++}
}
test('归属追问后在穴位和经脉间选择，沿用原侧与时长，回退恢复原画面',()=>{
 for(const [id,point,organ,member,owner] of [['LU',6,'肺','G78','G29'],['LI',19,'大肠','G102','G30']]){
   for(const side of ['L','R'])for(const index of [0,1]){
     const {control,ask,get,previous}=flow({id,point,side})
     const origin=routeSide(channels[id],side,point)
     assert.equal(get().path.side,origin)
     const {clarification:c,steps}=control.lesson('它和'+organ+'有什么关系')
     assert.deepEqual(steps,[])
     assert.deepEqual(c.choices.map(x=>x.id),[channels[id].points[point].id,id])
     const choice=c.choices[index]
     assert.deepEqual(answer(choice.query).list.map(x=>x.id),index?[owner]:[member,owner])
     assert(choice.choose())
     const plan=control.lesson('用25秒讲解它和'+organ+'的关系').steps
     assert.equal(plan[0].side,index?origin:side)
     assert.equal(plan[0].id,choice.id)
     assert.equal(plan.reduce((total,s)=>total+s.seconds,0),25)
     assert(plan.some(s=>s.kind==='chain'&&s.id===owner&&s.side===origin))
     assert.equal(control.lesson('讲解这个穴位和'+organ+'的关系').steps[0].id,c.choices[0].id)
     assert.equal(control.lesson('讲解这条经和'+organ+'的关系').steps[0].id,id)
     assert(ask('回到刚才').restored)
     assert.deepEqual(get(),previous)
     assert(!choice.choose())
   }
 }
 assert.deepEqual(membershipSubjects({id:'GV',point:0,side:'M'}),[{id:'GV1',side:'M'},{id:'GV',side:'M'}])
})
test('上下文只在原画面有效，未知、敏感、否定和错误侧别不触发自动讲解',()=>{
 const {control,move}=flow({id:'LU',point:6,side:'R'})
 const question='讲解它和肺的关系'
 const [point]=control.lesson(question).clarification.choices
 for(const q of ['讲解它和未知的关系','讲解它和肺的关系怎么治','不要讲解它和肺的关系','我胸痛它和肺有什么关系','它和桔梗的关系','<讲解它和肺的关系>','讲解它和左侧经渠的关系']){
   const result=control.lesson(q)
   assert(!result.reference&&!result.steps.length,q)
 }
 move()
 assert(!point.choose())
 assert(!control.lesson(question).reference)
 const another=flow({id:'LU',point:6,side:'R'}).control
 const choice=another.lesson(question).clarification.choices[1]
 another.clear()
 assert(!choice.choose())
 assert(!another.lesson(question).reference)
})

test('只提问未移动时以刚才命名的点为准，不把漫游结束的标记当成追问对象',()=>{
 const state={kind:'route',path:{id:'ST',point:2,side:'L'}}
 let rev=1
 const c=sceneConversation({capture:()=>state,revision:()=>rev})
 for(const [name,point,side] of [['右侧中府','LU1','R'],['中府','LU1','L'],['右侧迎香','LI20','R'],['百会','GV20','M']]){
   const active=c.mention(answer(name+'属于哪条经'))
   const channel=point.slice(0,2)
   assert(active())
   const q='它和'+channels[channel].name+'有什么关系'
   const result=c.lesson(q)
   assert(!result.review)
   const response=answer(result.reference)
   assert.deepEqual([response.id,response.end],[point,channel])
   const steps=c.lesson('用25秒讲解'+q).steps
   assert.deepEqual([steps[0].id,steps[0].side],[point,side])
   assert.equal(steps.reduce((n,s)=>n+s.seconds,0),25)
   const [target,end]={LU1:['鱼际','LU10'],LI20:['合谷','LI4'],GV20:['神庭','GV24']}[point]
   const next=c.lesson('它和'+target+'有什么关系')
   assert.equal(next.review.id,point)
   assert.equal(next.review.end,end)
   assert.equal(next.review.list[0].from,point)
   rev++
   assert(!active())
   const stale=c.lesson(q)
   assert(!stale.reference&&!stale.review)
   assert(!resolveLesson(q,state).review)
 }
 c.mention(answer('右侧中府'))
 c.mention(null)
 assert(!c.lesson('它和鱼际有什么关系').reference)
 assert.equal(state.path.point,2)
})
