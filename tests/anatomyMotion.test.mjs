import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {heartGeometry} from './valveModel.mjs'
import {componentGeometry} from '../src/disassembly.js'
import {prepareDome} from '../src/domeMotion.js'
import {cardiacMotion} from '../src/leafletMotion.js'
import {planeSamples,planeLayout} from '../src/viewPlanes.js'
import {motionCue} from '../src/motionCue.js'
import {studyPieces} from '../src/detailAtlas.js'

test('真实膈肌网格保留低位带，顶点随高度平滑移动，独立缓冲与法线可恢复',()=>{
 const source=heartGeometry('diaphragm'),piece=studyPieces('cage')[31]
 const mesh=new T.Mesh(componentGeometry(source,piece.items))
 const src=source.attributes.position,copy=src.array.slice()
 const perform=prepareDome(mesh)
 const {position,normal}=mesh.geometry.attributes,box=mesh.geometry.boundingBox
 const h=box.max.y-box.min.y
 assert.notEqual(position.array.buffer,src.array.buffer)
 let held=0,moving=0
 for(const t of [0,.37,.88,1]){
   perform(t)
   for(let i=0;i<src.count;i++){
     const d=src.getY(i)-position.getY(i)
     assert(d>=0&&d<=h*.11*t)
     assert.equal(src.getX(i),position.getX(i))
     assert.equal(src.getZ(i),position.getZ(i))
     if(src.getY(i)<box.min.y+.16*h){assert.equal(d,0);held++}
     if(t&&src.getY(i)>box.min.y+.95*h){assert(d>h*.098*t);moving++}
     assert(Number.isFinite(normal.getY(i)))
   }
 }
 assert(held&&moving)
 const first=position.array.slice()
 for(let i=0;i<10;i++){perform(.11);perform(1)}
 assert.deepEqual(position.array,first)
 const scene={id:'cage',focus:0,side:'L',solo:false}
 const read=()=>planeSamples(scene,{plate:{study:'cage',focus:0,pieces:[piece],solo:-1},side:'L',meshes:[mesh]})
 const tracks=read().selected
 assert.equal(tracks.points.length,tracks.rest.length)
 assert(tracks.points.every((p,j)=>p.y<=tracks.rest[j].y))
 assert(planeLayout(read()).every(p=>p.rest.length===p.selected.length))
 perform(0)
 assert.equal(read().selected.rest,undefined)
 assert.deepEqual(position.array,copy)
 assert.deepEqual(src.array,copy)
 assert.deepEqual(normal.array,source.attributes.normal.array)
})
test('心房、心室、血管和四组瓣叶共用空间变换，单独看瓣叶与停止后无漂移',()=>{
 const geo=heartGeometry(),pieces=studyPieces('cardiac')
 const meshes=pieces.map(p=>new T.Mesh(componentGeometry(geo,p.items)))
 const act=cardiacMotion(pieces,meshes)
 const identity=new T.Matrix4()
 for(const q of [.12,.4,1]){
   act(0,q,0,.24)
   for(const m of meshes){
     m.updateMatrix()
     assert(m.matrix.equals(meshes[0].matrix))
     assert(m.matrix.determinant()<1&&m.matrix.determinant()>.8)
   }
 }
 for(const [i,m] of meshes.entries())m.visible=i===4
 act(0,1,0,.24)
 meshes[4].updateMatrix()
 assert(meshes[4].matrix.equals(identity))
 act(0,1,0,-1)
 for(const mesh of meshes){
   mesh.updateMatrix()
   assert(mesh.matrix.equals(identity))
   if(mesh.userData.restPosition)assert.deepEqual(mesh.geometry.attributes.position.array,mesh.userData.restPosition)
 }
})
test('每个部件都有本阶段的观察提示，简繁英文可读',()=>{
 for(const id of ['cage','pulmonary','cardiac'])for(const piece of studyPieces(id)){
   for(const phase of id==='cardiac'?['射血','充盈','等容']:['吸气末','呼气末']){
     assert.match(motionCue(piece,phase,'zh-Hant'),/\p{Script=Han}/u)
     assert.doesNotMatch(motionCue(piece,phase,'en'),/\p{Script=Han}/u)
     assert(motionCue(piece,phase,'en').length>25)
   }
 }
})
