import test from 'node:test'
import assert from 'node:assert/strict'
import {moveExport,movePlan,moveState,bookmarkUpdates,applyMove,onlyBookmarks,moveLimit} from '../src/migration.js'
import {parseBackup} from '../src/library.js'
import {read} from '../src/learning.js'
import {worksKey,draftKey} from '../src/workArchive.js'
import {readPlaces,verseKey} from '../src/versePlaces.js'
import {courseKey,coursePlace} from '../src/coursePlaces.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {viewDeckKey,newDeck} from '../src/viewDeck.js'
import {candidates} from '../tools/field-candidates.mjs'
import {pairIds} from '../src/verseCatalog.js'
import {archiveKeys} from '../src/observationArchive.js'
import {choice} from '../src/journal.js'
import samples from '../data/addon-samples.json' with {type:'json'}
import meta from '../data/za-field.json' with {type:'json'}
import names from '../data/za-field-names.json' with {type:'json'}
const base={format:'guanluo/1',edition:'4.14',stars:[],current:null,progress:read(null),map:[]}
const course=coursePlace(bridgeLesson('R'),3,true)
const book={pair:pairIds[0],plain:true,sources:2,side:'R'}

test('英文迁移预览分开显示数量、替换范围和撤回说明',()=>{
 const doc=globalThis.document
 try{
   globalThis.document={documentElement:{lang:'en'}}
   for(const kind of ['places','records']){
     const text=JSON.stringify({...base,verses:[book],coursePlaces:[course]})
     const {summary}=movePlan(kind,text,null,parseBackup)
     assert.doesNotMatch(summary,/[。；，]/)
     assert.match(summary,kind==='places'?/Lesson 1\. Replace only included bookmarks\. Replaces/:/Courses \/ results 0 \/ 0\. Also replace preferences and the last question\. Replaces/)
   }
 }finally{if(doc===undefined)delete globalThis.document;else globalThis.document=doc}
})
const memory=()=>{
 const map=new Map()
 return {setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)}
}
test('书签迁移不带足迹、个人记录或作品，旧版未提供的字段保持原值，空表可主动清空',()=>{
 const store=memory()
 const snapshot=()=>({...base,verses:[book],coursePlaces:[course]})
 const blank=JSON.parse(moveExport('places',store))
 assert.deepEqual(blank.verses,[])
 assert.deepEqual(blank.coursePlaces,[])
 for(const key of [...archiveKeys,worksKey])store.setItem(key,'PRIVATE')
 store.setItem(choice,'yes')
 store.setItem(verseKey,JSON.stringify([book]))
 store.setItem(courseKey,JSON.stringify([course]))
 const text=moveExport('places',store)
 assert.doesNotMatch(text,/PRIVATE|progress|map|stars|visits/)
 assert.deepEqual(JSON.parse(moveExport('records',store,snapshot)),base)
 const p=movePlan('places',JSON.stringify(snapshot()),null,parseBackup)
 assert.equal(p.next.coursePlaces[0].anchor,'graph/G31')
 const r=movePlan('records',JSON.stringify(snapshot()),null,parseBackup)
 assert.deepEqual(r.next,base)
 const changes=bookmarkUpdates(store,onlyBookmarks({...base,verses:[]}),'undo')
 assert.deepEqual(changes.map(([k])=>k),['undo',verseKey])
 assert.equal('coursePlaces' in JSON.parse(changes[0][1]),false)
 assert.deepEqual(readPlaces(store),[book])
 assert.throws(()=>onlyBookmarks(base))
 assert.throws(()=>onlyBookmarks({...blank,note:'PRIVATE'}))
 assert.throws(()=>movePlan('records',text,null,parseBackup))
 assert.throws(()=>movePlan('private','{}',null,parseBackup))
 assert.equal(moveLimit('private'),0)
})
test('121 份作品进入空档案，跳过重复，满额和冲突不写入，切换分类后拒绝旧确认',async()=>{
 const src=memory(),dest=memory()
 const story=samples.find(x=>x.kind==='story')
 src.setItem(draftKey,JSON.stringify(story))
 src.setItem(worksKey,JSON.stringify(Array.from({length:96},(_,i)=>({name:'导出'+i,item:story}))))
 src.setItem(viewDeckKey,JSON.stringify(candidates.motion.slice(0,24).map(c=>newDeck(c.hash))))
 const text=moveExport('works',src),before=moveState('works',dest)
 const plan=movePlan('works',text,before)
 assert.equal(plan.next.rows.length,96)
 assert.equal(plan.next.decks.length,24)
 assert(plan.next.draft)
 assert.equal(await applyMove('works',dest,before,plan,null,()=>false),false)
 assert.deepEqual(moveState('works',dest),before)
 assert(await applyMove('works',dest,before,plan,null,()=>true))
 assert(movePlan('works',text,moveState('works',dest)).empty)
 const other={...story,title:'冲突草稿'}
 dest.setItem(draftKey,JSON.stringify(other))
 assert.throws(()=>movePlan('works',text,moveState('works',dest)),/96/)
 assert.throws(()=>applyMove('works',dest,before,plan,null,()=>true))
 assert.deepEqual(JSON.parse(dest.getItem(draftKey)),other)
})
test('分层导入预览限定当前模型和真实部件编号',()=>{
 const view={format:'guanluo-field/1',mesh:meta.sha256,focus:names[0][0],pin:null,alpha:18,layers:['muscle'],
   target:[0,0,0],direction:[0,0,1],zoom:3,aspect:1,solo:false,all:false,back:false}
 const inspect=value=>movePlan('field',JSON.stringify(value))
 assert(inspect(view).summary.includes(view.focus))
 for(const wrong of [{mesh:'0'.repeat(64)},{pin:'unknown'},{id:'extra'},{direction:[0,0,4]}])assert.throws(()=>inspect({...view,...wrong}))
})
