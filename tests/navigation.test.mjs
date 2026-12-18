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
