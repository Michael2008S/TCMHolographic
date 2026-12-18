import test from 'node:test'
import assert from 'node:assert/strict'
import {workspace,parseNotes,envelope,noteStorage,csvCell,compareNotes,mergeNotes} from '../tools/review-notes.mjs'

const all=new Set(['graph/R04','graph/R05']),digest='ac'.repeat(32)
function storage(){
 const data=new Map()
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
}
test('不同摘要和其他窗口不会被当前意见静默覆盖',()=>{
 const s=storage(),first=workspace(()=>s,digest,all),second=workspace(()=>s,digest,all)
 assert(first.edit('graph/R04','change','页 5','修改',5))
 assert(!second.edit('graph/R04','discuss','','另一意见',6))
 assert.match(second.error,/另一窗口/)
 assert.equal(second.notes.get('graph/R04').comment,'另一意见')
 assert.equal(workspace(()=>s,digest,all).notes.get('graph/R04').updated,5)
 assert.equal(workspace(()=>s,'b'.repeat(64),all).notes.size,0)
 assert(first.edit('graph/R04','draft','',''))
 assert.equal(s.getItem(noteStorage(digest)),null)
})
test('损坏记录、禁用存储和配额不足时保留原文及可下载的当前意见',()=>{
 const s=storage()
 s.setItem(noteStorage(digest),'invalid')
 const blank=storage()
 blank.setItem=()=>{throw Error('QuotaExceededError')}
 for(const access of [()=>s,()=>{throw Error('SecurityError')},()=>blank]){
   const log=workspace(access,digest,all)
   assert(!log.edit('graph/R04','change','版本','复核意见'))
   assert.match(log.error,/导出/)
   const back=parseNotes(JSON.stringify(envelope(digest,log.notes)),digest,all)
   assert.equal(back.get('graph/R04').comment,'复核意见')
 }
 assert.equal(s.getItem(noteStorage(digest)),'invalid')
})
test('CSV 将表格公式前缀和全角变体作为文本处理',()=>{
 for(const s of [' +1','=1','@x','-1','\t1','\r1','\nhello','\ufeff＝1','\u200b－1'])assert(csvCell(s).startsWith('"\''))
 assert.equal(csvCell('参考 "第 3 页"'),'"参考 ""第 3 页"""')
})
test('拒绝旧版、伪造已审状态、越界、重复或无法识别的条目',()=>{
 const item={key:'graph/R04',stage:'source',updated:9876,basis:'页',comment:'修改'}
 const ok=envelope(digest,new Map([[item.key,item]]))
 const read=value=>parseNotes(JSON.stringify(value),digest,all)
 assert.equal(read(ok).size,1)
 for(const value of [null,{...ok,digest:'a'},{...ok,version:2},{...ok,medical:true},{...ok,notes:[item,item]}])assert.throws(()=>read(value))
 for(const patch of [{key:'__proto__'},{stage:'approved'},{comment:'a'.repeat(1201)},{basis:[]},{updated:-1},{ready:true},{comment:'\x00'}]){
   assert.throws(()=>read({...ok,notes:[{...item,...patch}]}))
 }
})
test('新增默认合并，同文忽略时间差，冲突选择性替换，原文可撤销',()=>{
 const a={key:'graph/R04',stage:'change',updated:1,basis:'',comment:'一'}
 const b={...a,key:'graph/R05'},c={...a,comment:'二'}
 const before=new Map([[a.key,a]])
 assert.equal(compareNotes(before,new Map([[a.key,{...a,updated:123}]])).same,1)
 const diff=compareNotes(before,new Map([[a.key,c],[b.key,b]]))
 assert.equal(diff.conflicts.length,1);assert.equal(diff.additions.length,1)
 const after=mergeNotes(before,diff)
 assert.equal(after.get(a.key),a);assert.equal(after.get(b.key),b)
 assert.equal(mergeNotes(before,diff,new Set([a.key])).get(a.key),c)
 assert.equal(before.get(a.key),a);assert.equal(before.size,1)
})
