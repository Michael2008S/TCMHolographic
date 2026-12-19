import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bodyBuffers} from '../tools/atlas-anchors.mjs'
import {fitMouth} from '../src/oral-fit.js'
test('oral references map to Body and gum candidate round trips',()=>{
 const {positions,indices}=bodyBuffers(),body=new T.BufferGeometry()
 const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
 body.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(positions)),3))
 body.setIndex(new T.BufferAttribute(new Uint16Array(decode(indices)),1))
 const f=fitMouth(body)
 for(const [local,target] of [[[0,14,25],f.upper],[[0,-25,-2],f.lower]]){
   assert.ok(new T.Vector3(...local).applyMatrix4(f.matrix).distanceTo(target)<1e-7)
 }
 assert.ok(f.parts.全身口周网格.geometry.index.count>0)
 assert.ok(f.candidate.clone().applyMatrix4(f.matrix.clone().invert()).distanceTo(f.parts.龈交候选.position)<1e-6)
 assert.ok(f.candidate.z<f.upper.z)
 body.translate(.01,0,0)
 assert.throws(()=>fitMouth(body))
})
