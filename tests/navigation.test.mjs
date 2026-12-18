import test from 'node:test'
import assert from 'node:assert/strict'
import {command} from '../src/commands.js'
import {choices} from '../src/director.js'
import {routes} from '../src/routes.js'
import {answer,respond} from '../src/pocket.js'
import {storyboard} from '../src/storyboard.js'

test('十四条路线的口语问法在语音、教师、图谱和分镜使用同一对象',()=>{
 for(const r of routes){
   for(const text of ['请给我演示'+r.name,r.name+'经过哪里？','带我看看'+r.name,r.name+'怎么走']){
     assert.equal(command(text),'play:'+r.id,text)
     assert.equal(choices(text)[0].id,r.id,text)
     const result=respond(text)
     assert.equal(result.id,r.id,text)
     assert.equal(result.routeText,r.summary)
     assert.equal(storyboard(text,result).at(-1).id,r.id)
   }
 }
 assert.equal(choices('等一下，这里为什么分开？')[0].op,'fork')
 assert.equal(command('把手骨显示出来').ids[0],'hands')
 assert.equal(command('继续循行'),'resume')
 assert.equal(answer('给我演示肺经').id,'LU')
 assert.equal(respond('这条经经过哪里？',answer('中府属于哪条经')).id,'LU')
})
test('不能用礼貌词或否定句绕过场景与问答边界',()=>{
 for(const text of ['不要播放肺经','给我演示肺经如何针刺','给我演示按哪个穴治疗头痛','给我开药','我胸痛，给我演示心经','演示桔梗只到肺吗','帮我演示肺经<script>']){
   assert.equal(command(text),null,text)
   assert.deepEqual(choices(text),[],text)
   assert.deepEqual(storyboard(text),[],text)
 }
 assert.match(answer('给我演示肺经如何针刺').notice,/不能/)
})

test('两个已知对象在问答、指令、教师与分镜中保持先后，未知成分不放宽边界',()=>{
 for(const [q,a,b] of [['给我演示肺经和大肠经','LU','LI'],['帮我先看足三里，再看胃经','ST36','ST'],['请你对比胃经与脾经','ST','SP']]){
   const result=answer(q)
   assert.deepEqual([result.id,result.end],[a,b])
   for(const steps of [storyboard(q),choices(q)[0].steps,command(q).steps])assert.deepEqual(steps.map(s=>s.id),[a,b])
 }
 assert.equal(answer('帮我看看肺在哪里').id,'肺')
 assert.equal(command('给我演示心脏').steps[0].id,'heart')
 for(const q of ['给我演示肺经和大肠经怎么治病','给我先看足三里，再看胃经针刺深度','给我演示肺经并推荐穴位','给我演示咳嗽和肺经','给我演示肺经和<script>']){
   assert.deepEqual(storyboard(q),[],q)
   assert.equal(command(q),null)
   assert.match(answer(q).notice,/不能/)
 }
})

test('肺经两指问题可展示两条线并追溯每一个原有图谱关系',()=>{
 for(const q of ['一条肺经，为何画到两指？','肺经为什么分开','给我演示手太阴肺经的主线和支脉']){
   const a=answer(q)
   assert.deepEqual(a.list.map(e=>e.id),['R03','R04','R05'])
   assert.deepEqual(storyboard(q).map(s=>s.kind),['route','fork'])
   assert.equal(command(q).op,'plan')
 }
 assert.deepEqual(storyboard('演示肺经的支脉怎么针刺'),[])
})
