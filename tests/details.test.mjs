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

import {skinDetail,localSurface} from '../src/surface.js'
import {BufferGeometry,BufferAttribute} from 'three'
test('局部细分保留原始坐标，四区双侧均有精细面与源线框',()=>{
 const b=bodyBuffers(),get=k=>Uint8Array.from(Buffer.from(b[k],'base64')).buffer
 const source=new BufferGeometry()
 source.setAttribute('position',new BufferAttribute(new Float32Array(get('positions')),3))
 source.setIndex(new BufferAttribute(new Uint16Array(get('indices')),1))
 source.computeVertexNormals()
 const detail=skinDetail(source)
 assert.ok(detail.index.count>source.index.count*4)
 assert.deepEqual(detail.attributes.position.array.slice(0,source.attributes.position.array.length),source.attributes.position.array)
 for(const name of ['耳廓','手指','足趾','踝部'])for(const side of ['L','R']){
   const {parts,span}=localSurface(source,name,side)
   assert.ok(span>0&&span<500)
   assert.ok(parts.精细表面.geometry.attributes.position.count>parts.原始线框.geometry.attributes.position.count*3)
 }
})

import {resolveReference,validateLibrary} from '../tools/reference-library.js'
test('三维标志按三角面重建，拒绝过期底图、重复和无效权重',()=>{
 const mesh={geometry:new BufferGeometry(),userData:{}}
 mesh.geometry.setAttribute('position',new BufferAttribute(new Float32Array([0,0,0,1,0,0,0,1,0]),3))
 mesh.geometry.setIndex([0,1,2])
 const item={id:'a',layer:'body',kind:'表面',name:'示例',basis:'测试',face:0,weights:[.5,.25,.25]}
 const data={version:1,stamp:'a',items:[item]}
 assert.equal(validateLibrary(data,'a').length,1)
 assert.deepEqual(resolveReference(item,mesh).point.toArray(),[.25,.25,0])
 assert.throws(()=>validateLibrary(data,'b'))
 assert.throws(()=>validateLibrary({...data,items:[item,item]},'a'))
 assert.throws(()=>resolveReference({...item,weights:[0,0,0]},mesh))
})

import {association} from '../tools/reference-links.js'
const ref=(kind,x)=>({item:{kind,basis:'测试',layer:'bones'},result:{point:new Vector3(x,0,0)}})
test('骨性关联和肌腱线段使用最近点，拒绝跨侧、缺依据及重合端点',()=>{
 const a={surface:[.15,.003,0],side:'L'}
 const b=ref('骨性',.15),left=ref('肌腱参照',.1),right=ref('肌腱参照',.2)
 assert.equal(association(a,[b]).mm,3)
 assert.equal(association(a,[left,right]).mm,3)
 assert.throws(()=>association(a,[ref('骨性',-.1)]))
 assert.throws(()=>association(a,[left,left]))
 b.item.basis=''
 assert.throws(()=>association(a,[b]))
})
