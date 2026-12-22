import test from 'node:test'
import assert from 'node:assert/strict'
import {checkedPlaces,readPlaces,savePlace,verseKey} from '../src/versePlaces.js'
import {pairIds} from '../src/verseCatalog.js'
import {parseBackup,replaceBackup} from '../src/library.js'
import {read} from '../src/learning.js'

const bookmark=(n,sources=0)=>({pair:pairIds[n],plain:true,sources})
const memory=()=>{
 const map=new Map()
 return {setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)??null,removeItem:k=>map.delete(k)}
}
test('七组书签按最后手动保存排序，拒绝非目录、重复、答题或多余字段',()=>{
 const store=memory()
 assert.deepEqual(readPlaces(store),[])
 for(let i=0;i<7;i++)savePlace(store,bookmark(i,i%4))
 const updated=savePlace(store,bookmark(0,3))
 assert.deepEqual(updated.map(m=>m.pair),[0,6,5,4,3,2,1].map(i=>pairIds[i]))
 assert.equal(readPlaces(store)[0].sources,3)
 for(const v of [null,{},new Array(2),[bookmark(1),bookmark(1)],[bookmark(-1)],[bookmark(0,4)],[{...bookmark(0),answer:0}],[{...bookmark(0),plain:1}]])assert.throws(()=>checkedPlaces(v))
 store.setItem(verseKey,'{')
 assert.throws(()=>savePlace(store,bookmark(1)))
 assert.equal(store.getItem(verseKey),'{')
})
test('收藏备份保留书签，旧文件和写入失败不改本机书签',()=>{
 const store=memory(),base={format:'guanluo/1',edition:'4.12',stars:[],map:[],progress:read(null),current:null}
 const first={...base,verses:[bookmark(2,3)]}
 replaceBackup(store,base,parseBackup(first))
 assert.deepEqual(readPlaces(store),first.verses)
 replaceBackup(store,first,parseBackup(base))
 assert.deepEqual(readPlaces(store),first.verses)
 assert.throws(()=>parseBackup({...base,verses:[{...bookmark(1),note:'private'}]}))
 const put=store.setItem
 store.setItem=(k,v)=>{if(k===verseKey)throw Error('quota');put(k,v)}
 assert.throws(()=>replaceBackup(store,first,parseBackup({...base,verses:[bookmark(1),bookmark(3)]})))
 assert.deepEqual(readPlaces(store),first.verses)
 replaceBackup(store,first,parseBackup({...base,verses:[]}))
 assert.equal(store.getItem(verseKey),null)
})

test('词级书签只允许本组目录键，旧版记录无词，备份不带任意解释',()=>{
 const g={...bookmark(0),side:'R',gloss:'pairing'}
 assert.deepEqual(checkedPlaces([g]),[g])
 assert.deepEqual(checkedPlaces([bookmark(0)]),[bookmark(0)])
 for(const value of [{...g,pair:pairIds[1]},{...g,gloss:null},{...g,gloss:'personal note'}])assert.throws(()=>checkedPlaces([value]))
})
