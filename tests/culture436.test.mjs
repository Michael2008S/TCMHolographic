
import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewCopy,compareReview,reviewStatement} from '../src/lessonReview.js'
import {lessonEdition} from '../src/lessonEdition.js'
import {catalogueStory} from '../src/lessonOrigin.js'
const langs=['zh-CN','zh-Hant','en']
const pack=scenes=>({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}})
test('六种历史心包三焦课只读核对，不容许替换其他字段',async()=>{
 for(const lang of langs)for(const topic of ['心包与三焦','三焦与心包']){
   const d=pack(catalogueStory('用30秒讲解'+topic+'的关系',lang).scenes)
   const f=await reviewCopy(d,lang,null)
   f.rows.at(-1).source=lessonEdition(d,lang).rows.at(-1).refs[0].label
   const result=await compareReview(d,f)
   assert.ok(result.historical&&!result.same&&result.rows.at(-1).revised)
   assert.match(result.rows.at(-1).currentSource,/G37/)
   f.rows.at(-1).source+='!'
   await assert.rejects(compareReview(d,f))
 }
})

import {scopedReview,applicableShots} from '../src/lessonReview.js'
test('专项不能跨范围沿用勾选、意见和凭据',async()=>{
 const p=pack(catalogueStory('用30秒讲解心包与三焦的关系','zh-CN').scenes)
 const f=scopedReview(await reviewCopy(p,'zh-CN','74b09c4c4d'),'relation')
 for(const r of f.rows.slice(2))r.status='checked'
 const meta={reviewer:'A',date:'2021-01-01',scope:'relation',evidence:'example',build:'74b09c4c4d'}
 f.statement=reviewStatement(f,meta)
 assert.ok((await compareReview(p,f)).same)
 assert.throws(()=>reviewStatement(f,{...meta,scope:'rights'}))
 const g=scopedReview(f,'space')
 assert.ok(g.rows.every(r=>r.status==='pending')&&!g.statement)
 assert.deepEqual(applicableShots(g,'space'),[1,2])
 g.rows[4].status='checked'
 await assert.rejects(compareReview(p,g))
})

import {storySheet} from '../src/storySheet.js'
import {publicCopy} from '../src/lessonResume.js'
import {cultureTalk} from '../src/cultureTalk.js'
test('36 份自动课程不冒充作者，选择隐藏复述仍保留内置导读',()=>{
 for(const lang of langs){
   for(const p of ['肺与大肠','心与小肠','肝与胆','脾与胃','肾与膀胱','心包与三焦'])for(const pair of [p,p.split('与').reverse().join('与')]){
     const d=pack(catalogueStory('用30秒讲解'+pair+'的关系',lang).scenes)
     assert.ok(d.data.scenes.every(s=>!s.note))
     Object.assign(d.data.scenes[0],{note:'私下复述',own:true})
     const html=storySheet(publicCopy(d,{notes:false}),lang,true)
     assert.doesNotMatch(html,/私下复述|作者复述 ·|Author retelling ·/)
     assert.match(html,/编者说明|編者說明|Editorial guide/)
   }
   assert.doesNotMatch(cultureTalk('用30秒讲解两个大指',lang).steps[1].note,/三句|three excerpts/)
 }
})

import {lessonContext,continueReading} from '../src/localLesson.js'
import {citationRelation} from '../src/lessonSources.js'
test('小指追问大指不跳段，三句两侧以原编号说明',()=>{
 for(const lang of langs){
   const p={...cultureTalk('用30秒讲解手还是足',lang),at:1}
   const c=lessonContext(p,'')
   const a=continueReading('刚才那个大指指什么',c)
   assert.equal(a.readingParent,p)
   assert.deepEqual(a.clarification.choices.map(m=>continueReading(m.query,c).at),[0,2])
   for(const [at,ch] of ['SP','SI','LU'].entries())for(const side of ['left','right']){
     const s=continueReading('show '+side,{reading:{...p,at}}).story.scenes[0]
     assert.equal(s.citation,'t1d'+at)
     assert.match(citationRelation(s,'en'),new RegExp(ch+' .*'+side,'i'))
   }
   assert.equal(continueReading('大指指什么',{reading:cultureTalk('用30秒讲解跨篇读形',lang)}).clarification.choices.length,1)
 }
})

