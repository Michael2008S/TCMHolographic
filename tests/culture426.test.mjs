import test from 'node:test'
import assert from 'node:assert/strict'
import {publicDestination,deckMode} from '../src/receiverPolicy.js'
import {publicAtlas} from '../src/shareLink.js'
import {wristMode,wristTarget} from '../src/wristLink.js'
import {verseDefault} from '../src/verseLink.js'
import record from '../data/public-receiver.json' with {type:'json'}

test('公开站与桌面记录解耦，离线和本机可发右腕反读、整组原文与多幅',()=>{
 for(const href of [publicAtlas,'file:///offline.html','http://localhost:4177/']){
   const d=publicDestination(href,record.version,record,Date.parse(record.observed))
   assert.equal(wristTarget({side:'R',reverse:true,step:3},wristMode(d)),publicAtlas+'#scene/1/wrist/1/R/back/G29')
   assert.equal(verseDefault(d),'group')
   assert.equal(deckMode(d),'group')
 }
})

import {seasonPlace,topicPassage} from '../src/seasonPlaces.js'
import {cultureReply} from '../src/cultureQuestions.js'
import {checkedTopic} from '../src/topicBook.js'
import {topicAt} from '../src/publicScene.js'
test('原文快照保留自选两季、节气来路和焦点，跨篇按本句给出处',()=>{
 const ask=(topic,k)=>cultureReply({kind:'anatomy',topic},k,'zh-CN')
 for(const section of ['opening','shape'])for(const kind of ['season','term']){
   const topic={kind,index:0,step:kind==='term'?0:2,pairSeason:2,focused:true,
     passage:seasonPlace(0,section,section==='shape'?0:1,2,kind==='term'?0:null,kind==='term'?undefined:0,section==='shape'?undefined:2)}
   const {topic:stored}=checkedTopic(topic,{selected:topicAt(topic).ids})
   assert.deepEqual(stored,topic)
   assert.match(ask(stored,'source').text,section==='shape'?/上古天真论/:/容平/)
   assert.match(ask(stored,'compare').text,section==='shape'?/形與神俱[\s\S]*缓形|形與神俱[\s\S]*緩形/:/發陳[\s\S]*容平/)
   assert.throws(()=>topicPassage({...topic,index:1}))
 }
})

import {bridgeLesson} from '../src/bridgeLesson.js'
import {courseLook} from '../src/coursePrompts.js'
import {coursePlace,reopenCourse} from '../src/coursePlaces.js'
import {wristHash,parseWrist,readHandoff,handoff} from '../src/wristLink.js'
test('腕后 72 种对照保存、反读、交接和旧版降级',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(const lang of ['zh-CN','zh-Hant','en']){
   const l=bridgeLesson(side,lang,reverse)
   for(const [i] of l.steps.entries()){
     const step=courseLook(l,i).to,p={side,reverse,step,companion:i}
     assert.equal(reopenCourse(coursePlace(l,step,true,i),lang).companion,i)
     assert.equal(parseWrist(wristHash(p)).companion,i)
     for(const mode of ['single','step','group'])assert.equal(readHandoff(handoff(p,mode,lang)).companion,i)
     assert.equal(parseWrist(new URL(wristTarget(p,'single')).hash).companion,undefined)
     for(const mode of ['single','step','group','first','second']){
       const c=wristContent(wristHash(p),lang,mode)
       assert.equal(c.url,wristTarget(p,mode))
       assert.equal(c.code,wristHash(p))
     }
     assert.throws(()=>wristHash({...p,companion:step}))
   }
 }
 assert.equal(parseWrist('#scene/1/wrist/2/L/read/G78/G31'),null)
})

import {digitTarget,digitStudy,digitIds} from '../src/verseDigits.js'
test('同字对照与讲义目标一致，顺读只向前',()=>{
 for(const i of [0,1,2]){
   assert.equal(digitIds[digitTarget(2,i,'compare')],digitStudy(i).peer)
   assert.equal(digitTarget(2,i,'next'),[1,2,undefined][i])
 }
 assert.equal(digitTarget(2,0,'compare'),2)
 assert.equal(digitTarget(2,2,'compare'),0)
})

import {selectedBookmarks,resumePreview,bookmarkUpdates,onlyBookmarks} from '../src/migration.js'
import {resumeShelf} from '../src/libraryResume.js'
test('取消文件首项不把 B 误当 A，重新选回可恢复，撤回副本保留原位置',()=>{
 const a=seasonPlace(0,'opening',0,0,null,undefined,2),b=seasonPlace(1,'opening',1)
 const incoming=onlyBookmarks({format:'guanluo-places/1',edition:'4.24',positions:[a,b],resumeShelf:'positions'})
 const store={getItem:k=>k===resumeShelf?'positions':k.endsWith('.positions')?JSON.stringify([a]):null}
 for(const items of [[b],[],[b,a],[a],[a,b]]){
   const next=selectedBookmarks(incoming,items),retain=items[0]===a
   assert.equal(next.resumeShelf,retain?'positions':undefined)
   const changes=new Map(bookmarkUpdates(store,next,'undo'))
   assert.equal(changes.get(resumeShelf),retain?'positions':null)
   assert.equal(onlyBookmarks(JSON.parse(changes.get('undo'))).resumeShelf,'positions')
   assert.equal(resumePreview(incoming,next).includes('首页续读'),retain)
 }
})

