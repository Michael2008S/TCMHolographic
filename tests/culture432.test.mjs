import test from 'node:test'
import assert from 'node:assert/strict'
import {nodes} from '../src/graph.js'
import {inquiry} from '../src/cultureLinks.js'
import {pairSequence} from '../src/lessonOrigin.js'
import {citationFor,citationRepairs} from '../src/lessonSources.js'
import {delivery,shortInput} from '../src/lessonReceiver.js'
import {lessonEdition} from '../src/lessonEdition.js'
import {storySheet} from '../src/storySheet.js'
const pack=scenes=>({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}})
const langs=['zh-CN','zh-Hant','en']
test('所有入口的原句随经脉走，含反读、讲义、视频数据、旧稿和编号',()=>{
 for(const lang of langs){
   let count=0
   for(const id of nodes.keys()){
     const entry=inquiry(id,lang)
     if(!['G25','G28','G31'].includes(entry?.id))continue
     count++
     const {scenes}=pairSequence({entry,stage:1},lang)
     const p=pack(scenes),rows=lessonEdition(p,lang).rows
     const reopened=shortInput(delivery(p,{receiver:{major:4,minor:30}}).hash,lang).sequence
     const articles=storySheet(p,lang,true).split('<article')
     for(const [i,l] of entry.lines.entries()){
       assert.equal(rows[i].quote,l.line)
       assert.equal(citationFor(reopened.scenes[i],lang).quote,l.line)
       assert.ok(articles[i+1].includes('<blockquote lang="zh">「'+l.line+'」'))
     }
     assert.deepEqual(citationRepairs(p,lang),[])
     scenes[0].citation=scenes[1].citation
     assert.equal(citationRepairs(p,lang)[0].to.quote,entry.lines[0].line)
     assert.equal(scenes[0].citation,scenes[1].citation)
   }
   assert.equal(count,137)
 }
})

import {pairAnswer} from '../src/cultureLinks.js'
import {startOf} from '../src/lessonReceiver.js'
test('正反读两句、归属和表里分别进入五个位置并保持侧别',()=>{
 for(const id of ['肺','大肠','脾','心']){
   const entry=inquiry(id,'zh-CN')
   for(const [i,{channel:selected}] of entry.lines.entries()){
     for(const [q,index] of [['它在哪儿',i],['这句话是什么意思',i],['它属于哪里',i+2],['哪条资料说表里',4]]){
       const answer=pairAnswer(entry,'zh-CN',q,selected)
       const {scenes}=pairSequence({entry,...answer,selected,sides:{[selected]:'R'}},'zh-CN')
       assert.equal(startOf(scenes),index)
       assert.ok(scenes[i].key.endsWith(':R')&&scenes[i+2].key.endsWith(':R'))
       assert.match(citationFor(scenes[i]).relation,/同经/)
       assert.deepEqual(citationRepairs(pack(scenes)),[])
       lessonEdition(pack(scenes),'zh-CN')
     }
   }
 }
})

import {cultureTalk,seasonStory} from '../src/cultureTalk.js'
import {validatePack} from '../src/extensionPacks.js'
test('节气镜头保持独立身份，换起点不改所属季节',()=>{
 for(const lang of langs)for(const [q,ids] of [['立春和秋分',[0,15]],['立秋与春分',[12,3]],['立春和雨水',[0,1]]]){
   const plan=cultureTalk('用30秒讲解'+q,lang)
   assert.deepEqual(plan.steps.map(s=>s.item.term),ids)
   const {scenes}=seasonStory(plan,1)
   validatePack(pack(scenes))
   assert.deepEqual(scenes.map(s=>s.key),ids.slice().reverse().map(id=>'topic:term.'+id+'.0'))
   assert.match(citationFor(scenes[0],'en').relation,/season opening/)
   scenes[0].origin.term=23
   assert.throws(()=>validatePack(pack(scenes)))
 }
})

import {availableShots,shotKey} from '../src/shotOptions.js'
import {usesZa} from '../src/zaParts.js'
import {shotEvidence} from '../src/shotEvidence.js'
test('逐镜核对补充模型署名与待审标识',()=>{
 let count=0
 for(const step of availableShots()){
   const key=shotKey(step),za=usesZa({refs:shotEvidence(step)})
   const row=lessonEdition(pack([{key,seconds:4,citation:'w0'}]),'zh-CN').rows[0]
   assert.equal(row.credits.join(' ').includes('Z-Anatomy'),za,key)
   assert.match(row.pending,/待核/)
   if(za){count++;assert.match(row.credits[1],/Lluís.*CC BY-SA/)}
 }
 assert.equal(count,279)
})

import {captionPage} from '../src/lessonMovie.js'
test('长字幕逐页完整保留，终点能读到最后一个字',()=>{
 const text='长句📖'.repeat(120),page=t=>captionPage([text],s=>Array.from(s).length*22,t)
 const n=page(0).total
 assert.ok(n>1)
 assert.equal(Array.from({length:n},(_,i)=>page((i+.5)/n).lines.join('')).join(''),text)
 assert.equal(page(1).index,n-1)
})

