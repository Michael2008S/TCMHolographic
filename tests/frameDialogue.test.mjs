import assert from 'node:assert/strict'
import test from 'node:test'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'
import {framePose,frameGroups} from '../src/teachingFrames.js'
import {levels} from '../src/transparency.js'
const say=(q,s)=>sceneReply(sceneIntent(q),s)
const study=(study,focus,frame)=>({kind:'anatomy',anatomy:{plate:{study,focus,solo:focus},closeSide:'L'},pose:framePose({rate:1},frame)})
const qi={kind:'home',layers:{xray:{...levels('综合透视'),symbol:'qi',phase:.75,moving:false}},camera:{eye:[0,0,3],target:[0,0,0],zoom:1}}
test('逐相读取模型上实际显示的开关与阶段，避免串用瓣膜和呼吸',()=>{
 for(const [i,f] of frameGroups.heart.entries())for(const [j,name] of ['二尖瓣','三尖瓣','主动脉瓣','肺动脉瓣'].entries()){
   const scene=study('cardiac',j+4,f)
   const result=say('现在'+name+'是打开还是关闭？',scene)
   assert(result.text.includes(name+((i===0&&j<2||i===1&&j>=2)?'打开':'关闭')),result.text)
   assert(result.reference.url.startsWith('https:'))
   assert(say('现在是什么阶段',scene).text.includes(f.label))
   assert.match(say('现在是吸气还是呼气',scene).text,/请先/)
   scene.pose.beating=false
   assert.match(say('现在是什么阶段',scene).text,/原形/)
 }
 for(const frame of frameGroups.air){
   const s=study('pulmonary',25,frame)
   assert(say('请问现在是吸气还是呼气？',s).text.includes(frame.label))
   assert(say('当前画面是什么',s).text.includes(frame.label))
   s.pose.breathing=false
   assert.match(say('现在是什么阶段',s).text,/关闭/)
 }
 assert.match(say('现在二尖瓣是打开还是关闭',study('cardiac',5,frameGroups.heart[0])).text,/请先选中二尖瓣/)
})
test('气机图例与镜头方向分开澄清，沿用图例文字和出处',()=>{
 for(const f of frameGroups.qi){
   qi.layers.xray.phase=f.phase
   for(const q of ['现在是出还是入','图例指向哪个方向','当前画面是什么','现在是什么阶段']){
     const r=say(q,qi)
     assert(r.text.includes('「'+f.label+'」')&&r.text.includes(f.tip),r.text)
     assert.equal(r.reference.url,f.source.url)
   }
 }
 assert.match(say('现在是哪个方向',qi).text,/箭头.*镜头/)
 assert.match(say('镜头状态',qi).text,/正面.*图例/)
 for(const q of ['我现在胸口疼是什么阶段','我现在是吸气还是呼气','取消问当前阶段','给我用药','现在是什么阶段<script>'])assert.equal(sceneIntent(q),null,q)
})

test('定格、前后逐帧与播放开关只使用本机允许的动作，不拼接输入',()=>{
 const heart=study('cardiac',4,frameGroups.heart[1])
 for(const [q,id] of [['把二尖瓣停在充盈期','fill'],['请定格在等容阶段','closed'],['上一帧','fill'],['下一帧','closed'],['把呼吸停在呼气末','exhale'],['看看气机图例','rise']]){
   assert.equal(say(q,heart).action?.id,id,q)
 }
 assert.equal(say('把二尖瓣停在射血期',heart).action,null)
 assert.equal(say('把主动脉瓣停在射血期',heart).action.go.focus,6)
 assert.equal(say('继续播放瓣膜开合',heart).action.play,true)
 assert.equal(say('暂停气机演示',heart).action,undefined)
 assert.equal(say('定格到降',qi).action.id,'fall')
 assert(!say('定格到升',heart).action)
 for(const q of ['把气机停在射血期','把二尖瓣停在吸气末','不要把呼吸停在吸气末','把我心脏停在充盈期','看看气机图例并清空数据','定格到-1','定格到__proto__']){
   assert.equal(sceneIntent(q),null,q)
 }
})

test('动作对照只读，限定同一部件同一动图，保留来源与返回',()=>{
 const compare=(q,now,then)=>sceneReply(sceneIntent(q),now,null,null,then)
 const [fill,eject]=frameGroups.heart
 const a=study('cardiac',4,fill),b=study('cardiac',4,eject)
 const result=compare('和刚才相比有什么变化',b,a)
 assert.match(result.text,/刚才 充盈 · 二尖瓣打开\n提问时 射血 · 二尖瓣关闭/)
 assert.equal(result.reference,eject.source)
 assert.equal(result.action,undefined)
 assert.match(compare('充盈期和射血期有什么不同',a).text,/二尖瓣关闭/)
 assert.match(compare('比较上一帧',b,study('cardiac',5,fill)).text,/还没有/)
 assert.match(compare('比较上一帧',b,b).text,/都是/)
 assert.match(compare('比较升与吸气末',qi).text,/分开/)
 assert.match(compare('对比出和入',qi).text,/由内向外\n入 · 由外向内/)
 assert.match(compare('对比吸气末和呼气末',study('pulmonary',21,frameGroups.air[0])).text,/膈肌下降/)
 for(const q of ['比较出和入的治疗方法','我和刚才相比有什么变化','对比我的吸气末和呼气末','升降出入'])assert.notEqual(sceneIntent(q)?.op,'frameCompare')
})
