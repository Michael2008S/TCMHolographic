import assert from 'node:assert/strict'
import test from 'node:test'
import {cleanExhibit,exhibitTitle} from '../src/exhibits.js'
import {mechanism} from '../src/wheel.js'
const engine=mechanism()
for(const x of [0,1,-1])engine.register(x)
engine.sample(0)
engine.state.flow=1.32
engine.advance(.5,.5)
const saved={type:'land',id:15,eye:[3,14,39],target:[0,8.17,0],zoom:2,time:.5,sentence:0,water:engine.snapshot()}
test('保存山水的镜头、动力和解说句号，忽略语音、用户原话与自动连播',()=>{
 const clean=cleanExhibit({...saved,text:'隐私',auto:true,water:{...saved.water,log:'隐私'}})
 assert.deepEqual(clean,saved)
 assert.match(exhibitTitle(clean)[1],/水车/)
 engine.advance(1,.5);engine.restore(clean.water);engine.advance(.5,0)
 assert.deepEqual(engine.snapshot(),saved.water)
})
test('独立场景只接受有效镜头、景号、句子、预期的水车与水花结构',()=>{
 for(const change of [{id:21},{sentence:33},{id:0},{type:'unknown'},{eye:[0,0,4]},{zoom:8},{water:{...saved.water,flow:2}},{water:{...saved.water,hits:[]}}]){
   assert.throws(()=>cleanExhibit({...saved,...change}))
 }
})
