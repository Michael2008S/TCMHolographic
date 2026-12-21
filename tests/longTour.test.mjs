import test from 'node:test'
import assert from 'node:assert/strict'
import {channels} from '../src/routes.js'
import {readingPath} from '../src/relationPath.js'
import {resolveLesson} from '../src/lecture.js'
import {shotKey} from '../src/shotOptions.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'
import {timedStory,secondsOf,seriesCopies} from '../src/timedStory.js'
import {storySheet} from '../src/storySheet.js'
import {planRestore} from '../src/workArchive.js'
import samples from '../data/addon-samples.json' with {type:'json'}
const base=samples.find(s=>s.kind==='story')
const frames=steps=>steps.flatMap(s=>Array(s.seconds).fill([shotKey(s),s.view,s.axis]))
test('704 个双点方向各测八种时长，按秒对照分段前后的编号、侧别与顺序',()=>{
 let count=0
 for(const route of Object.values(channels))for(const a of route.points)for(const b of route.points){
   if(!readingPath(a.id,b.id)?.pair)continue
   for(const n of [20,25,60,90,120,121,150,180]){
     const steps=resolveLesson('用'+n+'秒讲解'+a.id+' '+b.id+'的关系').steps
     const plan=timedStory(steps)
     const result=n<=120?storySteps({data:{scenes:plan.items}}):seriesCopies(plan,base).rows.flatMap(r=>storySteps(r.item))
     assert.deepEqual(frames(result),frames(steps))
     assert.equal(secondsOf(result),n)
     if(n>120)assert.equal(plan.short,120)
     count++
   }
 }
 assert.equal(count,5632)
})
test('长稿文件能重新导入且保留分段署名、来源和视角，不能隐式截短',()=>{
 for(const phrase of ['二尖瓣的开合','呼吸与心跳','右侧列缺和太渊的关系']){
   const {steps}=resolveLesson('用三分钟讲解'+phrase)
   assert.throws(()=>fromStep(steps[0]),/分段/)
   const plan=timedStory(steps)
   const copy=seriesCopies(plan,base)
   const {next}=planRestore({rows:[],draft:null,decks:[]},JSON.parse(JSON.stringify(copy)))
   assert.deepEqual(next.rows,copy.rows)
   const items=next.rows.map(r=>r.item)
   const html=storySheet(items)
   assert.ok(html.includes('计划总时长 180 秒'))
   assert.equal(html.match(/<article>/g).length,12)
   assert.ok(html.includes(base.author)&&html.includes('待专业复核'))
   assert.deepEqual(frames(items.flatMap(storySteps)),frames(steps))
   assert.throws(()=>storySheet([items[0],{...items[1],source:'无关'}]))
 }
})
