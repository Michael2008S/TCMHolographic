import test from 'node:test'
import assert from 'node:assert/strict'
import {profiles,pixelRatio,qualityController} from '../src/renderQuality.js'

test('render buffers respect both device dimensions and area budgets',()=>{
 for(const level of profiles){
  for(const [w,h] of [[390,844],[5120,2880],[25000,680]]){
   const r=pixelRatio(level,w,h,4,4096)
   assert(r>0&&r<=level.ratio)
   assert(w*r<=4096&&h*r<=4096)
   assert(w*h*r*r<=level.limit+.01)
  }
 }
 assert(pixelRatio(profiles[0],1440,900,1)<pixelRatio(profiles[2],1440,900,1))
})
test('adaptive quality ignores idle periods, reacts to sustained lag and recovers slowly',()=>{
 const q=qualityController({touch:true,preference:'invalid'})
 let now=0
 function frame(dt,count){for(let i=0;i<count;i++)q.sample(now+=dt)}
 assert.equal(q.mode,'auto')
 frame(510,40)
 assert.equal(q.profile.id,'high')
 frame(100,16)
 assert.equal(q.profile.id,'high')
 frame(100,17)
 assert.equal(q.profile.id,'smooth')
 frame(20,180)
 assert.equal(q.profile.id,'smooth')
 frame(20,210)
 assert.equal(q.profile.id,'high')
 q.select('ultra')
 frame(200,40)
 assert.equal(q.profile.id,'ultra')
 q.select('eco')
 frame(16,800)
 assert.equal(q.profile.id,'eco')
 q.reset();assert.equal(q.fps,null)
})
