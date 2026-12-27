
import test from 'node:test'
import assert from 'node:assert/strict'
import {validatePack,storySteps} from '../src/extensionPacks.js'
import {privateEdition,publicCopy} from '../src/lessonResume.js'
import {storySheet} from '../src/storySheet.js'
import {planRestore} from '../src/workArchive.js'
const pack=scenes=>({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title:'test',source:'test',author:'local',license:'CC-BY-4.0',data:{scenes}})
const langs=['zh-CN','zh-Hant','en']
test('混合课六种双向对照均可重排和迁移，公开副本不带对照',()=>{
 for(let start=0;start<3;start++)for(let peer=0;peer<3;peer++){
   const a=[{key:'reading:t1d0',citation:'t1d0',seconds:10},{key:'route:LU',seconds:10},{key:'route:LI',seconds:10}]
   a[start].start=true;a[peer].peer=true
   const p=pack(a)
   if(start===peer){assert.throws(()=>validatePack(p));continue}
   for(const order of [a,a.slice().reverse()]){
     const d=validatePack(pack(order))
     assert.equal(storySteps(d).length,3)
     assert.equal(storySheet(d,'zh-CN',true).split('<article').length,4)
     assert.deepEqual(planRestore({draft:null,rows:[],decks:[]},privateEdition(d)).next.draft,d)
     assert.ok(!publicCopy(d).data.scenes.some(s=>s.peer))
   }
   a[peer].start=true;assert.throws(()=>validatePack(p))
   delete a[peer].start;delete a[start].start;assert.throws(()=>validatePack(p))
   a[start].start=true;a[1].seconds=21;assert.throws(()=>validatePack(p))
 }
})

import {localLesson} from '../src/localLesson.js'
import {followupEdit} from '../src/lessonEdits.js'
import {timedStory,seriesCopies,secondsOf} from '../src/timedStory.js'
const pairs=['肺与大肠','心与小肠','肝与胆','脾与胃','肾与膀胱','心包与三焦']
test('六组正反长讲在三个语言版本下保留时长、两句与来源',()=>{
 for(const lang of langs)for(const pair of pairs)for(const subject of [pair,pair.split('与').reverse().join('与')]){
   const last='用30秒讲解'+subject+'的关系'
   for(const n of [20,30,90,100,101,120,180]){
     const q='用'+n+'秒讲解'+subject+'的关系'
     assert.equal(followupEdit('改成'+n+'秒',last).query,q)
     const {story,steps}=localLesson(q,{},lang)
     assert.equal(story.refs.length,2)
     assert.equal(secondsOf(steps),n)
     const plan=timedStory(steps,story.scenes)
     const all=plan.items||seriesCopies(plan,{...pack([]),source:story.source}).rows.flatMap(r=>r.item.data.scenes)
     assert.equal(secondsOf(all),n)
     assert.deepEqual([...new Set(all.map(s=>s.citation).filter(Boolean))],story.scenes.slice(0,2).map(s=>s.citation))
     assert.equal(all.filter(s=>s.start).length,1)
     if(subject.includes('心包'))assert.ok(all.every(s=>/^(chain|route):/.test(s.key)))
   }
 }
})

import {lessonEdition} from '../src/lessonEdition.js'
import {reviewCopy} from '../src/lessonReview.js'
test('三步对读突出配对记录，逐镜送审保留主出处，读本保留全部关系',async()=>{
 for(const id of [22,25,28,31,34,37])for(const lang of langs){
   const key='chain:G'+id,p=pack([{key,seconds:6}])
   const row=lessonEdition(p,lang).rows[0]
   assert.ok(row.ref.startsWith('G'+id+' · '))
   assert.equal((await reviewCopy(p,lang)).rows[0].source,row.ref)
   const html=storySheet(p,lang,true)
   for(const n of [id-2,id-1,id])assert.ok(html.includes('G'+n))
   p.data.scenes[0].citation='w0'
   assert.ok(lessonEdition(p,lang).rows[0].ref.includes(row.ref))
 }
})

