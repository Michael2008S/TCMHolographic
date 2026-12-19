import test from 'node:test'
import assert from 'node:assert/strict'
import {oralModel} from '../src/oral-model.js'
import {channels,lipContour} from '../src/routes.js'
import raw from '../data/paths.json' with {type:'json'}
import {scanTrack,surfaceIndex} from '../tools/precision.js'
import {bodyBuffers} from '../tools/atlas-anchors.mjs'
import {CatmullRomCurve3,Vector3} from 'three'
test('口腔模型分层独立、双列牙冠、坐标有限',()=>{
 const {model,parts}=oralModel()
 assert.equal(parts.牙列.children.length,28)
 assert.equal(parts.口唇.children.length,2)
 model.traverse(o=>{if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))})
})
test('督脉显示曲线保留绑定点并通过加密复测，底图结构变化时停用拟合',()=>{
 const source=raw.routes.at(-1),side=channels.GV.sides[0],before=source.sides[0]
 assert.deepEqual(side.marks,before.marks)
 assert.equal(side.line.filter((p,i)=>p!==before.line[i]).length,2)
 for(const m of side.marks)assert.deepEqual(side.line[m.at],m.position)
 const buffers=bodyBuffers(),get=k=>Uint8Array.from(Buffer.from(buffers[k],'base64')).buffer
 const n=surfaceIndex(new Float32Array(get('positions')),new Uint16Array(get('indices')))
 assert.equal(scanTrack({marks:[]},before.line,n).issues.length,2)
 assert.deepEqual(scanTrack({marks:[]},side.line,n).issues,[])
 const c=new CatmullRomCurve3(side.line.map(p=>new Vector3(...p)))
 for(let i=0;i<=640;i++){
   const {mm}=n(c.getPoint((213+i/128)/218))
   assert.ok(mm>=0&&mm<=6)
 }
 const changed=structuredClone(source)
 changed.sides[0].line[215][1]+=.01
 assert.equal(lipContour(changed),changed)
})
