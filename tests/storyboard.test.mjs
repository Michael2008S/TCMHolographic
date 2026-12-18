import test from 'node:test'
import assert from 'node:assert/strict'
import {storyboard,title} from '../src/storyboard.js'
import {answer} from '../src/pocket.js'
import {channels} from '../src/routes.js'
test('按提问顺序编排、限制镜头数并沿用图谱上下文',()=>{
 assert.deepEqual(storyboard('先看肺部，再看剖面，最后沿肺经漫游').map(s=>s.kind),['organ','slice','route'])
 assert.equal(storyboard('演示一下',answer('中府属于哪条经'))[0].id,'LU1')
 assert.equal(storyboard('演示心肺、膀胱、肝、胃、肾、肺、心、脾').length,6)
 for(const r of Object.values(channels)){
   const list=storyboard('演示'+r.name)
   assert.equal(list.at(-1).id,r.id)
   assert.equal(list.length,r.organ?2:1)
   assert(list.every(title))
 }
})
test('不为诊疗问题或未知对象合成分镜',()=>{
 for(const q of ['演示针刺肺经','演示我腹痛怎么办','演示桔梗只到肺吗','演示宇宙','演示三焦','演示心包'])assert.deepEqual(storyboard(q),[],q)
})
