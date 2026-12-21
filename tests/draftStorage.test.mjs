import test from 'node:test'
import assert from 'node:assert/strict'
import {draftStorage,withDraftLock} from '../src/draftStorage.js'
import {draftKey} from '../src/workArchive.js'
import samples from '../data/addon-samples.json' with {type:'json'}

const story=samples.find(p=>p.kind==='story')
function memory(){
 const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('未读稿、另一窗改名、移除和另存后都不能直接覆盖',async()=>{
 const s=memory(),a=draftStorage(),b=draftStorage()
 await a.write(s,story)
 for(const item of [story,null])await assert.rejects(async()=>b.write(s,item),/尚未打开/)
 assert.deepEqual(b.open(s),story)
 await a.write(s,{...story,title:'新标题'})
 for(const item of [story,null])await assert.rejects(async()=>b.write(s,item),/已更新/)
 assert.equal(b.open(s).title,'新标题')
 await a.write(s,null)
 await assert.rejects(async()=>b.write(s,story),/已移除/)
 await b.write(s,story,true)
 await assert.rejects(async()=>a.write(s,story,true),/状态已变/)
 assert.deepEqual(JSON.parse(s.getItem(draftKey)),story)
})
test('写满时不跳过版本校验，无法解析的记录也不覆盖',async()=>{
 const s=memory(),a=draftStorage()
 await a.write(s,story)
 const set=s.setItem
 s.setItem=()=>{throw Error('quota')}
 await assert.rejects(async()=>a.write(s,{...story,title:'写满'}),/quota/)
 s.setItem=set
 a.verify(s)
 assert.equal(a.open(s).title,story.title)
 s.setItem(draftKey,'broken')
 assert.throws(()=>a.open(s))
 await assert.rejects(async()=>a.write(s,story))
 assert.equal(s.getItem(draftKey),'broken')
})
test('支持锁时与分类恢复共用草稿键，缺少接口仍校验',async()=>{
 const used=[]
 assert.equal(await withDraftLock(()=>6,{request:(key,fn)=>{used.push(key);return fn()}}),6)
 assert.deepEqual(used,[draftKey])
 assert.equal(await withDraftLock(()=>8,null),8)
})
