import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {surfaceIndex,scanTrack} from '../tools/precision.js'
const nearest=surfaceIndex([-1,-1,0,1,-1,0,0,1,0],[0,1,2])
test('最近三角面区分法线内外与边界',()=>{
 for(const z of [-.004,0,.009])assert.equal(nearest(new Vector3(0,0,z)).mm,z*1000)
})
test('检测向外、向内和急弯，按采样点归并',()=>{
 const path={id:'test',route:'LU',marks:[{key:'LU1_L',at:0}]}
 const {issues,probes}=scanTrack(path,[[0,0,.009],[0,.01,-.01],[0,0,.002]],nearest)
 assert.ok(probes>3)
 assert.equal(new Set(issues.map(f=>f.kind)).size,3)
 assert.ok(issues.some(f=>f.key==='LU1_L'))
 assert.equal(issues.length,new Set(issues.map(f=>f.kind+f.at)).size)
})

import {layerData} from '../tools/precision-layers.mjs'
import {gunzipSync} from 'node:zlib'
test('两类解剖网格完整打包',()=>{
 const layers=layerData()
 for(const layer of Object.values(layers)){
   assert.equal(layer.parts.length,9)
   assert.equal(gunzipSync(Buffer.from(layer.data,'base64')).length,layer.parts.reduce((a,g)=>a+g.vertices*6+g.indices*4,0))
 }
})

import {mirrorPairs} from '../tools/precision.js'
import {collect} from '../tools/atlas-anchors.mjs'
test('镜像比较排除中线、保留实际交叉侧别并采用候选体表',()=>{
 const anchors=collect(),original=mirrorPairs(anchors)
 assert.equal(original.length,309)
 assert.equal(original.find(p=>p.id==='LI20').right,'LI20_R')
 const [x,y,z]=anchors.find(a=>a.key==='LU1_L').surface
 const pair=mirrorPairs(anchors,{LU1_R:{proposed:{position:[-x,y-.004,z]}}}).find(p=>p.id==='LU1')
 assert.ok(Math.abs(pair.delta[1]-4)<1e-6&&pair.flag)
 assert.equal(pair.delta[0],0)
})
