import test from 'node:test'
import assert from 'node:assert/strict'
import {positionsKey,readPositions,pinPosition,positionLabel,checkedPositions} from '../src/libraryPositions.js'
import {pairIds} from '../src/verseCatalog.js'
import {coursePlace} from '../src/coursePlaces.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {bookmarkData,bookmarkUpdates,onlyBookmarks,onlyRecords} from '../src/migration.js'
import {backupStamp} from '../src/library.js'
const make=()=>{
 const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('按词、侧别、幅和出处分别收藏，移机预览与撤回不改变最近进度',async()=>{
 const store=make(),stamp=backupStamp(store)
 const book={pair:pairIds[0],plain:true,sources:2,side:'L',gloss:'middle'}
 const lesson=bridgeLesson('R','zh-CN',true)
 const rows=[book,{...book,gloss:'pairing'},{...book,side:'R'},coursePlace(lesson,1,false),coursePlace(lesson,2,true)]
 for(const v of [...rows,book])await pinPosition(store,v)
 assert(!stamp.matches())
 const copy=bookmarkData(store)
 assert.equal(copy.positions.length,5)
 assert.deepEqual(copy.verses,[]);assert.deepEqual(copy.coursePlaces,[])
 for(const p of copy.positions)assert(positionLabel(p,'en').length)
 for(const bad of [[book,book],[{...book,note:'private'}],[{...rows[4],anchor:'G31'}]])assert.throws(()=>checkedPositions(bad))
 const legacy={...copy};delete legacy.positions
 assert(!bookmarkUpdates(store,onlyBookmarks(legacy),'undo').some(([k])=>k===positionsKey))
 assert(!('positions' in onlyRecords({...copy,format:'guanluo/1'})))
 const write=data=>{
   for(const [k,v] of bookmarkUpdates(store,onlyBookmarks(data),'undo'))v?store.setItem(k,v):store.removeItem(k)
 }
 write({...copy,positions:[]})
 assert.deepEqual(readPositions(store),[])
 write(JSON.parse(store.getItem('undo')))
 assert.deepEqual(readPositions(store),copy.positions)
})

import {motionLesson} from '../src/motionLesson.js'
import {positionsNote} from '../src/libraryPositions.js'
test('三语导入与移除名称区分同字手足、进度及对照方向',()=>{
 const l=motionLesson('cardiac')
 const rows=checkedPositions([...['sp-toe','lu-thumb'].map(gloss=>({pair:pairIds[2],gloss,plain:false,sources:0})),
   ...[.125,.875].map(p=>coursePlace(l,p,true)),...[0,3,undefined].map(i=>coursePlace(l,2,true,i))])
 for(const lang of ['zh-CN','zh-Hant','en']){
   const labels=rows.map(x=>positionLabel(x,lang))
   assert.equal(new Set(labels).size,rows.length)
   assert.match(labels[2],/12.5%/)
   assert(labels.every(t=>positionsNote(rows,lang).includes(t)))
 }
})

import {seasonPlace,passageRows} from '../src/seasonPlaces.js'
test('四季与跨篇词位按先后次序、篇章锚点、节气及人体站位恢复',()=>{
 for(let season=0;season<4;season++)for(const section of ['opening','shape'])for(const at of [0,1]){
   const p=seasonPlace(season,section,at,2,season*6)
   const [copy]=checkedPositions([JSON.parse(JSON.stringify(p))])
   for(const lang of ['zh-CN','zh-Hant','en'])assert(positionLabel(copy,lang).includes(passageRows(p,lang)[at].quote))
   for(const patch of [{term:24},{step:-1},{season:-1},{at:1-at},{note:'private'}])assert.throws(()=>checkedPositions([{...p,...patch}]))
 }
})

import {mergeCandidates} from '../src/libraryPositions.js'
test('逐条合并去重、保留冲突，预览可超限，写入不能截断',()=>{
 const l=motionLesson('cardiac')
 const a=coursePlace(l,2,true,0),b=coursePlace(l,2,true,3),c=seasonPlace(0,'shape',1)
 const options=mergeCandidates([a,c],[b,c])
 assert.equal(options.length,3)
 assert.deepEqual(options.filter(x=>x.conflict).map(x=>x.value),[b,a])
 assert.deepEqual(options.filter(x=>x.file&&x.local).map(x=>x.value),[c])
 const local=Array.from({length:100},(_,i)=>coursePlace(l,i/1000,true))
 const union=mergeCandidates(local,[c]).map(r=>r.value)
 assert.equal(union.length,101)
 assert.throws(()=>checkedPositions(union))
 assert.equal(checkedPositions(union.slice(1)).length,100)
})
test('四季篇章的节气来路可经备份保留，标题区分两种入口',()=>{
 const from=seasonPlace(0,'shape',1,1,null,5),direct=seasonPlace(0,'shape',1,1)
 assert.deepEqual(checkedPositions(JSON.parse(JSON.stringify([from,direct]))),[from,direct])
 for(const lang of ['zh-CN','zh-Hant','en'])assert.notEqual(positionLabel(from,lang),positionLabel(direct,lang))
})
