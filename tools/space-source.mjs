// node tools/space-source.mjs .work/za-field
// Keep FBX traversal order AFTER FBXLoader triangulation. A face index in
// this space must never be inferred from an index in a simplified model.
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {Triangle,Vector3} from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import manifest from '../data/za-field.json' with {type:'json'}
import {loadField,viewList,hash,vertices} from './space-camera.mjs'

const folder=process.argv[2]||'.work/za-field'
const model=loadField(),views=viewList(model)
const wanted=new Map(views.flatMap(v=>v.parts.map(p=>[p.id,p])))
const original=new Map()
function extract({key,sha256}){
 const bytes=readFileSync(join(folder,key+'.fbx'))
 assert.equal(hash(bytes),sha256,key)
 const root=new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 root.updateMatrixWorld(true)
 root.traverse(o=>{
   const id=String(o.ID)
   if(!o.isMesh||!wanted.has(id))return
   const part=wanted.get(id)
   assert(!original.has(id))
   assert.equal(o.userData.originalName,part.name)
   const geo=o.geometry.clone().applyMatrix4(o.matrixWorld)
   const pos=(geo.index?geo.toNonIndexed():geo).attributes.position
   assert.equal(pos.count,3*part.sourceFaces)
   original.set(id,{key,pos})
 })
}
for(const f of manifest.files)if(f.key!=='CardioVascular41')extract(f)
assert.equal(original.size,wanted.size)
const corner=(v,p,i)=>{v.fromBufferAttribute(p,i);v.y-=87;v.multiplyScalar(.01)}
function hit(id,ray){
 const {pos}=original.get(id)
 const t=new Triangle(),point=new Vector3()
 let best=Infinity,match=null
 for(let i=0;i<pos.count;i+=3){
   corner(t.a,pos,i);corner(t.b,pos,i+1);corner(t.c,pos,i+2)
   if(!ray.intersectTriangle(t.a,t.b,t.c,false,point))continue
   const d=ray.origin.distanceToSquared(point)
   if(d>=best)continue
   best=d
   match={face:i/3+1,point:point.toArray(),vertices:vertices(t)}
 }
 return match
}
const record={
 format:'guanluo-raw-ray/1',field:manifest.sha256,
 files:Object.fromEntries(manifest.files.filter(f=>f.key!=='CardioVascular41').map(f=>[f.key,f.sha256])),
 pieces:Object.fromEntries([...wanted].map(([id,{name,sourceFaces}])=>[id,{name,sourceFaces,file:original.get(id).key}])),
 rows:views.map(({kind,side,label,parts,ray,sample,direction})=>({
   kind,side,label,direction,ids:parts.map(p=>p.id),uv:sample?[sample.u,sample.v]:null,
   source:parts.map(p=>ray?hit(p.id,ray):null)
 }))
}
writeFileSync('data/space-rays.json',JSON.stringify(record,null,1)+'\n')
console.log('核对',wanted.size,'个来源部件',views.length,'个角度',record.rows.filter(r=>r.uv).length,'条共同视线',record.rows.filter(r=>r.uv&&r.source.every(Boolean)).length,'条两项均命中原始面')
