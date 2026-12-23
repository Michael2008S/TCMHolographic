import test from 'node:test'
import assert from 'node:assert/strict'
import {wristTransition} from '../src/courseRoom.js'
import {wristPartners} from '../src/coursePrompts.js'
import {wristHash,parseWrist} from '../src/wristLink.js'
const pairs=[]
for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++)
 for(let companion=0;companion<6;companion++)if(wristPartners(reverse,step,companion))pairs.push({side,reverse,step,companion})
test('32 组腕后换侧转向后仍保留两端和依据，换站或返回不污染历史',()=>{
 assert.equal(pairs.length,32)
 for(const p of pairs){
   const now={step:p.step,peer:p.companion,refs:true}
   for(const view of [undefined,'rear','front','side']){
     const side=p.side==='L'?'R':'L'
     const next=wristTransition(now,{side,view},p.reverse)
     assert.deepEqual(next,{at:p.step,peer:p.companion,refs:true})
     assert.equal(parseWrist(wristHash({...p,side,companion:next.peer})).companion,p.companion)
   }
   assert.equal(wristTransition(now,{at:p.companion},p.reverse).peer,undefined)
   assert.equal(wristTransition(now,{at:p.step},p.reverse,true).peer,undefined)
 }
})

import {cultureBook} from '../src/cultureBook.js'
import {wristTarget} from '../src/wristLink.js'
test('96 份双幅读本按页和整本都标明版本，兼容按钮和二维码只去同侧本幅',()=>{
 for(const place of pairs)for(const lang of ['zh-CN','zh-Hant','en']){
   const urls=[],hash=wristHash(place),single=wristTarget(place,'single')
   const html=cultureBook(hash,lang,url=>{urls.push(url);return 'data:image/png;base64,AA=='})
   assert.ok(html.split('<footer>')[1].includes(hash+'">4.24.1+'))
   assert.ok(html.includes('data-send="'+single+'"'))
   assert.ok(urls.filter(u=>u===single).length>=2)
   assert.ok(html.includes('4.15+'))
 }
})

import {parseBackup,replaceBackup,undoBackup} from '../src/library.js'
import {read} from '../src/learning.js'
import {bookmarkData} from '../src/migration.js'
import {resumeShelf} from '../src/libraryResume.js'
import {positionsKey} from '../src/libraryPositions.js'
import {pairIds} from '../src/verseCatalog.js'
import {seasonPlace} from '../src/seasonPlaces.js'
test('部分通用备份撤回与重做只恢复有效首项，不信任文件中的优先权保护字段',()=>{
 const base={format:'guanluo/1',edition:'4.26',stars:[],current:null,progress:read(null),map:[]}
 const incoming=parseBackup({...base,verses:[{pair:pairIds[0],plain:true,mode:'source',sources:2}],resumeShelf:'verses'})
 assert.equal(incoming.verses[0].plain,false)
 const a=seasonPlace(0,'opening',1),b=seasonPlace(2,'opening',0)
 for(const list of [[a,b],[b],[]]){
   const db=new Map([[positionsKey,JSON.stringify([a])],[resumeShelf,'positions']])
   const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
   const snapshot=()=>parseBackup({...bookmarkData(store),...base})
   const undo=()=>JSON.parse(db.get('guanluo.library.v1.undo'))
   replaceBackup(store,snapshot(),incoming)
   assert.equal(parseBackup(undo()).resumeShelf,undefined)
   db.set(positionsKey,JSON.stringify(list))
   replaceBackup(store,snapshot(),undoBackup(store,undo()))
   assert.equal(store.getItem(resumeShelf),list[0]===a?'positions':null)
   assert.deepEqual(bookmarkData(store).positions,list)
   replaceBackup(store,snapshot(),undoBackup(store,undo()))
   assert.equal(store.getItem(resumeShelf),'verses')
 }
})