import {localLesson} from '../src/localLesson.js'
import {findEntries} from '../src/atlasIndex.js'
test('课程同义问法、搜索和讲解保持两句与读序',()=>{
 for(const q of ['肺与大肠为什么相表里','肺与大肠的关系','心和小肠互为表里','胃和脾的关系','右腕后两线']){
   for(const n of [30,90]){
     const text='用'+n+'秒讲解'+q
     assert.equal(findEntries(text).matches[0].kind,'shortDraft',q)
     const {story}=localLesson(text,{},'zh-CN')
     assert.equal(story.refs.length,2)
     assert.equal(story.scenes.reduce((x,s)=>x+s.seconds,0),n)
     validatePack(pack(story.scenes))
     if(q.startsWith('右'))assert.ok(story.scenes.every(s=>s.key.endsWith(':R')))
   }
 }
 assert.ok(!localLesson('用30秒讲解心和大肠的关系',{},'zh-CN').story)
})

import {textStory} from '../src/cultureTalk.js'
import {reviewCopy} from '../src/lessonReview.js'
test('文字镜头不虚构人体位置，校订编号须匹配，读本、送审与回读保留出处',async()=>{
 for(const q of ['两个大指','跨篇读形','手还是足'])for(const lang of langs){
   const plan=cultureTalk('用30秒讲解'+q,lang),{scenes}=textStory(plan,1)
   const p=pack(scenes)
   const html=storySheet(p,lang,true)
   assert.ok(!html.includes('BodyParts3D')&&html.includes('4.31 / 1'))
   assert.equal((await reviewCopy(p,lang)).rows[0].quote,plan.steps[0].quote)
   assert.equal(delivery(p,{receiver:{major:4,minor:30}}).full,false)
   assert.deepEqual(shortInput(delivery(p,{receiver:{major:4,minor:31}}).hash).sequence.scenes,scenes)
   scenes[0].citation='s1'
   assert.throws(()=>validatePack(p))
 }
})

test('六组双向可编排，G37 只读经脉和概念，新编号不投递到旧站',()=>{
 for(const lang of langs)for(const id of ['心包','三焦','肝','胆','肾','膀胱','心','小肠','脾','胃','肺','大肠']){
   const entry=inquiry(id,lang),{scenes,title,source}=pairSequence({entry,stage:0},lang)
   const p=validatePack({...pack(scenes),title,source})
   for(const [i,line] of entry.lines.entries())assert.equal(citationFor(scenes[i],lang).quote,line.line)
   const current=delivery(p,{receiver:{major:4,minor:31}})
   assert.ok(current.full&&shortInput(current.hash))
   assert.equal(delivery(p,{receiver:{major:4,minor:30}}).full,['G25','G28','G31'].includes(entry.id))
   if(entry.id==='G37')assert.ok(scenes.every(s=>/^(chain|route):/.test(s.key)))
 }
})

import {hourStory} from '../src/cultureTalk.js'
import {hours} from '../src/hours.js'
import {terms} from '../src/solarTerms.js'
test('十二时辰和二十四节气两两组合不混用原文和现代资料',()=>{
 for(const lang of langs)for(const rows of [hours,terms])for(const a of rows)for(const b of rows){
   if(a===b)continue
   const plan=cultureTalk('用30秒讲解'+(a.label||a.name)+'与'+(b.label||b.name)+'的区别',lang)
   const story=rows===hours?hourStory(plan):seasonStory(plan)
   validatePack(pack(story.scenes))
   assert.equal(story.scenes.length,2)
   for(const [i,row] of plan.steps.entries()){
     assert.equal(citationFor(story.scenes[i],lang).quote,row.quote)
     assert.equal(!!row.science,rows===hours)
   }
 }
})

import {publicCopy,privateEdition} from '../src/lessonResume.js'
import {planRestore} from '../src/workArchive.js'
test('作品可选复述与改写，私人备份含来路与暂停，读本提供起点',()=>{
 const p=pack(seasonStory(cultureTalk('用30秒讲解从立春到春秋段首')).scenes)
 Object.assign(p.data.scenes[0],{note:'private',paraphrase:'personal',pauseAt:97,peer:true})
 p.data.scenes[1].start=true
 const file=publicCopy(p,{notes:false,readings:false})
 assert.doesNotMatch(JSON.stringify(file),/private|personal|origin|pauseAt|peer/)
 assert.match(storySheet(file,'en',true),/href="#shot-2"[^>]*>Read from author start/)
 assert.deepEqual(planRestore({rows:[],draft:null,decks:[]},privateEdition(p)).next.draft,p)
})

