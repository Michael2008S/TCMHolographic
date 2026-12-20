import test from 'node:test'
import assert from 'node:assert/strict'
import {draftHistory} from '../src/draftHistory.js'

test('创作快照相互隔离，按输入焦点合并，一次撤销恢复整次改动',()=>{
 const obj={title:'旧标题',data:{scenes:[{seconds:6}]}}
 const h=draftHistory(obj),field=Symbol()
 for(const title of ['新','新标','新标题']){obj.title=title;h.record(obj,field)}
 obj.data.scenes[0].seconds=7;h.record(obj)
 const prior=h.undo()
 assert.equal(prior.title,'新标题')
 assert.equal(prior.data.scenes[0].seconds,6)
 prior.data.scenes[0].seconds=100
 assert.equal(h.undo().title,'旧标题')
 assert(!h.canUndo)
 assert.equal(h.redo().data.scenes[0].seconds,6)
 assert(h.canRedo)
 h.record({title:'另一条编排'})
 assert(!h.canRedo)
 assert.equal(h.undo().title,'新标题')
})
test('保留最近三十步，不改变内容时不清除重做分支',()=>{
 const h=draftHistory(0)
 for(let i=1;i<=40;i++)h.record(i)
 for(let i=39;i>=10;i--)assert.equal(h.undo(),i)
 assert(!h.canUndo)
 h.record(10)
 assert(h.canRedo)
 assert.equal(h.redo(),11)
 const group=Symbol()
 h.record(12,group);h.record(11,group)
 assert.equal(h.undo(),10)
})