import {cultureTalk,hourStory,seasonStory,textStory} from '../src/cultureTalk.js'
import {hours} from '../src/hours.js'
import {terms} from '../src/solarTerms.js'
import {hourSource} from '../src/timeWords.js'
import {shortInput,delivery} from '../src/lessonReceiver.js'
import {timeEvidence} from '../src/lessonSources.js'
test('396 套时辰对读的传统和现代栏独立，节气观察任务随编号还原',()=>{
 for(const lang of langs)for(const list of [hours,terms])for(const a of list)for(const b of list){
   if(a===b)continue
   const q=cultureTalk('用30秒讲解'+(a.label||a.name)+'与'+(b.label||b.name)+'的区别',lang)
   const p=pack((hourStory(q)||seasonStory(q)).scenes)
   const scenes=shortInput(delivery(p).hash,lang).sequence.scenes
   const html=storySheet(pack(scenes),lang,true)
   for(const [i,s] of scenes.entries()){
     const rows=timeEvidence(s,lang)
     assert.ok(html.includes(q.steps[i].quote))
     if(list===hours){
       assert.equal(rows[0].url,hourSource)
       assert.equal(rows[1].text,q.steps[i].science.text)
       for(const r of rows)assert.ok(html.includes(r.url)&&html.includes(r.text))
     }else assert.ok(rows[0].text&&html.includes(rows[0].text))
   }
 }
})

import {reviewStatement,compareReview} from '../src/lessonReview.js'
test('专项核对区分送审与审阅构建，排除未来日期和不适用镜头',async()=>{
 const p=pack(textStory(cultureTalk('用30秒讲解两个大指')).scenes)
 const scope={reviewer:'A',date:'2020-02-29',evidence:'demo',build:'0123456789',scope:'space'}
 const f=await reviewCopy(p,'zh-CN','abcde00001')
 f.rows.forEach(r=>r.status='checked')
 assert.throws(()=>reviewStatement(f,scope))
 p.data.scenes.push({key:'chain:G37',seconds:5})
 const mixed=await reviewCopy(p,'zh-CN','abcde00001')
 mixed.rows.forEach(r=>r.status='checked')
 for(const delta of [{date:'2099-01-01'},{date:'2021-02-29'},{build:'unverified'}])assert.throws(()=>reviewStatement(mixed,{...scope,...delta}))
 mixed.statement=reviewStatement(mixed,{...scope,scope:'relation'})
 assert.deepEqual(mixed.statement.targets,[3])
 assert.equal((await compareReview(p,mixed)).statement.origin,'abcde00001')
 mixed.origin='abcde00002'
 await assert.rejects(compareReview(p,mixed))
})

import {lessonSources,citationFor} from '../src/lessonSources.js'
import {catalogRequirement} from '../src/packCatalog.js'
test('35 条旧版原文固定，新增白话不覆盖旧课，版本要求随副本变化',()=>{
 for(const lang of langs){
   const rows=lessonSources(lang)
   assert.equal(rows.filter(r=>r.revision==='4.31 / 1').length,35)
   assert.ok(rows.every(r=>Object.isFrozen(r)&&r.lang===lang&&r.edition&&r.url))
   const p=pack([{key:'point:LU10:L',seconds:10,citation:'w0'}])
   const old=citationFor(p.data.scenes[0],lang)
   p.data.scenes[0].citation='w0b'
   assert.equal(catalogRequirement(p).version,'4.33')
   const data=delivery(p,{receiver:{major:4,minor:32}})
   assert.equal(data.full,false)
   const fresh=citationFor(shortInput(data.hash,lang).sequence.scenes[0],lang)
   assert.equal(old.quote,fresh.quote);assert.notEqual(old.plain,fresh.plain)
   assert.equal(fresh.previous,old.id)
   assert.ok(storySheet(p,lang,true).includes('4.33 / 2'))
 }
})

