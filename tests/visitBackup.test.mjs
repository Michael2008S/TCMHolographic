import {parseBackup,replaceBackup} from '../src/library.js'
import {read} from '../src/learning.js'
import {emptyVisits} from '../src/visits.js'
import assert from 'node:assert/strict'
import test from 'node:test'
const old={format:'guanluo/1',edition:'2',stars:['lu'],current:null,progress:read(null),map:['LU']}
test('备份不能通过未知场景、伪造字段或旧格式授予记录权限',()=>{
 const cleaned=parseBackup({...old,visits:emptyVisits(),track:true})
 assert(!('track' in cleaned))
 assert(!('visits' in parseBackup(old)))
 for(const visits of [null,{}, {...emptyVisits(),version:2},{...emptyVisits(),saved:Array(25).fill(null)},{...emptyVisits(),recent:[{at:20,scene:{kind:'other'}}]}]){
   assert.throws(()=>parseBackup({...old,visits}))
 }
})
test('导入时存储配额不足，回滚收藏、授权和本机撤销副本',()=>{
 const original=new Map([['star.lu','1'],['track','yes'],['undo','旧备份'],['visits','[]'],['last','lu']].map(([k,v])=>['guanluo.library.v1.'+k,v]))
 let count=0
 for(let stop=1;stop<=9;stop++){
   const state=new Map(original)
   count=0
   const change=call=>{if(++count===stop)throw Error('quota');call()}
   const store={
     getItem:key=>state.get(key)??null,setItem:(k,v)=>change(()=>state.set(k,v)),removeItem:k=>change(()=>state.delete(k))
   }
   try{replaceBackup(store,old,{...old,stars:['heart'],visits:emptyVisits()})}
   catch(err){assert.match(err.message,/quota/);assert.deepEqual(state,original);continue}
   assert(count<stop)
 }
})

import {backupStamp} from '../src/library.js'
import {storageKey,withLibraryLock} from '../src/learning.js'
import {verseKey} from '../src/versePlaces.js'
test('同数目的替换、换源、学习进度与授权更新使旧确认失效，不依赖跨窗事件',async()=>{
 const data=new Map([[verseKey,'one']])
 const state=backupStamp({getItem:k=>data.get(k)??null})
 assert(state.matches())
 data.set('elsewhere','ok')
 assert(state.matches())
 for(const key of [verseKey,'guanluo.library.v1.undo','guanluo.library.v1.track','guanluo.library.v1.star.lu',storageKey]){
   const before=new Map(data)
   data.set(key,'two')
   assert(!state.matches())
   data.clear();before.forEach((v,k)=>data.set(k,v))
 }
 assert.equal(withLibraryLock(()=>23,null),23)
 const result=await withLibraryLock(()=>state.matches(),{request:async(key,fn)=>{
   assert.equal(key,storageKey)
   data.delete(verseKey)
   return fn()
 }})
 assert.equal(result,false)
})
