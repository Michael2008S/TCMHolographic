import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Vector3,Matrix4,Quaternion,Euler} from 'three'
import {fieldModel} from '../src/fieldModel.js'
import {fitCenters,bonePairs,localBones,fitBone,boneImages} from '../src/boneFit.js'
import {heartGeometry} from './valveModel.mjs'

const model=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
const v=(...xyz)=>new Vector3(...xyz)
const source=[v(.1,.2,.3),v(.1,.4,.1),v(.03,.16,.09),v(.4,-.1,.2),v(.1,.1,.6)]
const copy=a=>a.map(p=>p.clone())
test('独立平移、统一比例与旋转的已知解，半周、反射及异常输入',()=>{
 for(const scale of [.04,1,1.66,7])for(const angles of [[0,0,0],[0,Math.PI,0],[.3,.4,1.1],[1.1,-1.3,.01]]){
   const rotation=new Quaternion().setFromEuler(new Euler(...angles))
   const transform=new Matrix4().compose(v(-.04,2,-.41),rotation,v(scale,scale,scale))
   const target=copy(source).map(p=>p.applyMatrix4(transform))
   const estimated=fitCenters(source,target)
   assert(Math.abs(Math.cbrt(estimated.determinant())-scale)<1e-9)
   for(const [i,p] of source.entries())assert(p.clone().applyMatrix4(estimated).distanceTo(target[i])<1e-9)
 }
 const mirror=source.map(p=>v(-p.x,p.y,p.z))
 const estimated=fitCenters(source,mirror)
 assert(estimated.determinant()>0)
 assert(source.some((p,i)=>p.clone().applyMatrix4(estimated).distanceTo(mirror[i])>.001))
 const line=[1,2,3,4,5].map(n=>v(n,n,0))
 assert.throws(()=>fitCenters(line,source))
 assert.throws(()=>fitCenters(source.slice(1),source))
 assert.throws(()=>fitCenters(source,source.map(()=>v(0,0,0))))
 assert.throws(()=>fitCenters(source,[v(NaN,1,0),...source.slice(1)]))
})
test('同名骨须明确对应，缺失、同侧重名、侧别冲突时拒绝',()=>{
 const {items}=model
 assert.throws(()=>bonePairs(items,'arms','R'))
 assert.throws(()=>bonePairs(items,'hands',''))
 const [first]=bonePairs(items,'hands','L')
 assert.throws(()=>bonePairs(items.filter(p=>p!==first.field),'hands','L'))
 assert.throws(()=>bonePairs([...items,first.field],'hands','L'))
 const flipped=heartGeometry('hands')
 flipped.scale(-1,1,1)
 assert.throws(()=>localBones(model,flipped,'hands','L'),/Wrong side/)
})
test('每块骨从自己的拟合中移除，四组独立求解，保留原坐标和对应编号',()=>{
 const chosen=new Set(),course=new Set()
 const original=model.geometry.attributes.position.array.slice()
 for(const id of ['hands','feet'])for(const side of ['L','R']){
   const atlas=heartGeometry(id),before=atlas.attributes.position.array.slice()
   const rows=localBones(model,atlas,id,side)
   assert.equal(rows.length,id==='hands'?13:12)
   const full=fitBone(model,rows,0,false)
   for(const [i,{field,goal}] of rows.entries()){
     const fit=fitBone(model,rows,i)
     assert.equal(fit.field.side,side)
     assert.match(fit.course.source,/^FJ\d+$/)
     assert.match(fit.course.fma,/^FMA\d+$/)
     assert.equal(fit.controls,rows.length-1)
     assert(fit.error>0&&fit.rms>0&&fit.matrix.determinant()>0)
     assert(fit.span>0&&Number.isFinite(fit.error/fit.span))
     const alt=rows.map((p,j)=>j===i?{...p,goal:{...goal,center:goal.center.clone().addScalar(.25)}}:p)
     const changed=fitBone(model,alt,i)
     assert.deepEqual(changed.matrix.elements,fit.matrix.elements)
     assert(changed.error>fit.error)
     const included=fitBone(model,rows,i,false)
     assert.equal(included.controls,rows.length)
     assert.deepEqual(included.matrix.elements,full.matrix.elements)
     assert(included.error<=fit.error+1e-9)
     chosen.add(field.id);course.add(fit.course.source)
     for(const axis of [0,1,2]){
       const {size,field,course}=boneImages(fit,axis,100)
       for(const pixels of [field,course]){
         let visible=0
         for(let i=3;i<pixels.length;i+=4)if(pixels[i]){
           visible++
           const k=(i-3)/4
           assert(k%size>0&&k%size<size-1&&k>=size&&k<size*(size-1))
         }
         assert(visible>15,fit.course.name)
       }
     }
   }
   assert.deepEqual(atlas.attributes.position.array,before)
 }
 assert.equal(chosen.size,50);assert.equal(course.size,50)
 assert.deepEqual(model.geometry.attributes.position.array,original)
})