import {lessonContext,continueReading} from '../src/localLesson.js'
test('逐句追问、切侧、回读、改时长和反读保留语境',()=>{
 for(const [lang,q,other,right,back,first] of [
 ['zh-CN','用30秒讲解两个大指','换到另一句','看右边','回到原文','把这句放到开头'],
 ['zh-Hant','用30秒講解兩個大指','換到另一句','看右邊','回到原文','把這句放到開頭'],
 ['en','Explain the two meanings of 大指 in 30 seconds','Next line','Show right','Back to the text','Start here']]){
   let r=localLesson(q,{},lang)
   const next=text=>r=continueReading(text,lessonContext(r,q))
   assert.equal(next(other).at,1)
   assert.equal(next(right).story.scenes[0].key,'route:LU:R')
   assert.equal(next(back).at,1)
   assert.equal(next(first).steps[0].item.gloss,'lu-thumb')
   assert.equal(next('改成90秒').total,90)
   assert.equal(next('反过来讲').steps[0].item.gloss,'sp-toe')
 }
 assert.ok(localLesson('请问子时与午时有什么区别？',{},'zh-CN').reading)
 assert.equal(localLesson('Explain lung and large intestine in 30 seconds',{},'en').story.refs.length,2)
 assert.equal(followupEdit('反过来讲','用30秒讲解肺与大肠的关系').query,'用30秒讲解大肠与肺的关系')
})

import {sampleCourses} from '../src/cultureClass.js'
test('三节示范课可对读、自测、编排与同版重开',()=>{
 for(const lang of langs)for(const side of ['L','R']){
   const list=sampleCourses(lang,side)
   assert.deepEqual(list.map(c=>c.edge),['G31',undefined,'G37'])
   for(const {sequence:s,correct,answers,why} of list){
     const p=validatePack({...pack(s.scenes),source:s.source,title:s.title})
     assert.ok(why&&answers[correct]&&shortInput(delivery(p).hash))
     assert.equal(s.scenes.filter(v=>v.citation).length,2)
   }
   assert.ok(list[0].sequence.scenes[0].key.endsWith(side))
 }
})

import {timeClasses} from '../src/cultureClass.js'
test('时令两课各按对应目录建课，保留四个锚点',()=>{
 for(const lang of langs){
   const [h,t]=timeClasses(lang)
   for(const x of [h,t]){
     assert.equal(x.sequence.steps.length,2)
     validatePack(pack(x.sequence.scenes))
   }
   assert.deepEqual(h.sequence.scenes.map(s=>s.citation),['h10','h4'])
   assert.deepEqual(t.sequence.scenes.map(s=>s.key),['topic:term.0.0','topic:term.15.0'])
 }
})

import {isFork} from '../src/courseRoom.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {observationReport} from '../src/courseSpace.js'
test('跟随只在双支原图开放，肺九段保留意见不作签核',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false]){
   const l=bridgeLesson(side,'en',reverse)
   assert.equal(l.steps.filter(isFork).length,1)
   assert.ok(isFork(l.steps[reverse?5:0]))
 }
 const r=observationReport({id:'pulmonary',lang:'en'},{},new Map([['FJ2943','reserve'],['FJ2475','checked']]),'test')
 assert.equal(r.rows.length,9);assert.equal(r.approved,false)
 assert.equal(r.rows.filter(x=>x.state==='pending').length,7)
})

import {measurementSession} from '../src/deviceCheck.js'
test('设备切换清空数据和结果，未完成区间不计入实测',()=>{
 const m=measurementSession()
 assert.throws(()=>m.report('x','4'))
 m.change('Android')
 const r={frames:30,ms:30000,timings:{intervals:30,p50:1000,p95:1000,worst:1000}}
 m.samples.set('eco',r);m.samples.set('high',{...r,ms:20})
 m.results.share='pass'
 const a=m.report('x','4')
 assert.equal(a.profiles[0].grade,'eco');assert.equal(a.profiles[0].sample.ms,30000)
 assert.equal(a.draws[2],null)
 m.change('iPhone')
 const b=m.report('x','4')
 assert.notEqual(a.session,b.session);assert.ok(b.draws.every(x=>x===null))
 assert.equal(b.cases.share,'untested')
})

import {receiverPreview} from '../src/lessonReceiver.js'
test('按剥离后的字段推算七种接收环境，不发送私人标记',()=>{
 const d=pack([{key:'reading:t1d0',citation:'t1d0',seconds:5,start:true,note:'hello',uid:'abcdef1234567890abcdef12',pauseAt:0}])
 for(const v of ['4.28','4.29','4.30','4.31','4.34','unknown','offline']){
   const [code,shown,personal]=receiverPreview(d,publicCopy(d,{notes:false}),v)
   assert.equal(code.mode,['4.31','4.34'].includes(v)?'all':'reader')
   assert.equal(shown.minimum,'4.31');assert.equal(personal.minimum,'4.32')
   assert.ok(shown.omitted.includes('note')&&code.omitted.includes('author')&&personal.fields.includes('pauseAt'))
   assert.equal(personal.mode,v==='4.34'?'file':'reader')
 }
})