import {courseAdvance} from '../src/courseRoom.js'
test('腕部只走整数站，慢速和停顿不跨站，心肺保留连续插值',()=>{
 let state={position:0,elapsed:0}
 for(let i=0;i<99;i++)state=courseAdvance(false,state.position,state.elapsed,100,.5)
 assert.equal(state.position,0)
 assert.deepEqual(courseAdvance(false,0,state.elapsed,100,.5),{position:1,elapsed:0})
 assert.equal(courseAdvance(true,1,0,100,.5).position,1+50/3200)
 assert.equal(courseAdvance(false,2,0,60000).elapsed,120)
})

import {ensureShotIds,relocatePause,markPause} from '../src/lessonResume.js'
test('重复镜头重排、改时长、删除与跨设备恢复',()=>{
 const items=[4,8,12].map(seconds=>({key:'route:LU',seconds}))
 ensureShotIds(items);markPause(items,1,.42)
 const after=structuredClone(items).reverse()
 after[1].seconds=6;after.unshift(after.splice(1,1)[0])
 assert.deepEqual(relocatePause(items,after),{index:0,t:.42,exact:true})
 assert.deepEqual(relocatePause(items,after.slice(1)),{index:0,t:0,exact:false})
 assert.ok(!JSON.stringify(publicCopy(pack(items))).includes('uid'))
 assert.equal(planRestore({rows:[],draft:null,decks:[]},privateEdition(pack(items))).next.draft.data.scenes[1].uid,items[1].uid)
 assert.throws(()=>validatePack(pack([items[0],items[0]])))
})

import {compareReview,reviewStatement} from '../src/lessonReview.js'
test('带镜号的退修跨副本定位，变动和退回结论可查',async()=>{
 const p=pack([{key:'route:LU',seconds:5},{key:'route:LU',seconds:5}])
 ensureShotIds(p.data.scenes)
 const file=await reviewCopy(p,'en')
 const scope={reviewer:'fixture',scope:'text',date:'2020-01-01',evidence:'test',build:'0123456789'}
 assert.throws(()=>reviewStatement(file,scope))
 file.rows[0].status='checked'
 Object.assign(file.rows[1],{status:'issue',feedback:'check'})
 file.statement=reviewStatement(file,scope)
 assert.equal(file.statement.conclusion,'revise')
 assert.ok((await compareReview(p,file)).same)
 p.id='tour-copy'
 p.data.scenes.reverse()[0].note='edit'
 const r=await compareReview(p,file)
 assert.ok(!r.same&&r.rows[0].moved&&!r.rows[0].revised&&r.rows[1].revised)
 assert.equal(r.rows[1].numberNow,1)
 p.data.scenes.shift()
 assert.ok((await compareReview(p,file)).rows[1].removed)
 file.statement.conclusion='checked'
 await assert.rejects(compareReview(p,file))
})

import {drawTimings,fieldReport,intervalCheck} from '../src/deviceCheck.js'
test('真机表默认未测，帧耗时独立统计，不导出作者文字',()=>{
 const arr=[],tick=intervalCheck(arr)
 for(let i=0;i<=300;i++)tick(100*i)
 const timings=drawTimings(arr)
 assert.deepEqual(timings,{p50:100,p95:100,worst:100,intervals:300})
 assert.equal(drawTimings([1600]),null)
 assert.throws(()=>fieldReport('test','',{},{ }))
 const row=fieldReport('test','iPhone',{offline:'pass',restore:'ok',note:'private'},new Map([['eco',{timings}]]))
 assert.equal(row.cases.offline,'pass')
 assert.equal(row.cases.restore,'untested')
 assert.doesNotMatch(JSON.stringify(row),/private/)
 assert.deepEqual(row.draws,[timings,null,null,null])
})

test('自然提问只接收完整同类时令名称，保留三语入口',()=>{
 for(const text of ['子时与午时的区别','子時與午時的區別？','春分和秋分有什么区别','立夏与冬至有何不同']){
   const lesson=localLesson(text,{},'zh-CN')
   assert.ok(lesson.reading,text)
   assert.equal(lesson.steps.length,2)
   assert.equal(findEntries(text).matches[0].kind,'shortDraft')
 }
 for(const q of ['子时与立夏的区别','立夏与冬至的区别再删除','不要子时与午时的区别'])assert.ok(!cultureTalk(q))
})

import {lessonWebm} from '../src/lessonWebm.js'
test('帧时钟拒绝丢帧、乱序与未从关键帧开始的视频',async()=>{
 const list=Array.from({length:60},(_,i)=>({timestamp:Math.round(i*1e6/15),data:new Uint8Array([1,2]),key:i%15===0}))
 const encode=()=>lessonWebm(720,1080,15,4,list)
 assert.deepEqual([...new Uint8Array(await encode().slice(0,4).arrayBuffer())],[26,69,223,163])
 list[0].key=false;assert.throws(encode)
 list[0].key=true;list[16].timestamp++;assert.throws(encode)
 list.pop();assert.throws(encode)
})
