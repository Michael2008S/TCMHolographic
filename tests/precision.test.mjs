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

import {smoothLocal} from '../tools/precision.js'
test('局部平滑只修改可编辑点，锁定原穴位和手工候选',()=>{
 const line=[0,1,2,3,4,5,6].map(i=>[.1+i*.005,i%2?.003:0,0])
 const path={id:'A',marks:[{at:1}],route:'LU'},edits=new Map([['A/3',{}]])
 const original=structuredClone(line)
 const r=smoothLocal(path,line,3,3,.5,edits,nearest)
 assert.ok(r.candidates.length>0&&r.after<=r.before)
 assert.ok(r.candidates.every(p=>![0,1,3,6].includes(p.at)))
 assert.deepEqual(line,original)
 assert.equal(edits.size,1)
 assert.throws(()=>smoothLocal(path,line,2,55,.5,edits,nearest))
})

import {reviewTracks,bodyBuffers} from '../tools/atlas-anchors.mjs'
import {attachDraft,base} from '../tools/center-draft.mjs'
import {modelId} from '../tools/atlas-anchors.mjs'
import {revisedLine} from '../tools/center-line.js'
test('原始肺经平滑可回读，保留受限显示偏移并拒绝越界',()=>{
 const anchors=collect(),path=reviewTracks(anchors)[0],b=bodyBuffers()
 const buf=k=>Uint8Array.from(Buffer.from(b[k],'base64')).buffer
 const index=surfaceIndex(new Float32Array(buf('positions')),new Uint16Array(buf('indices')))
 const {candidates,before,after}=smoothLocal(path,path.line,1,3,.5,new Map(),index)
 assert.ok(candidates.length&&before>=after)
 const report={anchors,tasks:[]},data={version:1,modelId,base,notes:{},samples:candidates}
 attachDraft(report,data)
 const line=revisedLine(path,anchors,{},new Map(report.samples.map(s=>[s.track+'/'+s.at,s])))
 const s=candidates[0]
 assert.deepEqual(line[s.at],s.position.map((v,i)=>v+s.offset[i]))
 assert.throws(()=>attachDraft(report,{...data,samples:[{...s,offset:[.02,0,0]}]}))
})

import {rankFindings,paintHeat} from '../tools/precision-heat.js'
import {limits} from '../tools/precision.js'
import {Mesh,MeshStandardMaterial,BufferGeometry,Float32BufferAttribute} from 'three'
test('局部热度排序、距离衰减、颜色恢复',()=>{
 const issues=[0,.001,.1].map(x=>({position:[x,0,0],kind:'急弯',value:80}))
 const list=rankFindings({issues,mirror:[],limits},[])
 assert.ok(list[0].score>list[2].score)
 assert.equal(list[2].position[0],.1)
 const geo=new BufferGeometry().setAttribute('position',new Float32BufferAttribute([0,0,0,.5,0,0],3))
 const body=new Mesh(geo,new MeshStandardMaterial())
 paintHeat(body,list)
 assert.ok(geo.attributes.color.getX(0)>geo.attributes.color.getX(1))
 paintHeat(body,null)
 assert.equal(body.material.vertexColors,false)
 assert.equal(geo.attributes.color,undefined)
})
