import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Triangle,Vector3,BufferGeometry,Float32BufferAttribute,Box3} from 'three'
import {fieldModel} from '../src/fieldModel.js'
import {fieldAxes,fieldFrame,fieldPlane,fieldProjection} from '../src/fieldPlanes.js'

function confirm(g,hit,frame,axis,parts){
 const {part,triangle,point}=hit,values=g.attributes.position.array,ids=g.index.array
 assert(parts.includes(part))
 assert(triangle*3>=part.start&&triangle*3<part.start+part.indices)
 const vertices=[0,1,2].map(j=>new Vector3().fromArray(values,3*ids[3*triangle+j]))
 const wanted=new Vector3().fromArray(point),other=new Vector3()
 if(hit.corner)assert(vertices.some(v=>v.equals(wanted)))
 else{
   new Triangle(...vertices).closestPointToPoint(wanted,other)
   assert(wanted.distanceTo(other)<1e-7,JSON.stringify([part.name,triangle,wanted,other]))
 }
 for(const plane of fieldAxes){
   const [u,v]=fieldProjection(frame,plane,point)
   assert(u>.055&&u<.945&&v>.055&&v<.945)
 }
 return fieldProjection(frame,axis,point)
}
const model=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
test('全身三视图逐项回投到源三角面，保持同一尺度和编号',()=>{
 const {geometry,items}=model
 let n=0
 for(const p of items){
   const parts=[p],frame=fieldFrame(parts)
   for(const axis of fieldAxes){
     const plot=fieldPlane(geometry,parts,frame,axis,48)
     const hit=plot.pick(.5,.5,1)
     assert(hit,p.name)
     const [u,v]=confirm(geometry,hit,frame,axis,parts)
     assert(plot.pick(u,v,.02))
     assert.equal(plot.pick(0,0,.03),undefined)
     assert.equal(plot.pick(NaN,.5),undefined)
     n++
   }
 }
 assert.equal(n,1304*3)
})
test('重叠时按观察方向选近面的实际点，投影顺序与左右镜像无关',()=>{
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute([
   -1,-1,-1, 1,-1,-1, 0,1,-1, -1,-1,1, 1,-1,1, 0,1,1
 ],3))
 g.setIndex([0,1,2,5,4,3])
 const parts=[-1,1].map((z,i)=>({start:3*i,indices:3,box:new Box3(new Vector3(-1,-1,z),new Vector3(1,1,z))}))
 const frame=fieldFrame(parts)
 for(const order of [parts,[parts[1],parts[0]]]){
   const near=fieldPlane(g,order,frame,fieldAxes[0]).pick(.5,.5)
   assert.equal(near.part,parts[1])
   assert.equal(near.point[2],1)
   assert.deepEqual(fieldProjection(frame,fieldAxes[1],near.point).slice(0,1),[.94])
   assert.equal(fieldProjection(frame,fieldAxes[2],near.point)[1],.94)
   confirm(g,near,frame,fieldAxes[0],order)
 }
})
test('腰髋组合两侧各三面，逐格抽样检查包围框和面编号',()=>{
 const {items,geometry}=model
 for(const side of ['l','r']){
   const parts=['Sciatic nerve','Piriformis muscle'].map(key=>items.find(p=>p.name===key+'.'+side))
   const frame=fieldFrame(parts),seen=new Set()
   for(const axis of fieldAxes){
     const plot=fieldPlane(geometry,parts,frame,axis,96)
     for(let k=0;k<96*96;k+=17){
       if(!plot.rgb[k*4+3])continue
       const u=(k%96+.5)/96,v=(Math.floor(k/96)+.5)/96
       const hit=plot.pick(u,v,.001)
       const [a,b]=confirm(geometry,hit,frame,axis,parts)
       seen.add(hit.part.name)
       assert(Math.max(Math.abs(a-u),Math.abs(b-v))<.51/96)
       assert(hit.point[0]*(side==='l'?1:-1)>0)
     }
   }
   assert.equal(seen.size,2)
 }
})
