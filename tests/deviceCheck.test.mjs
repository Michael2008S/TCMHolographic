import test from 'node:test'
import assert from 'node:assert/strict'
import {intervalCheck,duration,grades} from '../src/deviceCheck.js'
import {profiles} from '../src/renderQuality.js'
test('只算满三十秒的主图连续绘制，不把第一帧算作完整间隔',()=>{
 assert.deepEqual(grades,profiles.map(v=>v.id))
 for(const fps of [4,17,24,30,45,60,120]){
   const sample=intervalCheck()
   for(let frame=0;frame<30*fps;frame++){
     const v=sample(380+frame*1000/fps)
     assert(v.remaining>=1&&v.remaining<=30&&!v.fps)
   }
   assert.deepEqual(sample(380+duration),{fps,frames:30*fps,ms:30000})
 }
 for(const stamp of [NaN,Infinity,1601,100,0,-1]){
   const sample=intervalCheck()
   sample(100)
   assert(sample(stamp).stopped)
 }
})
