import test from 'node:test'
import assert from 'node:assert/strict'
import {textChoices,textStructure} from '../src/readingMode.js'
const langs=['zh-CN','zh-Hant','en']
test('文字模式先找到器官与局部，保留侧别和模型参照',()=>{
 for(const [q,label] of Object.entries({'心脏':'心脏','看看心脏':'心脏','膈肌':'膈肌','左手腕':'手部','二尖瓣':'二尖瓣','肺部':'肺轮廓','肾脏':'双肾','肝脏':'肝脏','左肺上叶':'左肺上叶'})){
   const row=textChoices(q)[0]
   assert.equal(textStructure(row,'zh-CN').title,label)
   for(const lang of langs)assert(textStructure(row,lang).title)
 }
 assert.deepEqual(textChoices('正中神经').slice(0,2).map(e=>e.side),['L','R'])
 assert(textStructure(textChoices('正中神经')[0]).ids.includes('ZA-498796664'))
})

import {courseLook} from '../src/coursePrompts.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {wristMove} from '../src/wristQuestion.js'
test('左右正反读的三语问答、按钮与有序搭档相同',()=>{
 for(const side of ['L','R'])for(const reverse of [true,false])for(const lang of langs){
   const l=bridgeLesson(side,lang,reverse)
   const q=['对照另一幅','對照另一幅','compare'][langs.indexOf(lang)]
   for(const i of l.steps.keys()){
     const at=courseLook(l,i).to
     assert.deepEqual(wristMove(q,l,i),{at,peer:i})
     assert.equal(wristMove(q,l,at,i).at,i)
     assert.equal(wristMove('下一幅',l,i)?.at,i===5?undefined:i+1)
   }
 }
})

import {findEntries} from '../src/atlasIndex.js'
import {pairIds} from '../src/verseCatalog.js'
import {positionLabel} from '../src/libraryPositions.js'
test('明确手足时定位，比较同字时给出两处段落',()=>{
 for(const search of [textChoices,q=>findEntries(q).matches]){
   const places=q=>search(q).filter(e=>e.kind==='verse'&&e.key===2&&e.gloss!=null).map(e=>e.gloss)
   for(const q of ['手大指','手的大指','手小指','足大指','足的大指'])assert.deepEqual(places(q),[q.includes('足')?0:q.includes('小')?1:2])
   for(const q of ['为什么两句都写大指','大指是手指还是脚趾','大指是拇指还是大脚趾','thumb or big toe'])assert.deepEqual(places(q),[0,2])
 }
 const label=positionLabel({pair:pairIds[6],gloss:'lu-text',sources:0,plain:false},'zh-CN')
 assert.match(label,/中焦 · 段名/)
})

import {mergeCandidates,positionChanges} from '../src/libraryPositions.js'
test('收藏冲突与导入方向无关，完整相同的两组与同源多条不报冲突',()=>{
 const a={pair:pairIds[2],gloss:'lu-thumb',plain:false,sources:0},b={...a,plain:true}
 for(const [x,y] of [[[a,b],[a]],[[a],[a,b]],[[a],[b]]])assert.deepEqual(mergeCandidates(x,y).map(r=>r.conflict),[true,true])
 for(const local of [[],[a,b]])assert(mergeCandidates(local,[b,a]).every(r=>!r.conflict))
 assert.deepEqual(positionChanges([a],[b]),{kept:0,added:1,removed:1})
 assert.deepEqual(positionChanges([a,b],[a]),{kept:1,added:0,removed:1})
})

import {digitSheet} from '../src/verseSheet.js'
import {digitRows,digitStudy} from '../src/verseDigits.js'
import {parsePassage} from '../src/culturePosition.js'
test('三站合订、当前两句和单句分别保留每一站的出处、先后及精确入口',()=>{
 for(const lang of langs)for(const [i,row] of digitRows(lang).entries())for(const [scope,n] of [['all',3],['pair',2],['single',1]]){
   const html=digitSheet(i,scope,lang)
   const codes=[...html.matchAll(/<code>(.*?)<\/code>/g)].map(m=>parsePassage(m[1]).place.gloss)
   assert.equal(new Set(codes).size,n)
   assert.equal(codes[0],row.id)
   if(n===2)assert.equal(codes[1],digitStudy(i,lang).peer)
   for(const item of digitRows(lang))assert.equal(html.includes(item.reading.line),codes.includes(item.id))
   assert.doesNotMatch(html,/<script|<iframe/)
 }
})

