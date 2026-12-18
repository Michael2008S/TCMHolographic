import {test} from 'node:test'
import assert from 'node:assert/strict'
import {turnAnswer} from '../src/interlude.js'
test('插问按当前位置取证，不将肺经腕后支脉套到其他经脉',()=>{
 const lu={kind:'route',id:'LU'},ht={kind:'route',id:'HT'}
 const answer=turnAnswer('这里为什么分开？',lu)
 assert.equal(answer.action,'fork')
 assert.deepEqual(answer.list.map(e=>e.id),['R04','R05'])
 assert.equal(turnAnswer('这里为什么分开？',ht).action,undefined)
 assert.equal(turnAnswer('这里是什么',ht,'HT1').list[0].from,'HT1')
 assert.equal(turnAnswer('继续刚才的演示',lu).action,'resume')
 assert.equal(turnAnswer('给我治疗心悸',ht).action,undefined)
})
