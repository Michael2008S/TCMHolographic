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
