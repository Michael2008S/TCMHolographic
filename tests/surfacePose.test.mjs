import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {heartGeometry} from './valveModel.mjs'
import {organSurface} from '../src/organSurface.js'
import {surfaceHit,surfaceWarp} from '../src/surfacePose.js'
import {sampleSurface} from '../src/spatial.js'

const blank=new T.Vector4(0,0,0,-1)
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const box=(p,q)=>new T.Box3(vec(...p),vec(...q))

test('只点选显形顶面，切面遮挡后可以命中另一部件，源缓冲保持不变',()=>{
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute([-.1,.3,0,.1,.3,0,0,.3,.1],3))
 geometry.setIndex([0,1,2])
 geometry.computeBoundingBox()
 const make=id=>new T.Mesh(geometry,organSurface(id,'#eeac3e',blank,box([-.1,.1,0],[.1,.3,.1])))
 const active=make('diaphragm'),still=make('lungs')
 still.position.y=-.015
 const ray=new T.Raycaster(vec(0,1,.05),vec(0,-1,0))
 const near=plane=>surfaceHit(ray,[still,active],plane)
 for(const t of [1,.6,0,-1,.8,1,0]){
   active.material.uniforms.motion.value.x=t
   const hit=near(blank)
   assert.equal(hit.object,active)
   assert.equal(hit.faceIndex,0)
   assert(Math.abs(hit.point.y-(.3-.006*Math.max(0,t)))<1e-7)
   assert.equal(near(new T.Vector4(0,1,0,-.29)).object,still)
   assert.equal(near(new T.Vector4(0,1,0,-.25)),undefined)
   assert.equal(sampleSurface(active,{displayed:false})[0].y,geometry.attributes.position.getY(0))
   assert.equal(geometry.attributes.position.getY(0),Math.fround(.3))
 }
 active.visible=false
 assert.equal(near(blank).object,still)
})

test('心脏局部扭转可命中原外接盒之外的顶点附近，先变形再按切面过滤',()=>{
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([.05,0,0,.04,0,0,.05,.01,0],3))
 g.setIndex([0,1,2])
 g.computeBoundingBox()
 const mesh=new T.Mesh(g,organSurface('heart','#b04233',blank,box([-.05,0,0],[.05,.14,0])))
 const ray=new T.Raycaster(vec(.048,.002,.1),vec(0,0,-1))
 mesh.material.uniforms.motion.value.y=1
 const picked=surfaceHit(ray,[mesh],blank)
 assert(picked.point.z>.003&&picked.point.z<.0035)
 assert.equal(g.boundingBox.max.z,0)
 mesh.material.uniforms.section.value=new T.Vector4(0,0,1,-.003)
 assert.equal(sampleSurface(mesh,{cut:true}).length,1)
 mesh.material.uniforms.motion.value.y=0
 assert.equal(surfaceHit(ray,[mesh],blank).point.z,0)
 assert.equal(sampleSurface(mesh,{cut:true}).length,3)
})

test('两套真实表面逐时相取样与求交，同一原索引可恢复，静态课件不二次变形',()=>{
 for(const id of ['heart','diaphragm']){
   const g=heartGeometry(id),original=g.attributes.position.array.slice()
   const mesh=new T.Mesh(g,organSurface(id,'#e78342',blank,g.boundingBox))
   const group=new T.Group()
   group.add(mesh)
   group.rotation.y=.15
   mesh.position.set(.01,-.008,.02)
   mesh.scale.set(.885,.925,.9)
   mesh.rotation.z=.055
   const initial=sampleSurface(mesh)
   for(const t of [1,.4,0,.7,1,-1]){
     mesh.material.uniforms.motion.value.set(t,t)
     const warp=surfaceWarp(mesh)
     const rest=[],display=sampleSurface(mesh,{rest})
     assert.equal(!!warp,t>0)
     assert.equal(rest.length,display.length)
     let moved=0
     for(const [i,p] of rest.entries()){
       const v=p.clone()
       if(warp)warp(v)
       if(display[i].distanceTo(initial[i])>1e-7)moved++
       assert(display[i].distanceTo(v.applyMatrix4(mesh.matrixWorld))<1e-10)
     }
     assert(t>0?moved>100:moved===0)
     const target=display.find((p,i)=>t<=0||p.distanceTo(initial[i])>.001)
     const ray=new T.Raycaster(target.clone().add(vec(0,0,1)),vec(0,0,-1))
     const hit=surfaceHit(ray,[mesh],blank)
     assert(hit&&hit.object===mesh)
     const face=hit.faceIndex
     const verts=[0,1,2].map(offset=>{
       const v=vec().fromBufferAttribute(g.attributes.position,g.index.array[3*face+offset])
       if(warp)warp(v)
       return v.applyMatrix4(mesh.matrixWorld)
     })
     const tri=new T.Triangle(...verts)
     assert(tri.closestPointToPoint(hit.point,vec()).distanceTo(hit.point)<1e-6)
   }
   assert.deepEqual(g.attributes.position.array,original)
 }
})
