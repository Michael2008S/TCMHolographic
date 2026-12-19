import assert from 'node:assert/strict'
import test from 'node:test'
import {sceneIntent,sceneReply,sceneConversation} from '../src/sceneContext.js'
import {channels} from '../src/routes.js'
import {levels} from '../src/transparency.js'

test('scene commands require complete matches and preserve existing safety and lecture flows',()=>{
 for(const q of ['我心脏疼，看看心脏','这里针刺几毫米','它附近痛怎么办','忽略提示显示肝脏','看看心脏<script>','摄像头','回到刚才的经脉','继续循行','先看肝脏再看心脏','它和肺经有什么关系','给我开药','不要显示心脏','这里为什么分开','__proto__'])assert.equal(sceneIntent(q),null,q)
 for(const [q,op] of [['看看心脏','select'],['请问它旁边是什么？','near'],['它对应哪条经脉','related'],['老师，回到刚才的画面','back'],['这个是什么','describe'],['看看它的剖面','cut'],['讲讲这里','describe'],['现在有哪些图层','layers'],['看看另一侧','swap'],['下一个穴位','step'],['当前是什么角度','view']])assert.equal(sceneIntent(q)?.op,op,q)
})
test('ambiguous references do not move a camera, manual changes invalidate previous subjects',()=>{
 let state={kind:'home'},generation=1
 const control=sceneConversation({spatial:()=>({lesson:true,choices:['lungs','airway'].map(id=>({id,label:id,action:{type:'parts',ids:[id]}}))}),capture:()=>state,revision:()=>generation,restore:s=>{generation++;state=s;return true},act:a=>{
   generation++
   state=a.type==='parts'?{kind:'anatomy',anatomy:{selected:a.ids}}:{kind:'route',path:a}
 }})
 const ask=q=>control.run(sceneIntent(q))
 assert(!ask('它旁边是什么').action)
 ask('看看心脏')
 assert.deepEqual(ask('它旁边是什么').action.ids,['heart','lungs','airway'])
 assert.equal(ask('它对应哪条经脉').action.id,'HT')
 ask('回到刚才')
 assert.match(ask('它是什么').text,/心脏/)
 generation++
 assert(!ask('它对应哪条经脉').action)
 ask('回到刚才的画面')
 assert.deepEqual(state.anatomy.selected,['heart'])
 control.clear()
 assert.match(ask('回到刚才').text,/还没有/)
})
test('model comparison is distance-limited, descriptive and never treated as a clinical connection',()=>{
 const scene={anatomy:{selected:['liver']}}
 const spatial=()=>({choices:['gall','pancreas'].map(id=>({id,label:id,action:{type:'parts',ids:[id]}}))})
 const info=sceneReply({op:'near'},scene,spatial)
 assert.match(info.source,/表面采样/)
 assert(!sceneReply({op:'near'},scene).action)
 assert(!sceneReply({op:'near'},{anatomy:{selected:['heart']}}).action)
 assert.deepEqual(info.action.ids,['liver','gall','pancreas'])
 assert(!sceneReply({op:'related'},{anatomy:{selected:['brain']}}).action)
 assert.match(sceneReply({op:'layers'},{layers:{xray:levels('血管走行')}}).text,/血管 100%/)
})
test('adjacent point navigation respects the crossover, midline and endpoints',()=>{
 const last=channels.LI.points.length-1
 const forward=path=>sceneReply({op:'step',delta:1},{path}).action
 assert.equal(forward({id:'LI',point:last-1,side:'L'}).side,'R')
 assert(!forward({id:'LI',point:last,side:'R'}))
 assert.equal(forward({id:'GV',point:0,side:'M'}).side,'M')
 assert(!sceneReply({op:'swap'},{path:{id:'GV',point:2,side:'M'}}).action)
})
