import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Vector3 as V, Triangle, CatmullRomCurve3} from 'three'
import {central,complete} from './landmarks.mjs'
import {guides} from './guides.mjs'
const model=readFileSync('data/lung-meridian.glb')
const meta=JSON.parse(model.subarray(20,20+model.readUInt32LE(12)))
const body=meta.meshes[meta.nodes.find(n=>n.name==='Body').mesh].primitives[0]
function view(i,C,n){
 const a=meta.accessors[i],b=meta.bufferViews[a.bufferView]
 return new C(model.buffer,model.byteOffset+28+model.readUInt32LE(12)+(b.byteOffset||0)+(a.byteOffset||0),n*a.count)
}
const xyz=view(body.attributes.POSITION,Float32Array,3)
const normal=view(body.attributes.NORMAL,Float32Array,3)
const faces=view(body.indices,Uint16Array,1)
const vertices=Array.from({length:xyz.length/3},(_,i)=>new V().fromArray(xyz,3*i).multiplyScalar(1000))
const triangles=Array.from({length:faces.length/3},(_,i)=>{
 const ids=faces.slice(3*i,3*i+3)
 const tri=new Triangle(...Array.from(ids,n=>vertices[n]))
 const center=tri.getMidpoint(new V())
 const radius=Math.max(...Array.from(ids,n=>vertices[n].distanceTo(center)))
 return {tri,center,radius,ids}
})
const round=p=>p.toArray().map(x=>+x.toFixed(6))
function snap(p){
 let distance=1e5,triangle,point=new V(),candidate=new V()
 for(let i=0;i<triangles.length;i++){
  const {tri,center,radius}=triangles[i]
  if(center.distanceToSquared(p)>(distance+radius)**2)continue
  if(p.x===0){
    const seam=[tri.a,tri.b,tri.c].filter(v=>Math.abs(v.x)<.001)
    if(seam.length!==2)continue
    const d=seam[1].clone().sub(seam[0])
    const t=Math.max(0,Math.min(1,p.clone().sub(seam[0]).dot(d)/(d.lengthSq()||1)))
    candidate.copy(seam[0]).addScaledVector(d,t)
  }else tri.closestPointToPoint(p,candidate)
  const d=candidate.distanceTo(p)
  if(d<distance){point.copy(candidate);distance=d;triangle=i}
 }
 const {tri,ids}=triangles[triangle]
 const weights=tri.getBarycoord(point,new V())
 const n=new V()
 weights.toArray().forEach((w,i)=>n.addScaledVector(new V().fromArray(normal,3*ids[i]),w))
 if(p.x===0)n.x=0
 const offset=n.normalize().multiplyScalar(.0034)
 return {triangle,weights:round(weights),overlayOffset:round(offset),position:round(point.multiplyScalar(.001).add(offset))}
}
function project(list,sign,code){
 const control=list.map(([x,y,z])=>new V(x*sign,y,z))
 const nodes=control.map(snap)
 const curve=new CatmullRomCurve3(nodes.map(n=>new V(...n.position).multiplyScalar(1000)))
 let line=[],marks=[]
 for(let i=0;i<list.length;i++){
   const [x,y,z,index,name]=list[i]
   if(index)marks.push({...nodes[i],at:line.length,id:code+index,name})
   line.push(nodes[i].position)
   if(i===list.length-1)break
   const count=Math.ceil(control[i].distanceTo(control[i+1])/6)
   for(let j=1;j<count;j++)line.push(snap(curve.getPoint((i+j/count)/(list.length-1))).position)
 }
 for(let i=0;i<4;i++){
   const fixed=new Set(marks.map(m=>m.at))
   line=line.map((p,j)=>j&&!fixed.has(j)&&j+1<line.length?p.map((v,k)=>+((2*v+line[j-1][k]+line[j+1][k])/4).toFixed(6)):p)
 }
 const gaps=line.slice(1).map((p,i)=>new V(...p).distanceTo(new V(...line[i])))
 if(Math.max(...gaps)>.019)console.log('gap',code,Math.max(...gaps),line[gaps.indexOf(Math.max(...gaps))])
 return {line,marks}
}
const routes=[...guides,...central].map(complete).map(([id,name,direction,junction,organ,summary,controls,extra])=>{
 const info={id,name,direction,junction,organ,summary,review:'pending'}
 if(!controls)return info
 info.midline=id==='CV'||id==='GV'
 info.sides=(info.midline?[1]:[1,-1]).map(sign=>{
   const result=project(controls,sign,id)
   if(extra){
     const separate=project(extra,sign,id)
     result.branch=separate.line
     result.marks.push(...separate.marks.map(a=>({...a,branch:true})))
     result.marks.sort((a,b)=>parseFloat(a.id.slice(2))-parseFloat(b.id.slice(2)))
   }
   for(const m of result.marks)m.method=m.id==='GV28'?'proxy':'landmark'
   return result
 })
 return info
})
writeFileSync('data/paths.json',JSON.stringify({modelId:meta.scenes[0].extras.modelId,sha256:createHash('sha256').update(model).digest('hex'),routes}))
console.log(routes.length,'channels',11+routes.slice(1).reduce((n,r)=>n+r.sides[0].marks.length,0),'point names')
