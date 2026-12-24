import test from 'node:test'
import assert from 'node:assert/strict'
import {delivery,shortInput} from '../src/lessonReceiver.js'
import {publicDestination} from '../src/receiverPolicy.js'
import {publicAtlas} from '../src/shareLink.js'
import {wristStory} from '../src/wristStory.js'
import receipt from '../data/public-receiver.json' with {type:'json'}
const q='用30秒讲解右手腕的两条线'
const pack=()=>{const {title,source,scenes}=wristStory(q,'zh-CN')
 scenes[2].start=true
 return {format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title,source,author:'local',license:'CC-BY-4.0',data:{scenes}}}
test('同址、异址、过期及未知接收端分别保留整课或同版编号',()=>{
 const date=Date.parse(receipt.observed)
 for(const href of [publicAtlas,'file:///tmp/index.html','https://other.example.org']){
   const data=delivery(pack(),publicDestination(href,'4.28.0-preview.1',receipt,date))
   assert.ok(data.full&&shortInput(data.url).sequence.scenes[2].start)
 }
 for(const record of [receipt,null])assert.equal(delivery(pack(),publicDestination('','',record,date+32*86400000)).url,null)
})

import {localLesson} from '../src/localLesson.js'
import {findEntries} from '../src/atlasIndex.js'
import {shotKey} from '../src/shotOptions.js'
test('讲解与创作共用四镜、两处出处、时长与侧别选择',()=>{
 for(const text of [q,'用30秒讲解右腕后两线','Explain the two lines behind the right wrist in 30 seconds']){
   const entry=findEntries(text).matches[0]
   assert.equal(entry.kind,'shortDraft')
   const a=localLesson(entry.key,{},'zh-CN')
   assert.deepEqual(a.steps.map(shotKey),pack().data.scenes.map(s=>s.key))
   assert.equal(a.story.refs.length,2)
   assert.equal(a.steps.reduce((n,r)=>n+r.seconds,0),30)
 }
 assert.equal(localLesson('用30秒讲解腕后两线',{},'zh-CN').clarification.choices.length,2)
 for(const text of ['不要'+q,q+'再删除','用30秒讲解左右腕后两线'])assert.ok(!localLesson(text,{},'zh-CN').story)
})
import {bridgeSequence} from '../src/lessonOrigin.js'
import {cultureTalk,seasonStory} from '../src/cultureTalk.js'
import {validatePack} from '../src/extensionPacks.js'
test('课堂六站、两侧、正反读及两季原位',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++){
   const {scenes}=bridgeSequence({id:'wrist-bridge',side,reverse,step,companion:5-step},'en')
   assert.ok(scenes[step].start&&scenes[5-step].peer)
   assert.equal(scenes[reverse?2:3].key,'relation:G31')
   validatePack({...pack(),data:{scenes}})
 }
 const {scenes}=seasonStory(cultureTalk('用30秒讲解春秋对读'),1)
 assert.equal(scenes[0].origin.at,1)
 scenes[0].origin.at=0
 assert.throws(()=>validatePack({...pack(),data:{scenes}}))
})
import {citationFor} from '../src/lessonSources.js'
test('引用换段重新判断对应依据',()=>{
 const s={key:'organ:heart',citation:'s3'}
 assert.match(citationFor(s).relation,/作者联想/)
 s.key='topic:season.3.1'
 assert.match(citationFor(s).relation,/同季段首/)
 s.citation='s1'
 assert.match(citationFor(s,'en').relation,/association/)
 delete s.citation
 assert.equal(citationFor(s),undefined)
})
import {editionRange} from '../src/lessonEdition.js'
test('第三镜起读，全篇、节选、单镜互不污染',()=>{
 const p=pack()
 p.data.scenes[0].peer=true
 for(const [mode,count] of [['single',1],['from',2],['all',4]]){
   const items=validatePack(editionRange(p,mode)).data.scenes
   assert.equal(items.length,count)
   if(count<4)assert.ok(items[0].start&&!items.some(s=>s.peer))
 }
 assert.ok(p.data.scenes[0].peer)
})
import {inquiry} from '../src/cultureLinks.js'
import {pairSequence} from '../src/lessonOrigin.js'
test('三组关系五镜，经典与关系资料分列，旧站不接收新引文',()=>{
 for(const k of ['心','肺','脾']){
   const entry=inquiry(k,'en'),{scenes}=pairSequence({entry,stage:3},'en')
   assert.ok(scenes[4].start)
   for(let i=0;i<2;i++)assert.equal(citationFor(scenes[i]).quote,entry.lines[i].line)
   const p=validatePack({...pack(),data:{scenes}})
   for(const minor of [28,29])assert.equal(delivery(p,{receiver:{major:4,minor}}).full,minor===29)
 }
 assert.equal(pairSequence({entry:inquiry('心包','en')},'en').scenes[4].key,'chain:G37')
})
import {pairAnswer} from '../src/cultureLinks.js'
test('三语口语追问绑定到当前经句，换组后澄清',()=>{
 for(const [lang,words] of [['zh-CN',['回到刚才那两句','这句话是什么意思','表里关系出自哪里','它在哪儿']],['zh-Hant',['回到剛才那兩句','這句話是什麼意思','表裏關係出自哪裡','它在哪兒']],['en',['Show both lines again','What does this passage mean','What is the source of this pairing','Where is it on the model']]]){
   for(const [stage,q] of words.entries()){
     const entry=inquiry('肺',lang)
     assert.equal(pairAnswer(entry,lang,q+'?', 'LU').stage,stage)
     if(stage%2){
       assert.ok(pairAnswer(inquiry('脾',lang),lang,q,'LU').choose)
       assert.match(pairAnswer(entry,lang,q,'LI').text,new RegExp(entry.lines[1].line))
     }
   }
 }
})
test('立春到春秋，区分时辰和节气，秋段起读仍可回立春',()=>{
 for(const lang of ['zh-CN','zh-Hant','en']){
   const plan=cultureTalk('用30秒讲解从立春到春秋段首',lang)
   assert.match(plan.steps[0].note,/時辰|时辰|double hours/)
   const {scenes,title,source}=seasonStory(plan,1)
   validatePack({...pack(),title,source,data:{scenes}})
   assert.equal(scenes[0].citation,'s2')
   assert.equal(scenes[0].origin.via,0)
   assert.equal(scenes[1].origin.peer,2)
 }
})
import {reviewCopy,compareReview} from '../src/lessonReview.js'
test('原稿绑定逐条退修，改稿后不沿用结果，拒绝改写引文',async()=>{
 const p=pack(),file=await reviewCopy(p,'zh-CN')
 file.rows[1].status='issue'
 await assert.rejects(compareReview(p,file))
 file.rows[1].feedback='请补明参照'
 assert.ok((await compareReview(p,file)).same)
 p.data.scenes[1].note='编者参照'
 const result=await compareReview(p,file)
 assert.ok(!result.same&&result.rows[1].revised&&!result.rows[0].revised)
 file.rows[1].quote='不同原句'
 await assert.rejects(compareReview(p,file))
})
import {phaseAt} from '../src/lessonMovie.js'
test('分镜首尾帧独立分配时长',()=>{
 assert.deepEqual([0,6,9,12,15].map(t=>phaseAt({start:6,end:12},t)),[0,0,.5,1,1])
})
import {textCode} from '../src/readingMode.js'
test('无三维整课接收保留起点和引文，去除作者与私人字段',()=>{
 const p=pack()
 p.data.scenes[0].peer=true
 const {url,hash}=delivery(p,{receiver:{major:4,minor:28}})
 for(const q of [url,hash]){
   const result=textCode(q)
   assert.ok(result.sequence.scenes[2].start)
   assert.ok(citationFor(result.sequence.scenes[1]).quote)
   assert.ok(result.sequence.scenes.every(s=>!s.peer&&!s.note))
 }
 assert.equal(textCode(hash+'%'),undefined)
})
import {markPause,readerPosition,publicCopy} from '../src/lessonResume.js'
import {planRestore,exportWorks,draftKey} from '../src/workArchive.js'
test('私人暂停与起点、对照独立，跨设备恢复后可清除，公开扩展包不带入',()=>{
 const p=pack(),items=p.data.scenes
 items[0].peer=true;markPause(items,1,.627)
 const {text}=exportWorks({getItem:k=>k===draftKey?JSON.stringify(p):null},true)
 const after=planRestore({draft:null,rows:[],decks:[]},JSON.parse(text)).next.draft
 assert.deepEqual(readerPosition(after.data.scenes),{index:1,t:.627})
 const clean=publicCopy(after).data.scenes
 assert.ok(!readerPosition(clean)&&!clean[0].peer&&clean[2].start)
 markPause(items,null)
 assert.ok(!readerPosition(items)&&items[0].peer&&items[2].start)
 items[1].pauseAt=-1
 assert.throws(()=>validatePack(p))
})
import {framePair} from '../src/courseFrames.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {motionLesson,motionKeys} from '../src/motionLesson.js'
test('同机位跨阶段与腕侧反向图，区分射线资料和画面',()=>{
 for(const id of motionKeys){
   const lesson=motionLesson(id)
   const {frames}=framePair(lesson,lesson.steps.length-1)
   assert.equal(frames[0].angle,frames[1].angle)
   assert.notEqual(frames[0].position,frames[1].position)
 }
 const {frames,details}=framePair(bridgeLesson('R'),0)
 assert.equal(frames[1].angle,Math.PI)
 assert.match(details.join(' '),/ZA-874085510/)
})
