import test from 'node:test'
import assert from 'node:assert/strict'
import {changePack,readPacks,parsePack,checkUpgrade} from '../src/extensionPacks.js'
import samples from '../data/addon-samples.json' with {type:'json'}
const local=()=>({value:null,getItem(){return this.value},setItem(_,s){this.value=s},removeItem(){this.value=null}})
test('升级保留启停状态和一个可验证的回退点，回退和移除没有残留版本',()=>{
 for(const s of samples){
   const storage=local(),id=s.id
   const update=version=>changePack('upgrade',id,{...s,version},storage)
   changePack('install',id,s,storage)
   changePack('toggle',id,null,storage)
   const [entry]=update('1.2.3')
   assert.equal(entry.enabled,false)
   assert.deepEqual(entry.previous,s)
   assert.throws(()=>update('1.2.2'))
   assert.throws(()=>update('1.02.03'))
   update('1.10.0')
   assert.equal(readPacks(storage)[0].previous.version,'1.2.3')
   changePack('rollback',id,null,storage)
   assert.deepEqual(readPacks(storage),[{pack:{...s,version:'1.2.3'},enabled:false}])
   assert.throws(()=>changePack('rollback',id,null,storage))
   update('2.0.0')
   changePack('remove',id,null,storage)
   assert.equal(storage.value,null)
 }
})
test('跨类型、语种、超限、目录损坏、存储失败和预览后变动均不覆盖原数据',()=>{
 const pack=samples.find(s=>s.kind==='locale'),id=pack.id,newer={...pack,version:'2.0.0'}
 assert.throws(()=>checkUpgrade(pack,{...newer,data:{...pack.data,language:'ja'}}))
 assert.throws(()=>checkUpgrade(pack,{...samples[0],id,version:'2.1.1'}))
 assert.throws(()=>parsePack('"'+('文'.repeat(190000))+'"'),/文件过大/)
 const store=local()
 const [old]=changePack('install',id,pack,store)
 changePack('toggle',id,null,store)
 const before=store.value
 assert.throws(()=>changePack('upgrade',id,newer,store,old),/变更/)
 store.setItem=()=>{throw Error('quota')}
 assert.throws(()=>changePack('upgrade',id,newer,store),/空间不足/)
 assert.equal(store.value,before)
 for(const bad of ['',JSON.stringify([{pack,enabled:true,previous:newer}])]){
   store.value=bad
   assert.throws(()=>changePack('upgrade',id,newer,store))
   assert.equal(store.value,bad)
 }
})