import {wristStory} from '../src/wristStory.js'
import {localLesson} from '../src/localLesson.js'
test('无腕侧先询问，显式侧优先，反读按来源方向倒排，保留秋春聚焦句',()=>{
 const q='用30秒讲解腕后两线'
 assert.ok(wristStory(q,'zh-CN').chooseSide)
 const right=wristStory(q,'zh-CN',{side:'R',reverse:true})
 assert.equal(right.scenes[0].key,'fork:LU.hands:R')
 assert.equal(wristStory('用30秒讲解左腕后两线','zh-CN',right).side,'L')
 const passage=seasonPlace(2,'opening',1,2,null,12,0)
 const r=localLesson('用30秒讲解当前两句',{topic:{kind:'season',index:2,step:2,passage}},'zh-CN')
 assert.deepEqual(r.steps[1].item,passage)
})

import {seasonReading} from '../src/seasonCulture.js'
import {passageCode,parsePassage} from '../src/culturePosition.js'
test('936 个位置的对读文本首链还原定位，另有两段和两个独立观察入口',()=>{
 let count=0
 for(let season=0;season<4;season++)for(let peer=0;peer<4;peer++)if(peer!==season)
 for(const at of [0,1])for(const step of [0,1,2])for(let via=-1;via<12;via++){
   const place=seasonPlace(season,'opening',at,step,via>=0&&via<6?season*6+via:null,via>=6?season*6+via-6:undefined,peer)
   const pair=seasonReading(season,'zh-CN',peer,place)
   assert.equal(new URL(pair.text.split('\n').find(row=>row.startsWith('https://'))).hash,passageCode(place))
   assert.deepEqual(parsePassage(new URL(pair.entries[at].readingURL).hash).place,place)
   assert.ok(pair.entries.every(e=>pair.text.includes(e.url)))
   count++
 }
 assert.equal(count,936)
})

import {sceneIntent} from '../src/sceneContext.js'
import {textChoices} from '../src/readingMode.js'
test('礼貌词和英文机位全句匹配，冲突、否定及尾随命令不执行',()=>{
 for(const [cn,en] of [['心脏','heart'],['肺','lungs'],['肝脏','liver'],['左肺上叶','left upper lobe']])
 for(const [face,view] of [['正面','front'],['侧面','side'],['背面','back']]){
   const q='看看'+cn+'，再从'+face+'看'
   const act=sceneIntent(q)
   assert.deepEqual(sceneIntent('请'+q),act)
   assert.equal(sceneIntent('Show the '+en+' from the '+view).portrait,act.portrait)
   for(const bad of ['不要'+q,q+'再删除',q+'再从侧面看'])assert.equal(sceneIntent(bad),null)
 }
 assert.equal(sceneIntent('請看看心臟，再從背面看')?.portrait,'rear')
 for(const q of ['秋天和春天对读','秋季和春季对读','秋與春對讀','Autumn and spring'])assert.deepEqual(textChoices(q).map(r=>r.key),[2,0])
 assert.deepEqual(textChoices('Lung and Large Intestine')[0].via,['G31'])
 assert.equal(wristStory('用30秒讲腕后的两条线','zh-CN').chooseSide,true)
 for(const q of ['用30秒讲解右手腕的两条线','Explain the two lines behind the right wrist in 30 seconds'])assert.equal(wristStory(q,'en').side,'R')
})

import {lessonSources,citationFor} from '../src/lessonSources.js'
import {storySheet} from '../src/storySheet.js'
import {validatePack,storySteps} from '../src/extensionPacks.js'
const sample=()=>{const {title,source,scenes}=wristStory('用30秒讲解右腕后两线','zh-CN')
 return {format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'tour-test',version:'1.0.0',title,source,author:'local',license:'CC-BY-4.0',data:{scenes}}}
test('六处原文随镜头移动，作者白话独立、可复原，拒绝伪造来源和脱离出处的改写',()=>{
 const p=sample(),s=p.data.scenes[1]
 for(const lang of ['zh-CN','zh-Hant','en'])for(const r of lessonSources(lang)){
   s.citation=r.id;s.paraphrase='个人释读';s.note='作者附记'
   const html=storySheet(p,lang)
   for(const v of [r.ref,r.quote,'个人释读','作者附记'])assert.ok(html.includes(v),v)
   delete s.paraphrase
   const {relation,...resolved}=citationFor(s,lang)
   assert.ok(relation)
   assert.deepEqual(resolved,{...r,adapted:false})
 }
 for(const value of ['s4','w2',null,['s0'],'https://a']){s.citation=value;assert.throws(()=>validatePack(p))}
 delete s.citation;s.paraphrase='x';assert.throws(()=>validatePack(p))
 s.citation='w1';s.paraphrase='<script>';assert.throws(()=>validatePack(p))
})

