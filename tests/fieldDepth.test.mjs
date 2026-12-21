import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {OrthographicCamera,Matrix4,Vector3,Triangle} from 'three'
import {fieldModel} from '../src/fieldModel.js'
import {localPair,localKind,localWindow,flipPair,pairProjection,viewDirection} from '../src/fieldDepth.js'

const {items,geometry}=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
function camera({point,span},dir,aspect=1){
 const cam=new OrthographicCamera(-aspect,aspect,1,-1,.01,16)
 const target=new Vector3(...point)
 cam.position.copy(target).addScaledVector(dir.clone().normalize(),3)
 cam.zoom=1.85*Math.min(1,aspect)/span
 cam.updateProjectionMatrix()
 cam.lookAt(target);cam.updateMatrixWorld()
 return {matrix:new Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),aspect}
}
test('同一项刚固定时一起换侧，无对应端则整组保留',()=>{
 const {current,pin}=localPair(items,'hip','L')
 const flipped=flipPair(items,current,current)
 assert.equal(flipped.current,flipped.pin)
 assert.equal(flipped.current.side,'R')
 assert.equal(flipPair(items,current,pin).pin.side,'R')
 assert.equal(flipPair(items,current,{name:'missing',side:'L'}),undefined)
 const middle=items.find(p=>!p.side)
 assert.equal(flipPair(items,middle,pin),undefined)
 assert.equal(flipPair(items,current,middle).pin,middle)
 assert.equal(localKind(pin,flipped.current),undefined)
 assert.equal(localPair(items,'hip','M'),undefined)
 assert.equal(localPair(items,'__proto__','R'),undefined)
 assert.equal(viewDirection([-1,0,0],cn=>cn),'人体右侧')
 assert.equal(viewDirection([.5,-.866,0],cn=>cn),'下方 / 人体左侧')
})
for(const side of ['L','R'])for(const kind of ['wrist','hip'])test(kind+' '+side+' · 两个深度都落在来源面上，转向后比较同一对',()=>{
 const {current,pin}=localPair(items,kind,side)
 assert.equal(localKind(pin,current),kind)
 const focus=localWindow(current,pin)
 for(const d of [[0,0,1],[0,0,-1],[-1,0,0],[.5,.1,-.8]]){
   const pose=camera(focus,new Vector3(...d),d[0]===0?1:1.35)
   const result=pairProjection(geometry,current,pin,pose)
   assert(result.hits.every(n=>n>0))
   assert.equal(result.near.reduce((a,b)=>a+b),result.overlap)
   if(d[0]===0)assert(result.overlap>2,JSON.stringify(result.hits))
   if(!result.overlap){assert.equal(result.pick(),undefined);continue}
   for(const ray of [result.pick(),result.pick(.04,.85),result.pick(1,.2)]){
     const z=ray.points.map(({face,part,point})=>{
       assert(face>=1&&face<=part.indices/3)
       const t=new Triangle().setFromAttributeAndIndices(geometry.attributes.position,...geometry.index.array.subarray(part.start+3*face-3,part.start+3*face))
       const v=new Vector3(...point)
       assert(t.closestPointToPoint(v,new Vector3()).distanceTo(v)<1e-7)
       const clip=v.applyMatrix4(pose.matrix)
       assert(Math.abs((clip.x+1)/2-ray.u)<1e-7&&Math.abs((1-clip.y)/2-ray.v)<1e-7)
       return clip.z
     })
     assert.equal(ray.near,Math.abs(z[0]-z[1])<1e-7?2:Number(z[0]>z[1]))
   }
 }
 const moved=camera({point:[-1,-1,0],span:focus.span},new Vector3(0,0,1))
 const result=pairProjection(geometry,current,pin,moved)
 assert.deepEqual(result.hits,[0,0])
 assert(!result.pick())
 const one=pairProjection(geometry,current,current,camera(focus,new Vector3(0,0,1)))
 assert(one.hits[0]>0&&!one.hits[1]&&!one.overlap)
})
