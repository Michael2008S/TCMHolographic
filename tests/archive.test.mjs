import test from 'node:test'
import assert from 'node:assert/strict'
import {exportWorks,inventory,planRestore,applyRestore,worksKey,draftKey,archiveLimit} from '../src/workArchive.js'
import {newDeck,viewDeckKey} from '../src/viewDeck.js'
import {candidates} from '../tools/field-candidates.mjs'
import samples from '../data/addon-samples.json' with {type:'json'}

const story=samples.find(p=>p.kind==='story')
const deck=candidates.motion.slice(0,24).map(c=>newDeck(c.hash))
const rows=n=>Array.from({length:n},(_,i)=>({name:'测试 '+i,item:story}))
function store(n=0,draft=null,decks=[]){
 const map=new Map([[worksKey,JSON.stringify(rows(n))],[viewDeckKey,JSON.stringify(decks)]])
 if(draft)map.set(draftKey,JSON.stringify(draft))
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
}
test('95 至 121 份合法库存可下载再导入，原分类恢复与撤回可逆',()=>{
 for(const n of [64,71,72,94,95,96])for(const decks of [[],deck]){
   const source=store(n,story,decks)
   for(const exact of [false,true]){
     const {text,count}=exportWorks(source,exact)
     assert.ok(Buffer.byteLength(text)<=archiveLimit)
     const data=JSON.parse(text)
     assert.equal(count,n+decks.length+1)
     assert.equal(data.format,exact||count>96?'guanluo-library/2':'guanluo-library/1')
     const dest=store(),before=inventory(dest)
     const {next}=planRestore(before,data)
     applyRestore(dest,before,next)
     if(exact||count>96)assert.deepEqual(inventory(dest),inventory(source))
     else assert.equal(inventory(dest).rows.length,count)
     const again=planRestore(next,data)
     assert.equal(again.skipped,count)
     applyRestore(dest,next,before)
     assert.deepEqual(inventory(dest),before)
   }
 }
})
test('同名不同稿不覆盖，分类冲突时保留本机稿，确认后有其他更新时拒绝写入',()=>{
 const target=store(1,{...story,title:'本机'})
 const before=inventory(target)
 const data={format:'guanluo-library/2',draft:story,rows:[{name:'测试 0',item:{...story,title:'另一份'}}],decks:[]}
 const plan=planRestore(before,data)
 assert.equal(plan.conflicts,1)
 assert.equal(plan.saveConflict,true)
 assert.equal(plan.added,2)
 assert.equal(plan.next.draft.title,'本机')
 target.setItem(draftKey,JSON.stringify({...story,title:'改动'}))
 assert.throws(()=>applyRestore(target,before,plan.next))
 assert.equal(inventory(target).draft.title,'改动')
})
test('拒绝非法格式与超额合并，模拟最后一项写失败后恢复原值',()=>{
 const target=store(),before=inventory(target)
 const data=JSON.parse(exportWorks(store(3,story,deck.slice(0,1)),true).text)
 for(const changes of [{rows:rows(97)},{draft:samples.find(p=>p.kind==='model')},{decks:[{}]},{decks:Array(25).fill(deck[0])},{token:'private'}]){
   assert.throws(()=>planRestore(before,{...data,...changes}))
 }
 assert.throws(()=>planRestore(inventory(store(96)),{...data,rows:[{name:'新',item:story}]}))
 const set=target.setItem
 target.setItem=(k,v)=>{if(k===viewDeckKey)throw Error('quota');set(k,v)}
 assert.throws(()=>applyRestore(target,before,planRestore(before,data).next),/quota/)
 assert.deepEqual(inventory(target),before)
})