import {advanceStation,isFork} from '../src/courseRoom.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {coursePlace,withFork,reopenCourse,checkedCourses} from '../src/coursePlaces.js'
test('腕后分支两侧双向可重开并完整播完',()=>{
 for(const side of ['L','R'])for(const reverse of [false,true]){
   const l=bridgeLesson(side,'zh-CN',reverse),i=l.steps.findIndex(isFork),last=l.steps.length-1
   assert.equal(i,reverse?last:0)
   for(const t of [0,250,600,990,1000])for(const speed of [1,.5]){
     const saved=withFork(coursePlace(l,i,true),t,true)
     const p=reopenCourse(checkedCourses([saved])[0])
     assert.equal(p.forkTick,t)
     let row={position:i,elapsed:p.forkTick*5}
     for(let j=0;j<(1000-t)/10/speed;j++)row=advanceStation(false,row.position,row.elapsed,50,speed,last,true)
     if(t<1000)assert.deepEqual(row,reverse?{position:last,elapsed:5000}:{position:1,elapsed:0})
   }
   assert.throws(()=>withFork(coursePlace(l,1,true),250,true))
 }
})

import {sampleCourses,matchCourse} from '../src/cultureClass.js'
test('三课两侧按实际镜头认课，跳过被换句的同名稿',()=>{
 for(const l of langs)for(const side of ['L','R'])for(const r of sampleCourses(l,side)){
   const s=structuredClone(r.sequence.scenes)
   assert.equal(matchCourse(s,l)?.title,r.title)
   s[0].citation='wrong'
   assert.equal(matchCourse(s,l),undefined)
 }
})

import {sourceContext,changesBetween,revisedCopy} from '../src/sourceContext.js'
import {sourceEdition} from '../src/readingEdition.js'
test('36 条定位完整，模拟三类校订，另存不修改旧稿',()=>{
 for(const lang of langs){
   const rows=sourceEdition(lang)
   assert.equal(rows.length,36)
   for(const row of rows){
     const info=sourceContext(row)
     assert.ok(info.header.includes(row.id)&&info.locator&&info.basis)
   }
   const a=rows[0],p=pack([{key:'point:LU10:R',citation:a.id,seconds:8,paraphrase:'mine'}])
   for(const field of ['plain','quote','url']){
     const b={...a,previous:a.id,id:'fixture',[field]:a[field]+'1'}
     assert.equal(changesBetween(a,b)[0].field,field)
     const d=revisedCopy(p,0,b.id,lang,'another',[a,b])
     assert.equal(d.data.scenes[0].paraphrase,field==='url'?'mine':undefined)
     assert.equal(p.data.scenes[0].citation,a.id)
   }
 }
})

import {focusedEdit} from '../src/lessonEdits.js'
import {textStory} from '../src/cultureTalk.js'
test('切侧、对读、改一镜与移镜保留原稿和时长',()=>{
 for(const [lang,ask,move,time] of [
  ['zh-CN','这段和上一句是什么关系','只把第二句放到开头，其他不动','只把第二镜改成8秒'],
  ['zh-Hant','這段和上一句是什麼關係','只把第二句放到開頭，其他不動','只把第二鏡改成8秒'],
  ['en','How does this line relate to the previous one?','Move only the second line to the front','Set only the second shot to 8 seconds']]){
   let plan={...cultureTalk('用30秒讲解两个大指',lang),at:1}
   const prior=structuredClone(plan)
   const side=continueReading('show right',{reading:plan}).readingParent
   const a=continueReading(ask,{reading:side})
   assert.ok(a?.clarification.text.includes(plan.steps[0].quote),lang)
   const b=continueReading(time,{reading:side})
   const c=continueReading(move,{reading:b})
   assert.equal(textStory(c).scenes[0].key,'route:LU:R')
   assert.deepEqual(c.steps.map(v=>v.seconds),[8,15])
   assert.deepEqual(plan,prior)
   assert.ok(focusedEdit('只把第六镜改成8秒',c.steps).issue)
   assert.equal(focusedEdit(move+' delete',c.steps),undefined)
 }
})

import {relationCourses} from '../src/cultureClass.js'
import {storySteps} from '../src/extensionPacks.js'
test('六组表里和五行都有实际可回读的镜头、资料和复述问题',()=>{
 for(const lang of langs){
   const rows=relationCourses(lang)
   assert.deepEqual(rows.map(r=>r.edge),['G22','G25','G28','G31','G34','G37','G38'])
   for(const r of rows){
     const scenes=r.sequence.scenes
     assert.equal(storySteps(pack(scenes)).at(-1).id,r.edge)
     assert.ok(r.why.includes(r.edge)&&r.question&&r.answers[r.correct]===r.edge)
     assert.equal(scenes.filter(s=>s.start).length,1)
   }
 }
})

