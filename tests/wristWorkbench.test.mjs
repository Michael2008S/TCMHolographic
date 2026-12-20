import test from 'node:test'
import assert from 'node:assert/strict'
import {collect,reviewTracks} from '../tools/atlas-anchors.mjs'
import {wristOrigins} from '../tools/center-line.js'

test('独立复核支线与同侧主线共享原始或候选列缺锚点，不改原轨迹',()=>{
 const anchors=collect().filter(a=>a.route==='LU'),paths=reviewTracks(anchors)
 const edits=new Map(),position=[-.493,.152,.029]
 const notes={LU7_R:{proposed:{position}}}
 const original=wristOrigins(paths,anchors,notes,edits,true)
 const revised=wristOrigins(paths,anchors,notes,edits,false)
 assert.deepEqual(original.L,revised.L)
 assert(original.L[0]>0&&original.R[0]<0)
 const offset=anchors.find(a=>a.key==='LU7_R').overlayOffset
 assert.deepEqual(revised.R,position.map((v,i)=>v+offset[i]))
 assert.notDeepEqual(original.R,revised.R)
 assert.deepEqual(wristOrigins(paths,anchors,{},edits,false),original)
 assert.throws(()=>wristOrigins(paths.slice(1),anchors,notes,edits,false))
})