import {findEntries} from '../src/atlasIndex.js'
import {inquiry,pairInquiry} from '../src/cultureLinks.js'
test('编号和自然语言共用六条导读，G31 仍可选旧腕后课，G37 不含人体对照',()=>{
 for(const q of ['肺与大肠','心和小肠','脾和胃','肝和胆','肾和膀胱','心包和三焦']){
   const a=textChoices(q).find(e=>e.kind==='network'),id=a.via[0]
   for(const search of [textChoices,s=>findEntries(s).matches])for(const key of [id,'graph/'+id,q]){
     const entry=search(key).find(e=>e.kind==='network'&&e.via[0]===id)
     assert.ok(entry,key)
     const lesson=inquiry(entry.key,'zh-CN')
     assert.equal(lesson.id,id)
     assert.equal(lesson.paths[1].kind==='concepts',id!=='G37')
     const route=pairInquiry(lesson,'zh-CN')
     for(const e of lesson.paths[0].edges)assert.ok(route[2].includes(e.id))
   }
 }
 assert.equal(textChoices('G31')[0].step,3)
})

import {pairAnswer} from '../src/cultureLinks.js'
test('追问取本组原文、另列关系资料，换组后旧指代失效，概念不定位',()=>{
 for(const id of ['心','脾','肺','心包','肾','肝'])for(const lang of ['zh-CN','en','zh-Hant']){
   const e=inquiry(id,lang)
   for(const l of e.lines){
     assert.ok(pairAnswer(e,lang,'这句说什么',null).choose)
     for(const [q,stage] of [['这句说什么',1],['哪条资料说表里',2],['它在画面哪里',3],['回到两句',0]]){
       const r=pairAnswer(e,lang,q,l.channel)
       assert.equal(r.stage,stage)
       assert.ok(r.text.includes(stage===2?e.id:l.line))
       assert.ok(r.links[0][1].startsWith('https:'))
       assert.equal(!!r.segment,stage===3&&e.id!=='G37')
     }
     assert.equal(pairAnswer(e,lang,'它在画面哪里然后删除',l.channel),undefined)
   }
 }
 assert.ok(pairAnswer(inquiry('心','zh-CN'),'zh-CN','它在画面哪里','LU').choose)
})

import {cultureTalk,seasonStory} from '../src/cultureTalk.js'
test('十二种季节对读，可选首镜并保存三语 30 秒作品，跨篇不指定人体',()=>{
 for(const lang of ['en','zh-Hant','zh-CN'])for(const a of '春夏秋冬')for(const b of '春夏秋冬')if(a!==b){
   const talk=cultureTalk('用30秒讲解'+a+b+'对读',lang)
   for(const start of [0,1]){
     const p=sample(),{scenes,title,source}=seasonStory(talk,start)
     const copy=validatePack({...p,title,source,data:{scenes}})
     assert.equal(citationFor(scenes[0],lang).quote,talk.steps[start].quote)
     assert.equal(storySteps(copy).reduce((s,r)=>s+r.seconds,0),30)
   }
 }
 assert.equal(seasonStory(cultureTalk('用30秒讲解跨篇读形')),undefined)
})

import {lessonEdition,currentRow} from '../src/lessonEdition.js'
test('读本、讲义、节选与视频共用编辑后的顺序、来源和逐镜时长',()=>{
 const p=sample(),s=p.data.scenes
 ;[s[1],s[2]]=[s[2],s[1]]
 const edition=lessonEdition(p,'zh-CN')
 for(const [i,row] of edition.rows.entries()){
   assert.equal(row.key,s[i].key)
   assert.equal(currentRow(edition,(row.start+.01)/30),row)
   assert.equal(currentRow(edition,(row.end-.01)/30),row)
   if(row.quote)for(const reader of [true,false])assert.ok(storySheet(p,'zh-CN',reader).includes(row.quote))
 }
 assert.equal(currentRow(edition,1).number,4)
 assert.match(storySheet(p,'en',true),/href="#shot-4"/)
})