import {localLesson} from '../src/localLesson.js'
import {parsePassage,passageCode} from '../src/culturePosition.js'
test('四季 12 种有序短讲三语各保留两端原文、来路、时长与可重开编号',()=>{
 const seasons='春夏秋冬'
 for(const a of seasons)for(const b of seasons)if(a!==b)for(const lang of ['zh-CN','zh-Hant','en']){
   const plan=localLesson('用20秒讲解'+a+b+'对读',null,lang)
   assert.equal(plan.steps.length,2)
   assert.deepEqual(plan.steps.map(r=>r.item.anchor),[a,b].map(x=>'opening-'+seasons.indexOf(x)))
   assert.equal(plan.steps.reduce((n,r)=>n+r.seconds,0),20)
   for(const r of plan.steps)assert.deepEqual(parsePassage(passageCode(r.item)).place,r.item)
 }
 const p=seasonPlace(2,'opening',1,2,null,12,0)
 const plan=localLesson('用30秒讲解当前两句',{topic:{kind:'season',index:2,step:2,passage:p}},'zh-CN')
 assert.deepEqual(plan.steps[1].item,p)
 assert(!localLesson('用20秒讲解春春对读',null,'zh-CN').reading)
})

import {textChoices} from '../src/readingMode.js'
import {findEntries} from '../src/atlasIndex.js'
test('文字图谱和主检索可按关系、人生阶段和季节顺序直接进入',()=>{
 for(const q of ['婴儿期','青春期'])assert.equal(textChoices(q)[0].kind,'life')
 assert.equal(textChoices('人生阶段').filter(x=>x.kind==='life').length,6)
 assert.deepEqual(textChoices('肺与大肠')[0].via,['G31'])
 for(const [q,a,b] of [['春秋对读',0,2],['秋春對讀',2,0]]){
   const rows=textChoices(q)
   assert.deepEqual(rows,findEntries(q).matches)
   assert.deepEqual(rows.map(r=>r.ordered),[0,1].map(at=>({season:a,peer:b,at})))
 }
})

import {inquiry,pairInquiry} from '../src/cultureLinks.js'
test('六组表里双向分步核对两段原文、两条所属和一条表里，不接受缺证据的路径',()=>{
 for(const key of ['心','小肠','脾','胃','肾','膀胱','肝','胆','肺','大肠','心包','三焦'])for(const lang of ['zh-CN','zh-Hant','en']){
   const lesson=inquiry(key,lang),steps=pairInquiry(lesson,lang)
   assert.equal(steps.length,4)
   for(const e of lesson.paths[0].edges)assert.ok(steps[2].includes(e.id))
   assert.ok(lesson.lines.every(l=>l.source.startsWith('https:')&&l.line&&l.plain))
   lesson.paths[0].edges=[]
   assert.equal(pairInquiry(lesson,lang),undefined)
 }
})

import {sceneConversation,sceneIntent} from '../src/sceneContext.js'
test('四个对象三种机位整步执行和返回，解释部件与剖面',()=>{
 for(const obj of ['心脏','肺','肝脏','左肺上叶'])for(const face of ['正面','侧面','背面']){
   const before={kind:'anatomy',anatomy:{selected:['heart'],slice:{axis:'z',depth:35}}}
   let state=before,calls=0
   const c=sceneConversation({capture:()=>state,act:a=>{
     calls++
     state={kind:'anatomy',anatomy:{selected:a.ids||['lungs'],closeSide:'L',plate:a.study?{study:a.study,focus:a.focus}:null}}
   },restore:s=>!!(state=s)})
   const q='看看'+obj+'，再从'+face+'看'
   const answer=c.run(sceneIntent(q))
   assert.equal(calls,1)
   if(obj==='左肺上叶')assert.equal(answer.action.focus,25)
   const text=c.run(sceneIntent('刚才为什么变了')).text
   assert.ok(text.includes(face)&&text.includes('35%'),text)
   c.run(sceneIntent('回到刚才'));assert.deepEqual(state,before)
   assert.equal(sceneIntent(q+'再删除收藏'),null)
 }
})

