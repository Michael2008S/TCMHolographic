import {test} from 'node:test'
import assert from 'node:assert/strict'
import {configureSymbol,cycle} from '../src/theory.js'
test('联动式每次先走五行相生，再走五行相克，切换意象时尊重减少动态偏好',()=>{
 const state={}
 configureSymbol(state,'combined',true)
 assert.equal(state.moving,false)
 const path=[]
 for(let i=0;i<10;i++){
   const {index,kind,pair,next,ring,yin,qi}=cycle(state.symbol,i/10)
   assert.equal(index,i%5)
   assert.equal(kind,Number(i>=5))
   assert.equal(next,(i+1+kind)%5)
   assert(yin&&ring&&qi)
   path.push(pair.first[1]+pair.verb+pair.last[1])
 }
 assert.equal(path.join(' '),'木生火 火生土 土生金 金生水 水生木 木克土 火克金 土克水 金克木 水克火')
 assert(!cycle('duality',.5).ring)
 assert(!cycle('vitality',.4).yin)
})
