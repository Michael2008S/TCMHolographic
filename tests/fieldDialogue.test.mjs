import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {fieldModel,fieldName,oppositeField} from '../src/fieldModel.js'
import {fieldIntent,fieldRequest,planField,fieldLook,describeField} from '../src/fieldDialogue.js'
import {localPair} from '../src/fieldDepth.js'

const {items}=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
const start={...localPair(items,'wrist','L'),solo:true}
const plan=(s,state=start)=>planField(items,state,fieldIntent(s))
test('全身分层问答限定入口，切换视角与切换人体侧别分开处理',()=>{
 for(const [s,command] of [['全身分层，右手腕','右手腕'],['全身分層，腰髖，從右側看','腰髖，從右側看'],['Body layers: left hip','left hip']])assert.equal(fieldRequest(s),command)
 for(const s of ['左手腕','右手腕在哪里','全身分层，回退','全身分层，右手腕，未知动作','全身分层，左腰髋，只看其他',''])assert.equal(fieldRequest(s),undefined)
 for(const s of ['从右侧看','從右側看','from the right']){
   const act=fieldIntent(s)
   assert.equal(act.view,'right')
   assert.equal(plan(s).current.side,'L')
   assert.deepEqual(fieldLook(act.view,[0,0,1]),[-1,0,0])
 }
 for(const s of ['换到右侧，只看这两项，从背面看','換到右側，只看這兩項，從背面看','switch to the right, pair only, back view']){
   assert.deepEqual(fieldIntent(s),{side:'R',mode:'pair',view:'back'})
   assert.equal(plan(s).current.side,'R')
   assert.equal(plan(s).pin.side,'R')
 }
})
test('连续修改只用刚确认的对象，未知项、互斥要求和不完整换侧不执行',()=>{
 const hip=plan('左侧腰髋')
 const single=plan('换侧，只看青色',hip)
 assert.equal(single.current.name,'Piriformis muscle.r')
 assert.equal(single.pin,null)
 assert.deepEqual(plan('只看右梨状肌',single),single)
 assert.equal(plan('右边呢，只看两项',single),undefined)
 assert.equal(plan('只看神经',hip).current.name,'Sciatic nerve.l')
 assert.equal(plan('只看神经',{...hip,pin:start.current}),undefined)
 assert.equal(plan('换到右侧，单看青色',{...start,pin:{side:'L',name:'no match'}}),undefined)
 for(const q of ['不要换侧','换到左边，右边','换到右侧，换背景颜色','换侧，撤销','换侧，单看右侧未知部件','只看青色，单看金色','undo, swap sides','I want a diagnosis',null,'x'.repeat(141)])assert.equal(plan(q),undefined,q)
 assert.equal(hip.current.side,'L')
 assert.equal(start.current.side,'L')
})
test('逐一核对 1304 项的换侧和单看结果，单项追问不能泄露旧参照和旧选点',()=>{
 const pose={direction:[0,0,1]}
 for(const current of items){
   const state={current,solo:false}
   const other=oppositeField(items,current)
   assert.equal(plan('换侧',state)?.current,other)
   assert.equal(plan('单看',state).current,current)
   const mark={part:current===start.current?start.pin:start.current}
   const text=describeField(state,pose,null,mark,'point',s=>s,p=>fieldName(p,'zh-CN')).join(' ')
   assert(text.includes('ZA-'+current.id))
   assert.match(text,/还没有选点/)
   assert.equal(text.match(/ZA-/g).length,1)
 }
})
test('取景未覆盖、没有重叠与同一视线上的投影关系分开回答',()=>{
 const answer=plot=>describeField(start,{direction:[0,0,-1]},plot,null,'depth',s=>s,p=>fieldName(p,'zh-CN')).join(' ')
 assert.match(answer({hits:[0,42]}),/背面.*未同时采到/)
 assert.match(answer({hits:[24,42],overlap:0}),/没有采到投影重叠/)
 assert.match(answer({hits:[24,42],overlap:3,near:[1,2,0],sample:{near:1,marked:true,points:[{face:3},{face:9}]}}),
   /次序会变.*白圈处.*左月骨更靠近镜头.*面 3.*面 9.*不能据此/)
})

test('分层检索与单看逐项回查三语全名、来源号和 1230 个加侧名称',()=>{
 let sided=0
 for(const current of items){
   const state={current,solo:false}
   const cn=fieldName(current),tw=fieldName(current,'zh-Hant'),en=fieldName(current,'en')
   const terms=[cn,tw,current.id,'ZA - '+current.id,current.name,en,en.replace(/^(Left|Right) /,'$1 side ')]
   if(/^[左右]/.test(cn)){
     sided++
     terms.push(cn[0]+'侧'+cn.slice(1),cn[0]+'边的 '+cn.slice(1),tw[0]+'側的'+tw.slice(1))
     assert.equal(plan('只看'+(cn[0]==='左'?'右':'左')+'侧'+cn.slice(1),state),undefined)
   }
   for(const term of terms){
     const query=(/[a-z]/i.test(term)?'only ':'只看')+term
     const picked=plan(query,state)
     assert.equal(picked?.current,current,query)
     assert.equal(picked.solo,true)
     assert.equal(picked.pin,null)
   }
 }
 assert.equal(sided,1230)
 assert.equal(items.length,1304)
})
test('单看只在当前两项中查找，重名时要求来源号，别名与错侧不改选',()=>{
 const {current,pin}=start
 const same={...current,id:'1234',labels:['1234','za-1234',...current.labels.slice(2)]}
 const state={...start,pin:same}
 assert.equal(plan('只看左侧正中神经',state),undefined)
 assert.equal(plan('只看 ZA-1234',state).current,same)
 assert.equal(plan('单看左邊的月骨').current,pin)
 assert.equal(plan('只看右边的月骨'),undefined)
 assert.equal(plan('只看正中'),undefined)
 assert.equal(plan('只看ZA-'+current.id.slice(0,-1)),undefined)
 assert.equal(plan('取消参照').pin,null)
 assert.equal(plan('只看月骨',plan('取消参照')),undefined)
 assert.deepEqual(start,{current,pin,solo:true})
})

test('口语追问和连接词保留整句语义，有歧义时不先做半步',()=>{
 for(const [standard,...variants] of [
   ['这两个是什么','这两个叫什么','它们各自叫什么名字','這兩個分別叫什麼名字','What are these two called?'],
   ['谁在前面','哪个更靠前','這兩個哪一個更靠前','Which one is in front?'],
   ['换到左边，从背面看','换到左边，再从背面看','換到左側再從背面看','switch to the left, then from the back'],
   ['从右侧看','再从右侧看','從右側看','from the right'],
   ['换到右侧','再换到右侧','切換到右側','switch to the right']
 ]){
   assert(fieldIntent(standard))
   for(const q of variants)assert.deepEqual(fieldIntent(q),fieldIntent(standard),q)
 }
 const next=plan('右手腕')
 for(const q of ['换到左边，再','换到左边，再从背面看，再看不认识的东西','换到左边，右边','从右侧看，再从左边看','右边，左手腕','swap sides, then','right hip, and then','换到左边，它旁边是什么']){
   assert.equal(plan(q,next),undefined,q)
 }
 for(const q of ['它旁边是什么','它旁邊是什麼','What is beside it?']){
   assert.deepEqual(fieldIntent(q),{question:'nearby'})
   assert.deepEqual(plan(q,next),next)
 }
 assert.equal(next.current.side,'R')
})