import {wristStory} from '../src/wristStory.js'
import {storySteps,validatePack} from '../src/extensionPacks.js'
test('原文编排双侧四镜可作为作品保存和回放',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const side of ['左','右']){
   const {title,source,refs,scenes}=wristStory('用30秒讲解'+side+'腕后两线',lang)
   const work={format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title,source,author:'local',license:'CC-BY-4.0',data:{scenes}}
   validatePack(work)
   assert.equal(scenes.reduce((n,s)=>n+s.seconds,0),30)
   assert.ok(storySteps(work).every(s=>s.side===(side==='左'?'L':'R')))
   for(const ref of refs)assert.ok(ref.url.startsWith('https:')&&scenes.some(s=>s.note.includes(ref.quote)))
 }
 assert.equal(wristStory('讲解腕后两线再删掉原稿','zh-CN'),undefined)
})

import {breathPair} from '../src/creatorClip.js'
test('呼吸定格从当前端点新建，保留同部件与单看选择，胸椎不补动作',()=>{
 for(const part of ['cage/L/9','cage/L/23','cage/L/31','pulmonary/L/19','pulmonary/L/25'])for(const solo of [0,1])for(const phase of ['inhale','exhale']){
   const p=breathPair('#scene/1/study/'+part+'/'+solo+'~hold.'+phase)
   const root=part.replace('/L/','.')
   assert.deepEqual(p.map(s=>s.id),[phase,phase==='inhale'?'exhale':'inhale'].map(q=>root+'.'+q+(solo?'.solo':'')))
 }
 assert(!breathPair('#scene/1/study/cage/L/32/1~hold.inhale'))
})

import {observationRows} from '../src/courseSpace.js'
import {motionLesson} from '../src/motionLesson.js'
import rays from '../data/space-rays.json' with {type:'json'}
test('八个腕部视角逐一核对模型号和观察限制，九个分段保留两种来源编号',()=>{
 for(const side of ['L','R']){
   const l=bridgeLesson(side,'zh-CN'),rows=observationRows(l,l.steps.find(s=>s.quote))
   assert.equal(rows.length,4)
   for(const v of rays.rows.filter(r=>r.kind==='wrist'&&r.side===side)){
     const row=rows.find(r=>r.label===v.label)
     for(const id of v.ids)assert.ok(row.detail.includes('ZA-'+id))
     assert.equal(row.detail.includes('有共同命中'),!!v.uv)
   }
 }
 const rows=observationRows(motionLesson('pulmonary','en'))
 assert.equal(new Set(rows.map(r=>r.id)).size,9)
 assert.ok(rows.every(r=>/FMA[0-9]+.*FMA7370/.test(r.detail)))
})

import {wristContent} from '../src/wristMedia.js'
test('腕后媒体按公开编号取两句、出处、三维站位和对照，不接受私有字段',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++){
   const hash=wristHash({side,reverse,step})
   const c=wristContent(hash,'zh-CN')
   assert.equal(c.lines.length,2)
   assert.equal(c.url,publicAtlas+hash)
   assert.ok(c.source&&c.lines.every(r=>r.source&&r.quote&&r.plain))
   assert.throws(()=>wristContent(hash+'?PRIVATE','zh-CN'))
 }
})

import {restoreBreakdown,undoBookmarks} from '../src/migration.js'
import {pairIds} from '../src/verseCatalog.js'
import {positionsKey} from '../src/libraryPositions.js'
test('跨分类撤回只在原首项不变时恢复续读，忽略对象字段顺序，未提供的类别保留',()=>{
 const a=seasonPlace(0,'opening',0),b=seasonPlace(1,'opening',1)
 const values=new Map([[resumeShelf,'positions'],[positionsKey,JSON.stringify([a])]])
 const store={getItem:key=>values.get(key)??null}
 const incoming=onlyBookmarks({format:'guanluo-places/1',edition:'4.26',verses:[{pair:pairIds[0],plain:true,sources:2}],resumeShelf:'verses'})
 for(const [key,value] of bookmarkUpdates(store,incoming,'undo'))values.set(key,value)
 const raw=JSON.parse(values.get('undo'))
 assert.throws(()=>onlyBookmarks(raw))
 assert.equal(values.get(resumeShelf),'verses')
 values.set(positionsKey,JSON.stringify([a,b]))
 const back=undoBookmarks(store,raw)
 assert.equal(back.resumeShelf,'positions')
 assert.deepEqual(back.positions,[a,b])
 assert.equal(new Map(bookmarkUpdates(store,back,'redo')).get(resumeShelf),'positions')
 values.set(positionsKey,JSON.stringify([b]))
 assert.equal(undoBookmarks(store,raw).positions,undefined)
 const works={rows:[{a:1,b:2}],draft:{x:1},decks:[]}
 assert.match(restoreBreakdown('works',works,{...works,rows:[{b:2,a:1},{a:1}]}),/命名副本 1\/1\/0/)
 assert.match(restoreBreakdown('places',{verses:[a],positions:[b]},incoming),/多处收藏 1\/0\/0/)
})
