import test from 'node:test'
import assert from 'node:assert/strict'
import samples from '../data/addon-samples.json' with {type:'json'}
import {validatePack,parsePack,readPacks,changePack,storySteps} from '../src/extensionPacks.js'
import {storySheet} from '../src/storySheet.js'
import {breathPose} from '../src/flightScene.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {cardCopy} from '../src/mediaCard.js'
import {cleanExhibit} from '../src/exhibits.js'
import {channels} from '../src/routes.js'
const sample=kind=>structuredClone(samples.find(s=>s.kind===kind))
test('声明式扩展五种示例可往返，关闭后保留，移除后清空',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 for(const pack of samples){
   assert.deepEqual(parsePack(JSON.stringify(pack)),pack)
   changePack('install',pack.id,pack,storage)
   assert.throws(()=>changePack('install',pack.id,pack,storage))
 }
 assert.equal(readPacks(storage).length,5)
 for(const {id} of samples){
   changePack('toggle',id,null,storage)
   assert.equal(readPacks(storage).find(i=>i.pack.id===id).enabled,false)
   changePack('remove',id,null,storage)
 }
 assert.equal(data.size,0)
})
test('拒绝无效来源、可执行字段、模型退化、未知镜头、权限冒充与无效翻译',()=>{
 for(const changes of [{author:''},{license:'none'},{source:''},{api:2},{requires:'2.4'},{review:'approved'},{script:'x'},{id:'constructor'},{title:'<img>'},{data:{scenes:[{key:'organ:lungzz',seconds:10}]}}]){
   assert.throws(()=>validatePack({...sample('story'),...changes}))
 }
 for(const change of [{color:'url(http)'},{anchor:'user'},{vertices:[[0,0,NaN]]},{triangles:[[0,0,0]]},{triangles:[[0,1,9000]]}]){
   const m=sample('model')
   assert.throws(()=>validatePack({...m,data:{...m.data,...change}}))
 }
 const s=sample('story');s.data.scenes[0].note='<script>'
 assert.throws(()=>validatePack(s))
 const tr=sample('locale');tr.data.strings.special='x'
 assert.throws(()=>validatePack(tr))
 const color=sample('palette');color.data.accent='#111111'
 assert.throws(()=>validatePack(color))
 assert.throws(()=>parsePack('X'.repeat(600000)))
})
test('离线讲义固定逐镜出处，注释不进入播放器指令',()=>{
 const s=sample('story'),html=storySheet(s)
 assert(!html.includes('<script'))
 assert(html.includes('待专业复核'))
 assert(html.includes('BodyParts3D'))
 assert(html.includes('腕後'))
 assert(html.includes(s.data.scenes[0].note))
 assert(!JSON.stringify(storySteps(s)).includes('note'))
})
test('往返速度连续，漫游链接只保留公开字段，拒绝越界',()=>{
 for(const t of [0,.1,.3,.5,.7,.9,1])assert(Math.abs(breathPose(t).progress-breathPose(1-t).progress)<1e-8)
 assert.equal(breathPose(.5).progress,1)
 assert.equal(breathPose(1).progress,0)
 for(const id of ['left','right',...Object.keys(channels)]){
   const exhibit=cleanExhibit({type:'flight',id,x:.56,y:-.23,time:.456,outside:false})
   const {hash}=describeShare({exhibit})
   assert.equal(parseScene(hash).id,id)
   assert(!hash.includes('0.56'))
   assert.equal(parseScene(hash).time,.456)
   assert.match(cardCopy(hash).category,/漫游/)
 }
 assert.throws(()=>cleanExhibit({type:'flight',id:'test',x:0,y:0,time:.2,outside:true}))
})