import {currentRow as atTime} from '../src/lessonEdition.js'
test('混合录像在整秒切镜，读句、右腕、关系、阶段、复述保持原序',()=>{
 const rows=[{key:'reading:t1d0',citation:'t1d0'},{key:'fork:LU.hands:R'},{key:'relation:G31'},{key:'frame:cage.9.inhale'},{key:'reading:t1d2',citation:'t1d2',note:'复述'}]
 const movie=lessonEdition(pack(rows.map(s=>({...s,seconds:4}))),'zh-CN')
 assert.equal(movie.seconds,20)
 for(let i=0;i<5;i++)assert.equal(atTime(movie,i/5).key,rows[i].key)
 assert.equal(atTime(movie,1).note,'复述')
})

import {restoreDifferences} from '../src/workArchive.js'
test('同名私人稿的暂停和内容差异可在写入前查看',()=>{
 const a=pack([{key:'route:LU',seconds:5,pauseAt:0}]),b=structuredClone(a)
 b.data.scenes[0].pauseAt=123;b.data.scenes[0].note='复述'
 const before={draft:a,rows:[],decks:[]},plan=planRestore(before,privateEdition(b))
 const [row]=restoreDifferences(before,plan)
 assert.deepEqual(row.diff,[['1.note',undefined,'复述'],['1.pauseAt',0,123]])
 assert.equal(before.draft.data.scenes[0].pauseAt,0)
})

import {coursePlace,withCourseView,reopenCourse,checkedCourses} from '../src/coursePlaces.js'
import {motionLesson} from '../src/motionLesson.js'
test('可选书签保留有界机位和单看状态，旧格式与分享数据不扩展',()=>{
 const view={eye:[0,3,0],target:[0,0,0],zoom:5}
 for(const [lesson,solo] of [[motionLesson('cardiac'),true],[bridgeLesson('L'),null]]){
   const place=coursePlace(lesson,0,true)
   const data=withCourseView(place,view,solo)
   assert.equal(place.v,1)
   assert.deepEqual(checkedCourses([data]),[data])
   assert.deepEqual(reopenCourse(data).camera,view)
   assert.throws(()=>withCourseView(place,{...view,private:'text'},solo))
   assert.throws(()=>withCourseView(place,{...view,zoom:1e6},solo))
   assert.throws(()=>withCourseView(place,view,'yes'))
 }
})

test('混合稿专项只要求适用镜头，其他待核和退修均保留',async()=>{
 const p=pack([{key:'reading:t1d0',citation:'t1d0',seconds:5},{key:'relation:G31',seconds:5}])
 const f=await reviewCopy(p,'zh-CN','d03f000000')
 const data={reviewer:'A',date:'2020-02-29',evidence:'demo',build:'0123456789',scope:'relation'}
 f.rows[1].status='checked'
 assert.equal(reviewStatement(f,data).conclusion,'checked')
 Object.assign(f.rows[0],{status:'issue',feedback:'文字建议'})
 f.statement=reviewStatement(f,data)
 assert.equal((await compareReview(p,f)).statement.conclusion,'checked')
 assert.equal(reviewStatement(f,{...data,scope:'text'}).conclusion,'revise')
})

import {missingReaderDetails} from '../src/lessonReceiver.js'
test('4.31 能开时辰编号仍需配读本，4.32.1 恢复资料',()=>{
 const s=hourStory(cultureTalk('用30秒讲解子时与午时')).scenes
 const d=pack(s)
 const [code]=receiverPreview(d,publicCopy(d),'4.31')
 assert.equal(code.mode,'all');assert.match(code.warning,/昼夜节律/)
 const [updated,visible,personal]=receiverPreview(d,publicCopy(d),'5.6')
 assert.equal(updated.mode,'all');assert.equal(updated.warning,'')
 assert.equal(visible.mode,'file');assert.equal(personal.mode,'file')
 assert.equal(missingReaderDetails(s,{major:4,minor:32,patch:1},'en'),'')
 assert.match(missingReaderDetails([{key:'topic:term.0.0'}],null,'en'),/solar term/)
})
