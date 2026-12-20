import test from 'node:test'
import assert from 'node:assert/strict'
import {archiveKeys,snapshot,exportObservation,parseObservation,replaceObservation,limit} from '../src/observationArchive.js'

const record={id:'008cc61f-1268-4ac9-8238-b61ff2e8fa01',source:'self',created:1510342020011,day:'2020-02-29',period:'早上',
 area:'肩颈',side:'右侧',feeling:'紧绷',level:2,duration:'间歇出现',scene:'久坐',note:'仅本地-虚构内容',anchor:{triangle:9,model:'c'.repeat(64),weights:[.3,.2,.5]}}
const plans={2:{start:'2020-02-29',entries:[0,1,null,1,2,1,2]}}
const input=[JSON.stringify([record]),'[1,4]',JSON.stringify(plans)]
const mock=()=>{
 const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
 store.setItem('guanluo.library.v1.visits','untouched')
 return store
}
test('观察备份按主题编号还原，默认去掉备注，清空不改动收藏',()=>{
 const store=mock(),blank=snapshot(store),text=exportObservation(input,true)
 assert(!exportObservation(input).includes(record.note))
 assert.equal(JSON.parse(text).plans.digestion.start,plans[2].start)
 assert.deepEqual(parseObservation(text),{records:[record],plans,follows:[1,4],notes:true})
 replaceObservation(store,blank,text)
 assert.deepEqual(snapshot(store),input)
 replaceObservation(store,input,null)
 assert.deepEqual(snapshot(store),blank)
 assert.equal(store.getItem('guanluo.library.v1.visits'),'untouched')
})
test('伪造内容、未知主题、异常打卡、混入示例或超长文件不落盘',()=>{
 const store=mock(),blank=snapshot(store)
 for(const change of [
  v=>v.format='guanluo/1',v=>v.notes=false,v=>v.secret=true,v=>v.records.push(v.records[0]),
  v=>v.records[0].source='sample',v=>v.records[0].day='2020-02-31',v=>v.records[0].note='a'.repeat(301),
  v=>v.records[0].id='outside',v=>v.records[0].anchor.model='bad',v=>v.records[0].anchor.weights[2]=7,
  v=>v.records[0].level=-1,v=>v.records[0].html='x',v=>v.plans.digestion.entries[1]=3,
  v=>v.plans.digestion.personal='a',v=>v.plans.unknown={},v=>v.follows.push('unknown'),v=>v.follows.push(v.follows[0])
 ]){
  const v=JSON.parse(exportObservation(input,true))
  change(v)
  assert.throws(()=>replaceObservation(store,blank,JSON.stringify(v)))
  assert.deepEqual(snapshot(store),blank)
 }
 assert.throws(()=>parseObservation('x'.repeat(limit+1)))
})
test('并发修改和配额错误不会留下部分导入',()=>{
 const store=mock(),blank=snapshot(store)
 store.setItem(archiveKeys[1],'[3]')
 assert.throws(()=>replaceObservation(store,blank,null),/变化/)
 const actual=snapshot(store)
 const put=store.setItem
 let i=0
 store.setItem=(key,value)=>{if(++i===3)throw Error('quota');put(key,value)}
 assert.throws(()=>replaceObservation(store,actual,exportObservation(input,true)),/保留/)
 assert.deepEqual(snapshot(store),actual)
})