import {textPosition,textCode} from '../src/readingMode.js'
import {motionLesson} from '../src/motionLesson.js'
import {coursePlace} from '../src/coursePlaces.js'
import {seasonPlace} from '../src/seasonPlaces.js'
import {passageCode} from '../src/culturePosition.js'
import {stopCode} from '../src/courseStop.js'
import {wristHash} from '../src/wristLink.js'
test('文字入口解析公开编号并保留收藏的阶段、搭档和来处',()=>{
 for(const item of [seasonPlace(0,'shape',1,1,null,5),{pair:pairIds[2],gloss:'lu-thumb',plain:false,sources:0}]){
   assert.deepEqual(textChoices(passageCode(item))[0].item,item)
   assert.equal(textCode(passageCode(item)+'/secret'),undefined)
 }
 assert.equal(textCode(wristHash({side:'R',reverse:true,step:3})).item.reverse,true)
 assert.equal(textCode(stopCode('cardiac',2,3)).companion,3)
 const item=coursePlace(motionLesson('cage'),.5,true)
 assert.deepEqual(textPosition(item).item,item)
 assert.match(textPosition(item).title,/50%/)
})

import {localLesson} from '../src/localLesson.js'
test('原典短讲按目标秒数分段，段段含出处和可重开的公开位置',()=>{
 for(const lang of langs)for(const topic of ['两个大指','手还是足','被髮緩形','春冬对读','夏秋对读']){
   const plan=localLesson('用20秒讲解'+topic,undefined,lang)
   assert.equal(plan.reading,true,topic)
   assert.equal(plan.steps.reduce((s,r)=>s+r.seconds,0),20)
   for(const row of plan.steps){
     assert.match(row.url,/^https:/)
     assert.deepEqual(textCode(passageCode(row.item)).item,row.item)
   }
 }
 assert(!localLesson('讲解两个大指再删除收藏').reading)
})

import {inquiry,lungInquiry} from '../src/cultureLinks.js'
test('肺与大肠双向核对属、表里和原文',()=>{
 for(const lang of langs)for(const id of ['LU','LI','肺','大肠','LU10']){
   const item=inquiry(id,lang),list=lungInquiry(item,lang)
   assert.equal(list.length,4);assert.match(list[2],/G29.*G30.*G31/)
   item.paths[0].edges=[];assert.equal(lungInquiry(item,lang),undefined)
 }
 assert.equal(lungInquiry(inquiry('SP','en'),'en'),undefined)
})

import {sceneIntent,sceneConversation} from '../src/sceneContext.js'
test('复合操作整步解释、撤销，不部分执行',()=>{
 let state={kind:'home'}
 const c=sceneConversation({capture:()=>state,act:a=>state={kind:'anatomy',anatomy:{selected:a.ids}},restore:s=>!!(state=s)})
 assert.equal(c.run(sceneIntent('看看心脏，再从背面看')).action.portrait,'rear')
 assert.match(c.run(sceneIntent('刚才为什么变了')).text,/总览.*心脏.*背面/)
 assert.equal(sceneIntent('看看心脏，再从背面看再删除'),null)
 c.run(sceneIntent('回到刚才'));assert.equal(state.kind,'home')
 const l=bridgeLesson('R','en')
 assert.deepEqual(wristMove('Switch to left then show quotes',l,3),{side:'L',at:0})
 assert.deepEqual(wristMove('换到左侧再看背面',l,3),{side:'L',view:'rear'})
})

import {seasonPlace as makeSeason,passageRows} from '../src/seasonPlaces.js'
import {passageCode as encodeSeason,parsePassage as decodeSeason} from '../src/culturePosition.js'
test('任意两季双向三站保留起读季、伙伴、节气和词位',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j)for(const at of [0,1])for(const step of [0,1,2]){
   const p=makeSeason(i,'opening',at,step,null,i*6,j)
   const code=encodeSeason(p)
   assert.deepEqual(decodeSeason(code).place,p)
   assert.equal(passageRows(p,'en')[1].index,j)
   assert.equal(decodeSeason(code+'/p0/p1'),null)
 }
 assert.throws(()=>makeSeason(1,'opening',0,0,null,undefined,1))
})

import {lifeWords,stages} from '../src/lifeStages.js'
test('人生阶段三语问题、对照、答案及来源一一对应',()=>{
 for(const [i,s] of stages.entries())for(const lang of langs){
   const v=lifeWords(i,lang)
   assert.equal(v.source[1],s.source[1]);assert.equal(v.answer,s.answer)
   assert.deepEqual(v.other.ids,s.other.ids)
   if(lang==='en')assert.doesNotMatch([v.stage,v.topic,v.question,v.text,v.prompt,v.reason,v.title,v.other.title,...v.choices,v.source[0]].join(''),/[一-龥]|undefined/)
 }
})

