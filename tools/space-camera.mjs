import {Matrix4,OrthographicCamera,Vector3,Ray,Triangle} from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import {fieldModel} from '../src/fieldModel.js'
import {localPair,localWindow,pairProjection} from '../src/fieldDepth.js'
import manifest from '../data/za-field.json' with {type:'json'}

export const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
export function loadField(){
 const bytes=readFileSync(new URL('../data/za-field.bin',import.meta.url))
 if(hash(bytes)!==manifest.sha256)throw Error('全身网格版本不符，重新核对原件')
 return fieldModel(gunzipSync(bytes))
}
export function viewList(model){
 const rows=[]
 for(const kind of ['wrist','hip'])for(const side of ['L','R']){
   const {current,pin}=localPair(model.items,kind,side)
   const {point,span}=localWindow(current,pin),target=new Vector3(...point)
   const x=side==='L'?1:-1
   for(const [label,d] of [['正面',[0,0,1]],['背面',[0,0,-1]],['同侧外方',[x,0,0]],['后上斜位',[.5*x,.1,-.8]]]){
     const dir=new Vector3(...d).normalize()
     const camera=new OrthographicCamera(-1,1,1,-1,.01,16)
     camera.position.copy(target).addScaledVector(dir,3)
     camera.zoom=1.85/span
     camera.updateProjectionMatrix()
     camera.lookAt(target);camera.updateMatrixWorld()
     const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
     const plot=pairProjection(model.geometry,current,pin,{aspect:1,matrix},352)
     const sample=plot.pick()
     const ray=sample?new Ray(new Vector3(2*sample.u-1,1-2*sample.v,-1).unproject(camera),dir.clone().negate()):null
     rows.push({kind,side,label,point,span,direction:dir.toArray(),parts:[current,pin],plot,sample,ray})
   }
 }
 return rows
}
export const vertices=t=>[t.a,t.b,t.c].map(v=>v.toArray())
export function compactFace(model,{part,face,point}){
 const i=part.start+3*(face-1)
 const tri=new Triangle().setFromAttributeAndIndices(model.geometry.attributes.position,...model.geometry.index.array.subarray(i,i+3))
 return {face,point,vertices:vertices(tri)}
}