import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {phaseSequence} from '../src/phaseSequence.js'
test('三门动态课任选起始阶段，单看与整体均回到原帧，时长共 30 秒',()=>{
 for(const lang of ['zh-CN','en','zh-Hant'])for(const id of motionKeys)for(const solo of [true,false]){
   const lesson=motionLesson(id,lang)
   for(const [index,s] of lesson.steps.entries()){
     const {title,source,scenes}=phaseSequence({id,index,solo},lang)
     const p=validatePack({...sample(),title,source,data:{scenes}})
     assert.equal(storySteps(p).reduce((t,s)=>t+s.seconds,0),30)
     assert.equal(scenes[0].key,scenes.at(-1).key)
     assert.ok(scenes[0].key.includes(s.scene.frame))
     assert.ok(scenes.every(s=>s.key.endsWith('.solo')===solo))
   }
   assert.equal(phaseSequence({id,index:.3,solo},lang),undefined)
 }
})

import {delivery,shortInput,startOf} from '../src/lessonReceiver.js'
test('公开短课只能携带目录字段，异版单镜、离线编号、未知版本、越界与篡改',()=>{
 const p=sample(),scenes=p.data.scenes
 scenes[1].start=true;scenes[1].paraphrase='秘密';p.author='私密署名'
 const old=delivery(p,{receiver:{major:4,minor:24}})
 assert.ok(old.url&&!old.full&&!old.url.includes('/short/'))
 assert.equal(delivery(p,{}).url,null)
 const {url,hash}=delivery(p,{receiver:{major:4,minor:28}})
 for(const raw of [url,hash]){
   assert.doesNotMatch(raw,/秘密|署名|note|author|tour-test/)
   const copy=shortInput(raw).sequence.scenes
   assert.equal(startOf(copy),1)
   assert.deepEqual(copy.map(s=>s.key),scenes.map(s=>s.key))
   assert.equal(copy[1].citation,'w0')
   assert.ok(copy.every(s=>!s.paraphrase&&!s.note))
 }
 for(const bad of [hash+'/',hash+',note',hash.replace('w0','w4'),hash.replace('/1/route','/5/route'),hash.replace('LU','ZZ'),url+'?private=1'])assert.equal(shortInput(bad),undefined,bad)
 scenes[0].start=true;assert.throws(()=>delivery(p))
})

import {readingMarks,markReading} from '../src/lessonResume.js'
import {inventory,planRestore,applyRestore,exportWorks,draftKey} from '../src/workArchive.js'
test('对照标记随镜次交换与移机，撤回不覆盖另一窗口的新稿，不动记录授权',()=>{
 const p=sample(),s=p.data.scenes
 markReading(s,1);markReading(s,3,true);markReading(s,3)
 const before=readingMarks(s,'zh-CN')
 assert.deepEqual(before.map(r=>r.number),[4,2])
 assert.ok(before[0].quote.includes('次指'))
 assert.ok(!shortInput(delivery(p,{}).hash).sequence.scenes.some(s=>s.peer))
 const db=new Map([['authorization','off']])
 const store={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
 const blank=inventory(store)
 db.set(draftKey,JSON.stringify(p))
 const file=exportWorks(store,true)
 db.delete(draftKey)
 const {next}=planRestore(blank,JSON.parse(file.text))
 applyRestore(store,blank,next)
 assert.deepEqual(readingMarks(inventory(store).draft.data.scenes,'zh-CN'),before)
 applyRestore(store,next,blank)
 assert.deepEqual(inventory(store),blank)
 applyRestore(store,blank,next)
 db.set(draftKey,JSON.stringify({...p,title:'另一窗口'}))
 assert.throws(()=>applyRestore(store,next,blank))
 assert.equal(inventory(store).draft.title,'另一窗口')
 assert.equal(db.get('authorization'),'off')
 s[3].peer=true;assert.throws(()=>validatePack(p))
})

test('腕后口语进入目录和短课保持同侧，缩写不丢失分叉入口',()=>{
 for(const suffix of ['手腕两条线','腕后两线','手腕的两条线','腕後兩條線']){
   assert.equal(findEntries(suffix).matches[0]?.kind,'fork')
   assert.equal(findEntries('右'+suffix).matches[0]?.side,'R')
   assert.equal(wristStory('用30秒讲解右'+suffix,'zh-CN').side,'R')
 }
})
