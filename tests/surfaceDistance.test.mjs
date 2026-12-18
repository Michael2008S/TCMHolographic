import test from 'node:test'
import assert from 'node:assert/strict'
import {surfaceDistance} from '../src/surfaceDistance.js'

test('wave follows connected triangle edges around a bend, with no jump across empty space',()=>{
 const pos=[0,0,0,1,0,0,1,.05,0,1,1,0,1.05,1,0,0,1,0,0,1.05,0]
 const faces=[0,1,2,1,2,3,2,3,4,3,4,5,4,5,6]
 const d=surfaceDistance(pos,faces,[0,0,0])
 assert.equal(d[0],0)
 assert.equal(d[1],1)
 assert(d[5]>2.9&&d[5]<3.01)
 assert.deepEqual(d,surfaceDistance(pos,faces.toReversed(),[0,0,0]))
})
test('disconnected and degenerate components start at a finite offset',()=>{
 const d=surfaceDistance([0,0,0,1,0,0,1,1,0,5,0,0,5,1,0,5,1,0,8,0,0],[0,1,2,3,4,5],[0,0,0])
 assert.deepEqual([...d].slice(3),[5,6,6,8])
})
