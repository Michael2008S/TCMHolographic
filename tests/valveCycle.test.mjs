import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {heartGeometry} from './valveModel.mjs'
import {componentGeometry,disassembly} from '../src/disassembly.js'
import {organSurface} from '../src/organSurface.js'
import {prepareValve} from '../src/leafletMotion.js'
import {makeStudy,studyPieces} from '../src/detailAtlas.js'
import {valvePhase,valveFrames,valveSpecs,valveSource} from '../src/valveCycle.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {rhythm} from '../src/rhythm.js'
import {sceneCatalog,sceneLinks} from '../src/inspection.js'

test('心动周期两组瓣膜不同时打开，三个定格落在对应平台段',()=>{
 for(let i=0;i<1001;i++){
   const state=valvePhase(i/1000)
   assert.equal(state.inlet*state.outlet,0)
   for(const v of [state.inlet,state.outlet])assert(v>=0&&v<=1)
 }
 for(const [label,time] of valveFrames){
   const {cardiac}=rhythm(time)
   assert.deepEqual(valvePhase(cardiac),{label,inlet:Number(label==='充盈'),outlet:Number(label==='射血')})
 }
 assert.equal(valvePhase(-1).inlet,null)
 assert.equal(sceneLinks('motion/valves',sceneCatalog()).length,8)
})
const dist=(a,i,j)=>Math.hypot(a[3*i]-a[3*j],a[3*i+1]-a[3*j+1],a[3*i+2]-a[3*j+2])
test('四组 11 片的局部附着、变形和索引范围受检，恢复原形不改动共用心脏',()=>{
 const geo=heartGeometry(),before=geo.attributes.position.array.slice()
 const ids=[]
 for(const [i,p] of studyPieces('cardiac').entries())if(p.group==='瓣膜'){
   const mesh=new T.Mesh(componentGeometry(geo,p.items)),valve=prepareValve(mesh,p)
   const g=mesh.geometry,xyz=g.attributes.position.array,origin=xyz.slice(),faces=g.index.array
   assert(shotEvidence({kind:'detail',id:'cardiac.'+i}).some(r=>r.url===valveSource.url))
   assert.deepEqual(valve.hinges.map(h=>h.source),valveSpecs[p.label].ids)
   assert.notEqual(xyz.buffer,geo.attributes.position.array.buffer)
   assert.equal(faces.length,p.items.reduce((n,s)=>n+s.count,0))
   assert(faces.every(j=>j<g.attributes.position.count))
   for(const amount of [0,.25,.5,.75,1]){
     valve.apply(amount)
     assert(xyz.every(Number.isFinite)&&g.attributes.normal.array.every(Number.isFinite))
     for(let j=0;j<faces.length;j++){
       const k=j-j%3+(j+1)%3
       const old=dist(origin,faces[j],faces[k])
       if(old<.0001)continue
       const ratio=dist(xyz,faces[j],faces[k])/old
       assert(ratio>.63&&ratio<1.8,p.label+' 边长变化越界 '+ratio)
     }
   }
   const opened=xyz.slice()
   valve.apply(0)
   let n=0
   for(const {source,fixed,vertices,axis} of valve.hinges){
     ids.push(source)
     assert(fixed>=Math.floor(vertices*.10)&&fixed<vertices*.75)
     assert(Math.abs(axis.length()-1)<1e-6)
     let max=0,still=0
     for(let j=0;j<vertices;j++){
       const k=3*(n+j)
       const d=Math.hypot(xyz[k]-opened[k],xyz[k+1]-opened[k+1],xyz[k+2]-opened[k+2])
       if(!d)still++
       max=Math.max(max,d)
     }
     assert(still>=fixed&&max>.001&&max<.014,source+' '+max)
     n+=vertices
   }
   valve.apply(null)
   assert.deepEqual(xyz,origin)
   assert.deepEqual(geo.attributes.position.array,before)
 }
 assert.equal(new Set(ids).size,11)
})
test('瓣膜的引线在每个阶段跟随同一顶点，射线仍能命中活动表面',()=>{
 const geo=heartGeometry()
 const heart=new T.Mesh(geo,organSurface('heart','#ee817c',new T.Vector4(),geo.boundingBox))
 const scene=new T.Scene(),plate=disassembly(scene,{heart})
 for(const i of [4,5,6,7]){
   const state=makeStudy('cardiac','L',i,i)
   plate.update(state,false)
   const mesh=plate.meshes[i],index=mesh.userData.surfaceIndex
   for(const t of [-1,.24,.47,.71]){
     plate.motion(0,0,-1,t)
     scene.updateMatrixWorld()
     const actual=plate.anchor(),xyz=mesh.geometry.attributes.position
     assert(actual.distanceTo(new T.Vector3().fromBufferAttribute(xyz,index))<1e-8)
     const [a,b,c]=mesh.geometry.index.array.slice(0,3)
     const point=j=>new T.Vector3().fromBufferAttribute(xyz,j)
     const triangle=new T.Triangle(point(a),point(b),point(c))
     const normal=triangle.getNormal(new T.Vector3())
     const target=triangle.getMidpoint(new T.Vector3())
     const ray=new T.Raycaster(target.addScaledVector(normal,.01),normal.negate())
     assert.equal(plate.hit(ray),i)
   }
 }
 plate.update(null)
 assert.equal(plate.anchor(),undefined)
})