import {cultureBook} from '../src/cultureBook.js'
import {publicAtlas} from '../src/shareLink.js'
test('当页、整本与旧版各有独立链接和二维码，系统交接只含公开坐标',()=>{
 const urls=[],w={side:'L',step:4,reverse:true}
 const html=cultureBook(wristHash(w),'zh-CN',url=>{urls.push(url);return 'data:image/png;base64,AA=='})
 assert.equal(urls.length,8)
 for(let j=0;j<6;j++)assert.equal(urls[j],publicAtlas+wristHash({...w,step:(4+j)%6}))
 assert.equal(urls[6],urls[0])
 assert.equal(html.match(/data-send="/g).length,14)
 assert.throws(()=>cultureBook(wristHash(w),'en',()=>'" onload="'))
})

test('膈肌和左肺上叶八组有向读本保留次序、示意与两端来源',()=>{
 for(const lang of langs){
   let total=0
   for(const id of ['cage','pulmonary'])for(const i of [0,1,2])for(const j of [0,1,2]){
     const code=stopCode(id,i,j)
     if(!code)continue
     const l=motionLesson(id,lang),html=cultureBook(code,lang,()=> 'data:image/png;base64,AA==')
     assert(html.includes(stopCode(id,j,i)))
     assert(html.indexOf(l.steps[i].text)<html.indexOf(l.steps[j].text))
     assert.equal(new Set(html.match(/<svg.*?<\/svg>/g)).size,2)
     for(const k of [i,j])for(const src of l.steps[k].sources)assert(html.includes(src.url.replaceAll('&','&amp;')))
     total++
   }
   assert.equal(total,8)
 }
})

import {wristViews} from '../src/fieldWrist.js'
import {loadField,viewList} from '../tools/space-camera.mjs'
test('腕后八视角方向和共同命中状态与原始网格独立投影一致',()=>{
 const views=viewList(loadField()).filter(v=>v.kind==='wrist')
 assert.equal(views.length,8)
 for(const side of ['L','R'])for(const [i,r] of wristViews(side,'zh-CN').entries()){
   const actual=views.filter(v=>v.side===side)[i]
   assert.equal(r.shared,!!actual.sample)
   assert.equal(r.label,actual.label)
   assert(r.direction.every((d,j)=>Math.abs(actual.direction[j]-d)<1e-10))
 }
})

import {phaseExplanation,lessonPose} from '../src/motionLesson.js'
test('三语五帧讲解与演示时钟相同，段末仍可回看起点',()=>{
 for(const lang of langs)for(const id of ['cardiac','cage','pulmonary']){
   const lesson=motionLesson(id,lang)
   for(let j=0;j<lesson.steps.length-1;j++){
     const rows=[0,.25,.5,.75,1].map(t=>{
       const s=phaseExplanation(lesson,j,j+t)
       assert(s.startsWith(lessonPose(lesson,j+t).label))
       return s
     })
     assert.equal(new Set(rows).size,5)
   }
 }
})

import {resumeShelf} from '../src/libraryResume.js'
import {keepCourse} from '../src/coursePlaces.js'
import {pinPosition} from '../src/libraryPositions.js'
import {bookmarkData,onlyBookmarks,bookmarkUpdates,onlyRecords} from '../src/migration.js'
test('最后手动保存类别随移机恢复，空表、回退、清除和损坏输入可区分',async()=>{
 const data=new Map(),store={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 const place=coursePlace(motionLesson('cage'),1,true,0)
 await keepCourse(store,place,null)
 assert.equal(store.getItem(resumeShelf),'coursePlaces')
 const snapshot=bookmarkData(store)
 assert(!('resumeShelf' in onlyRecords({...snapshot,format:'guanluo/1'})))
 await pinPosition(store,makeSeason(0,'opening',1,2,null,5,2))
 const write=v=>{for(const [k,val] of bookmarkUpdates(store,onlyBookmarks(v),'undo'))val?store.setItem(k,val):store.removeItem(k)}
 write(snapshot)
 assert.equal(store.getItem(resumeShelf),'coursePlaces')
 assert.deepEqual(bookmarkData(store).coursePlaces[0],place)
 write(JSON.parse(store.getItem('undo')))
 assert.equal(store.getItem(resumeShelf),'positions')
 assert.equal(bookmarkData(store).positions[0].peer,2)
 write({...snapshot,positions:[],coursePlaces:[]})
 assert.equal(store.getItem(resumeShelf),null)
 assert.throws(()=>onlyBookmarks({...snapshot,resumeShelf:'__proto__'}))
})
