import test from 'node:test'
import assert from 'node:assert/strict'
import {choices,direct} from '../src/director.js'
import {channels} from '../src/routes.js'
test('镜头只操作已知图层，越界回复回退，未匹配的请求不交给动作模型',async()=>{
 for(const q of ['胸痛看看心脏','给我开处方','显示手骨<script>','__proto__','关闭电脑']){
   assert.equal(await direct(q,()=>assert.fail()),null)
 }
 for(const r of Object.values(channels).slice(0,12)){
   assert.equal(choices('演示'+r.name)[0].id,r.id)
 }
 assert.deepEqual(await direct('看看心脏',async()=>'<script>'),{index:0,mode:'offline'})
 assert.deepEqual(await direct('看看心脏',async()=>'斜侧观察心脏'),{index:1,mode:'generated'})
 assert(choices('看看心脏').every(a=>a.op==='organ'&&a.ids.join()==='heart'))
 assert.equal(choices('加上手骨')[0].op,'add')
})