import {observationReport} from '../src/courseSpace.js'
test('九段有证据、视角和理由才登记，不能生成正式批准',()=>{
 const m=new Map([['FJ2943',{state:'checked',reason:'edge',evidence:'E1'}]])
 const report=()=>observationReport({id:'pulmonary',lang:'en'},{},m,'test')
 assert.equal(report().rows[0].state,'pending')
 m.get('FJ2943').capture={position:.25}
 assert.equal(report().rows[0].state,'checked')
 assert.equal(report().approved,false)
})

import {currentRow} from '../src/lessonEdition.js'
import {phaseAt} from '../src/lessonMovie.js'
test('预演切镜和录像共用混合课时间轴',()=>{
 const d=lessonEdition(pack(['reading:t1d0','fork:LU.hands:R','relation:G31','frame:cage.9.inhale','reading:t1d2'].map((key,i)=>({key,seconds:i+4,...(key.startsWith('reading:')?{citation:key.slice(8)}:{})}))), 'en')
 for(const r of d.rows){
   assert.equal(currentRow(d,r.start/d.seconds),r)
   assert.equal(phaseAt(r,r.start),0)
 }
 assert.equal(currentRow(d,1),d.rows.at(-1))
})

import {readingParts,seriesCopies,completeSeries,timedStory} from '../src/timedStory.js'
import {chapterEdition} from '../src/lessonMovie.js'
import {localLesson} from '../src/localLesson.js'
test('90 秒原典与跨章边界保留总秒数，读本逐镜可达',()=>{
 for(const n of [90,101,102,150,151,180]){
   const r=localLesson('用'+n+'秒讲解'+(n===90?'两个大指':'心包与三焦的关系'),{},'zh-CN')
   const p=r.reading?readingParts(r,textStory({...r,steps:r.steps.map(s=>({...s,seconds:20}))})):timedStory(r.steps,r.story.scenes)
   const chapters=seriesCopies(p,pack([])).rows.map(x=>x.item)
   assert.deepEqual(completeSeries([...chapters].reverse()),[chapters])
   assert.deepEqual(completeSeries(chapters.slice(1)),[])
   const d=chapterEdition(chapters,'en')
   assert.equal(d.seconds,n)
   const html=storySheet(chapters,'en',true)
   assert.equal(new Set(html.match(/id="shot-\d+"/g)).size,d.rows.length)
   assert.ok(d.rows.every(r=>r.end-r.start<=20))
 }
})

import {receiverPreview} from '../src/lessonReceiver.js'
test('接收端按补丁边界拆分文件与编号，只显示实际能看到的镜头',()=>{
 const p=pack([{key:'route:LU:R',citation:'w0b',note:'mine',own:true,seconds:6},{key:'reading:t1d0',citation:'t1d0',seconds:8}])
 for(const v of ['unknown','offline','4.28','4.32.1','4.34','4.34.1','4.36']){
   const [code,file]=receiverPreview(p,publicCopy(p),v)
   assert.equal(file.visible.length,['4.34.1','4.36'].includes(v)?2:0)
   assert.equal(code.visible.length,['offline','unknown'].includes(v)?0:['4.28','4.32.1'].includes(v)?1:2)
   assert.ok(!code.lines.join('').includes('mine'))
   if(code.mode==='first')assert.deepEqual(code.visible,[{key:'route:LU:R'}])
 }
})

import {withLayers,withCourseView} from '../src/coursePlaces.js'
import {restoreChoices,selectedBackup,planRestore} from '../src/workArchive.js'
test('导入可跳过同名冲突，带层书签保留腕后进度，拒绝附加字段',()=>{
 const a=pack([{key:'organ:lungs',seconds:10}])
 const b=structuredClone(a);b.data.scenes[0].seconds=8
 const rows=[{name:'A',item:a}],before={rows,draft:null,decks:[]}
 const incoming=restoreChoices({format:'guanluo-library/1',rows:[{name:'A',item:b},{name:'B',item:b}]})
 const plan=planRestore(before,selectedBackup(incoming.slice(1)))
 assert.equal(plan.conflicts,0);assert.deepEqual(plan.next.rows.map(r=>r.name),['A','B'])
 const base=coursePlace(bridgeLesson('L','en',true),5,true)
 const view=withCourseView(base,{eye:[0,3,0],target:[0,0,0],zoom:5},null)
 const p=withLayers(withFork(view,600,true),{particles:false,labels:true,bones:true,organs:true,stomach:false,opacity:.25,skin:.6})
 assert.deepEqual(checkedCourses([p]),[p])
 assert.equal(reopenCourse(p).layers.skin,.6)
 assert.equal(reopenCourse(p).forkTick,600)
 assert.throws(()=>reopenCourse({...p,layers:{...p.layers,query:'private'}}))
})
