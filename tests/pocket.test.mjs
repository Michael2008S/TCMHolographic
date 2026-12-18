import test from 'node:test'
import assert from 'node:assert/strict'
import {answer} from '../src/pocket.js'
import {sources} from '../src/graph.js'
test('本机检索、上下文追问与原始关系方向',()=>{
 const a=answer('请问中府属于哪条经？')
 assert.equal(a.id,'LU1')
 const b=answer('它和肺经有什么关系？',a.id)
 assert.equal(b.end,'LU')
 assert.equal(b.text[0],'中府 · 归属 · 手太阴肺经')
 assert(b.list.every(e=>sources[e.source].url))
 assert.equal(answer('夜间很难入睡啊').id,'sleepless')
 assert.equal(answer('肺经的支脉').list.length,2)
 assert.equal(answer('肺与大肠的关系').text[0],'肺 · 表里 · 大肠')
})
test('不提供个人建议、症状到药物的路径或虚构关系',()=>{
 for(const q of ['我失眠吃什么药','桔梗只到肺吗','失眠和桔梗的关系','<script>','未知词和中府的关系'])assert(answer(q).notice,q)
})
import {respond} from '../src/pocket.js'
test('图谱多轮对话沿用已命中的节点，保留出处及安全边界',()=>{
 const a=respond('中府属于哪条经？')
 const b=respond('这条经的支脉呢？',a)
 assert.equal(b.id,'LU')
 assert.equal(b.list.length,2)
 assert.equal(respond('终点呢',b).list[0].relation,'主线止于')
 const pair=respond('肺与大肠的关系')
 assert.equal(respond('后者的表里',pair).id,'大肠')
 assert.deepEqual(respond('再解释一下',pair).list,pair.list)
 assert(respond('我失眠吃什么药',pair).notice)
})
