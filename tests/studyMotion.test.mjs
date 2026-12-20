import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {makeStudy} from '../src/detailAtlas.js'
import {studyRhythm,breathingMotion} from '../src/studyMotion.js'
import {rhythm} from '../src/rhythm.js'

test('精细观察按可见结构显示节律，单看胸椎、腕部和普通拆解保持静止',()=>{
 for(const [study,index,solo,scope] of [
   ['wrist',54,-1,''],['cage',1,-1,'air'],['cage',32,32,''],['pulmonary',19,-1,'both'],
   ['pulmonary',19,19,'air'],['pulmonary',22,-1,'air'],['pulmonary',18,18,'both']
 ])assert.equal(studyRhythm(makeStudy(study,'L',index,solo)),scope)
 assert.equal(studyRhythm(null),'')
 assert.equal(studyRhythm({spread:33}),'')
})
test('分叶共享肺尖参照，膈顶与肋骨前端反向，胸椎不动，往返不累加漂移',()=>{
 const pieces=['lungLobes','lungLobes','diaphragm','ribs','spine','heart','airway'].map(id=>({id}))
 const meshes=pieces.map(({id})=>{
   const m=new T.Object3D()
   m.geometry={boundingBox:new T.Box3(new T.Vector3(-.1,.2,-.04),new T.Vector3(.1,.5,.08))}
   m.material={uniforms:{motion:{value:new T.Vector2(-1,-1)}}}
   return m
 })
 const [first,second,dome,rib,spine,heart,airway]=meshes
 const play=breathingMotion(pieces,meshes)
 const pos=(m,x,y,z)=>m.localToWorld(new T.Vector3(x,y,z))
 const identity=new T.Matrix4()
 for(let i=0;i<100;i++){
   const {breath,beat}=rhythm(i*.048)
   play(breath,beat,breath)
 }
 play(1,0,1)
 assert(pos(first,.07,.34,0).distanceTo(pos(second,.07,.34,0))<1e-12)
 assert.equal(pos(first,0,.5,0).y,.5)
 assert(pos(first,.07,.34,0).x>.07&&pos(first,.07,.34,0).y<.34)
 assert(pos(dome,0,.48,0).y<.48)
 assert(pos(rib,0,.40,.06).y>.40)
 assert.equal(pos(spine,0,.40,.06).y,.40)
 assert.equal(airway.material.uniforms.motion.value.x,1)
 assert.equal(heart.scale.x,1)
 play(0,.8,-1)
 assert(heart.scale.x<1)
 assert.equal(airway.material.uniforms.motion.value.x,-1)
 play(0,0,-1)
 for(const mesh of meshes){
   mesh.updateMatrix()
   assert(mesh.matrix.equals(identity))
 }
})
