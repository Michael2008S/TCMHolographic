import test from 'node:test'
import assert from 'node:assert/strict'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {courseKey,coursePlace,reopenCourse,checkedCourses,readCourses,keepCourse} from '../src/coursePlaces.js'
import {parseBackup,backupStamp,replaceBackup,bookmarkSummary} from '../src/library.js'
import {read} from '../src/learning.js'
import {simplifiedCommand,traditionalText} from '../src/chineseScript.js'
const sample=coursePlace(bridgeLesson('R'),3,true)
const base={format:'guanluo/1',edition:'4.14',stars:[],current:null,progress:read(null),map:[]}
test('分类预览在三语中分清缺少字段与明确清空，保留具体数量',()=>{
 const empty={coursePlaces:[],verses:[]}
 assert.match(bookmarkSummary({},'en'),/Local lesson bookmarks stay/)
 assert.match(bookmarkSummary(empty,'en'),/Lesson bookmarks will be replaced \(0\)/)
 assert.match(bookmarkSummary({coursePlaces:[sample]},'zh-CN'),/保留本机书签。将用 1 个试读书签/)
 assert.match(bookmarkSummary(empty,'zh-Hant'),/0.*書籤/)
 assert.equal(traditionalText('书签、签名'),'書籤、簽名')
 assert.equal(simplifiedCommand('書籤、簽名'),'书签、签名')
})
const memory=()=>{
 const values=new Map()
 return {setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)??null,removeItem:k=>values.delete(k)}
}
test('试读书签按课程、读序和侧别分别保留，可在新语言恢复原步骤、拖动位置与依据',()=>{
 const store=memory()
 for(const side of ['L','R'])for(const reverse of [false,true]){
   const lesson=bridgeLesson(side,'zh-CN',reverse)
   for(let i=0;i<lesson.steps.length;i++){
     const item=coursePlace(lesson,i,true)
     const loaded=reopenCourse(item,'en')
     assert.equal(loaded.lesson.steps[i].hash,lesson.steps[i].hash)
     assert.equal(loaded.lesson.reverse,reverse)
     assert.equal(loaded.lesson.lang,'en')
     assert.equal(loaded.refs,true)
     keepCourse(store,item,null)
   }
 }
 for(const key of motionKeys){
   const lesson=motionLesson(key)
   for(const at of [0,.013,.999,1,1.347,lesson.steps.length-1]){
     const item=coursePlace(lesson,at,false)
     assert.equal(reopenCourse(item,'zh-Hant').position,at)
     keepCourse(store,item,null)
   }
 }
 assert.equal(readCourses(store).length,4+motionKeys.length)
 keepCourse(store,sample)
 assert.deepEqual(readCourses(store)[0],sample)
 assert.equal(sample.anchor,'graph/G31')
 assert.deepEqual(Object.keys(sample),['v','id','side','reverse','step','tick','refs','anchor'])
})
test('损坏、旧锚点、未来结构和附加私密内容拒绝套用，原位置保留',()=>{
 const store=memory()
 for(const patch of [{v:2},{id:'unknown'},{step:1},{anchor:'graph/G30'},{tick:1},{step:-1},{step:6},{side:'M'},{reverse:1},{refs:2},{question:'private'},{camera:[0]}]){
   const bad={...sample,...patch}
   assert.throws(()=>checkedCourses([bad]))
   assert.throws(()=>parseBackup({...base,coursePlaces:[bad]}))
   const raw=JSON.stringify([bad])
   store.setItem(courseKey,raw)
   assert.throws(()=>keepCourse(store,sample,null))
   assert.equal(store.getItem(courseKey),raw)
 }
 assert.throws(()=>checkedCourses([sample,sample]))
 assert.throws(()=>checkedCourses(new Array(1)))
 const last=coursePlace(motionLesson('cardiac'),3,false)
 for(const patch of [{tick:1},{tick:-1},{step:1.2},{side:'L'},{reverse:true}])assert.throws(()=>reopenCourse({...last,...patch}))
})
test('导入保留旧版缺失字段，区分主动清空，写入失败回滚，变更后旧确认失效',()=>{
 const store=memory(),next={...base,coursePlaces:[sample]}
 const stamp=backupStamp(store)
 replaceBackup(store,base,parseBackup(next))
 assert(!stamp.matches())
 replaceBackup(store,next,parseBackup(base))
 assert.deepEqual(readCourses(store),[sample])
 const set=store.setItem,old=store.getItem('guanluo.library.v1.undo')
 assert(!Object.hasOwn(JSON.parse(old),'coursePlaces'))
 const newer=coursePlace(bridgeLesson('L'),1,false)
 store.setItem(courseKey,JSON.stringify([newer]))
 replaceBackup(store,{...base,coursePlaces:[newer],networkPaths:[],verses:[]},parseBackup(JSON.parse(old)))
 const redo=parseBackup(JSON.parse(store.getItem('guanluo.library.v1.undo')))
 for(const k of ['coursePlaces','networkPaths','verses','visits'])assert(!Object.hasOwn(redo,k))
 assert.deepEqual(readCourses(store),[newer])
 store.setItem(courseKey,JSON.stringify([sample]))
 store.setItem('guanluo.library.v1.undo',old)
 store.setItem=(k,v)=>{if(k===courseKey)throw Error('quota');set(k,v)}
 assert.throws(()=>replaceBackup(store,base,{...base,coursePlaces:[{...sample,refs:false}]}),/quota/)
 assert.deepEqual(readCourses(store),[sample])
 assert.equal(store.getItem('guanluo.library.v1.undo'),old)
 replaceBackup(store,next,parseBackup({...base,coursePlaces:[]}))
 assert.equal(store.getItem(courseKey),null)
})

import {courseLook} from '../src/coursePrompts.js'
import {checkedPositions} from '../src/libraryPositions.js'
test('每条对照经收藏、书签备份和换语言后仍能回到出发幅，拒绝篡改',()=>{
 let n=0
 for(const id of motionKeys){
   const l=motionLesson(id)
   for(const i of l.steps.keys()){
     const j=courseLook(l,i).to,p=coursePlace(l,j,true,i)
     const restored=parseBackup({...base,coursePlaces:[p],positions:[p]})
     for(const v of [restored.coursePlaces[0],checkedPositions(restored.positions)[0]]){
       assert.equal(reopenCourse(v,'en').companion,i)
       assert.equal(reopenCourse(v,'zh-Hant').position,j)
       n++
     }
     for(const patch of [{peer:'stale'},{companion:j},{tick:1},{companion:999},{companion:null}]){
       assert.throws(()=>reopenCourse({...p,...patch}))
     }
   }
 }
 assert.equal(n,20)
})
