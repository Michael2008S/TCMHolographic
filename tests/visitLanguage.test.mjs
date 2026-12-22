import test from 'node:test'
import assert from 'node:assert/strict'
import {visitCaption} from '../src/journal.js'
import {describe} from '../src/visits.js'
import {plan} from './test-plan.mjs'

test('重读足迹按当前语言从同一个分镜生成标题，保留原阶段和本机记录',()=>{
 const scene={kind:'projection',plan:{steps:[{kind:'fork',id:'LU'},{kind:'fork',id:'LU',side:'R',hands:true}],index:0,t:.25}}
 const original=structuredClone(scene)
 const at='1 / 2 · 25%'
 assert.deepEqual(visitCaption(scene,null,'en'),['Scene','Wrist · Two paths',at])
 assert.deepEqual(visitCaption(scene,null,'zh-Hant'),['分鏡','腕後 · 拇指與食指',at])
 assert.deepEqual(visitCaption(scene,null,'zh-CN'),['分镜','腕后 · 拇指与食指',at])
 assert.deepEqual(visitCaption(scene,null,'zh-CN'),describe(scene,null))
 assert.deepEqual(scene,original)
 scene.plan.index=1
 assert.match(visitCaption(scene,null,'en')[1],/Right.*Wrist.*Hand bones/)
 const other={kind:'home',layers:{}}
 assert.deepEqual(visitCaption(other,null,'en'),describe(other,null))
})

test('足迹与语言入口改动均验证首页切换语言',()=>{
 for(const file of ['src/journal.js','src/languages.js']){
   const selected=plan('changed',[file])
   assert.equal(selected.mode,'changed')
   assert.deepEqual(selected.unmapped,[])
   assert(selected.keys.includes('v36/languages'))
 }
})
