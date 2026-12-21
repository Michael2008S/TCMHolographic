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
