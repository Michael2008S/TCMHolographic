import {Box3,BufferAttribute,BufferGeometry,DynamicDrawUsage,Sphere,Vector3,MathUtils} from 'three'
import {valveSpecs,valvePhase} from './valveCycle.js'

// Build separate indexed geometry for a single valve, not a clone of the
// entire heart. Preserve each original face and the source ID boundaries.
function isolate(mesh,items){
 const source=mesh.geometry,positions=source.attributes.position
 const vertices=items.reduce((n,item)=>n+item.vertices,0)
 const xyz=new Float32Array(vertices*3)
 const indices=new Uint32Array(source.index.count)
 let vertex=0,start=0
 for(const item of items){
   xyz.set(positions.array.subarray(3*item.vertex,3*(item.vertex+item.vertices)),3*vertex)
   for(let j=0;j<item.count;j++)indices[start+j]=source.index.array[start+j]-item.vertex+vertex
   start+=item.count
   vertex+=item.vertices
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new BufferAttribute(xyz,3).setUsage(DynamicDrawUsage))
 g.setIndex(new BufferAttribute(indices,1))
 mesh.geometry=g
 source.dispose()
 return g
}
const quantile=(sorted,p)=>sorted[Math.floor(p*(sorted.length-1))]
const mean=points=>points.reduce((a,b)=>a.add(b),new Vector3()).multiplyScalar(1/points.length)

// One tangent axis per source leaflet. Fade toward the approximate annular
// base and commissures. Timing only controls the angular excursion. No
// independent offsets that would pull an entire leaflet off its hinge.
export function prepareValve(mesh,piece){
 const spec=valveSpecs[piece.label]
 if(!spec||spec.ids.join()!==piece.items.map(i=>i.source).join())throw Error('瓣叶来源与演示参数不匹配')
 const g=isolate(mesh,piece.items),pos=g.attributes.position
 const original=pos.array.slice()
 mesh.userData.restPosition=original
 const points=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))
 const flow=new Vector3(...spec.axis).normalize(),centre=mean(points)
 const along=p=>p.clone().sub(centre).dot(flow)
 const inlet=spec.side==='inlet'
 const radial=new Float32Array(original.length),tangent=new Float32Array(original.length)
 const hinges=[]
 let cursor=0
 for(const {vertices,source} of piece.items){
   const leaf=points.slice(cursor,cursor+vertices),out=mean(leaf).sub(centre)
   out.addScaledVector(flow,-out.dot(flow)).normalize()
   const axis=flow.clone().cross(out).normalize()
   const axial=leaf.map(along).sort((a,b)=>a-b)
   const depth=quantile(axial,.12),span=quantile(axial,.91)-depth
   const width=p=>p.clone().sub(centre).dot(out)
   const widths=leaf.map(width).sort((a,b)=>a-b),reach=quantile(widths,.86)
   const pivot=centre.clone().addScaledVector(out,reach).addScaledVector(flow,depth)
   if(span<.001||reach<.001||axis.lengthSq()<.99)throw Error('瓣膜转轴退化 '+source)
   let fixed=0
   for(const point of leaf){
     const d=point.clone().sub(pivot)
     const perpendicular=d.clone().addScaledVector(axis,-d.dot(axis))
     const a=MathUtils.smoothstep((along(point)-depth)/span,0,inlet?.66:1.02)
     const w=width(point)/reach
     // AV archive parts include the tapering ends. Allow just the central
     // skirt to flex, while semilunar cusps fan outward from below.
     const weight=a*(inlet?.66+.34*MathUtils.smoothstep(w,-.55,1.25):1-.32*MathUtils.smoothstep(w,.2,1.2))
     if(!weight)fixed++
     perpendicular.multiplyScalar(weight).toArray(radial,cursor*3)
     axis.clone().cross(perpendicular).toArray(tangent,cursor*3)
     cursor++
   }
   if(fixed<1||fixed>=vertices)throw Error('未分出附着带与活动带 '+source)
   hinges.push({source,axis,pivot,fixed,vertices})
 }
 const closed=inlet?-.214:0,opened=inlet?.092:.36
 let previous
 function apply(amount){
   if(previous===amount)return
   previous=amount
   const angle=amount==null?0:MathUtils.lerp(closed,opened,amount)
   const co=Math.cos(angle)-1,si=Math.sin(angle)
   for(let j=0;j<original.length;j++)pos.array[j]=original[j]+radial[j]*co+tangent[j]*si
   pos.needsUpdate=true
   g.computeVertexNormals()
 }
 // Reserve a stable frame for the whole cycle. Picking and labels always
 // read the current geometry; the envelope is used for culling only.
 const box=new Box3()
 for(const amount of [0,.5,1,null]){
   apply(amount)
   box.union(new Box3().setFromBufferAttribute(pos))
 }
 g.boundingBox=box.expandByScalar(.001)
 g.boundingSphere=g.boundingBox.getBoundingSphere(new Sphere())
 return {apply,hinges,side:spec.side}
}
export function cardiacMotion(pieces,meshes){
 const valves=pieces.flatMap((part,i)=>part.group==='瓣膜'?[prepareValve(meshes[i],part)]:[])
 const envelope=new Box3()
 for(const mesh of meshes)envelope.union(mesh.geometry.boundingBox)
 const pivot=envelope.getCenter(new Vector3())
 return (_breath,beat,_air,phase)=>{
   // A single common transform for walls, chambers, vessels and leaflets.
   // Keep the isolated leaflet in its own frame for a close-up of the hinge.
   const q=phase>=0&&meshes.filter(m=>m.visible).length>1?MathUtils.clamp(beat,0,1):0
   for(const mesh of meshes){
     mesh.scale.set(1-.078*q,1-.046*q,1-.067*q)
     mesh.rotation.set(0,0,.044*q)
     mesh.position.copy(pivot).multiply(mesh.scale).applyQuaternion(mesh.quaternion).negate().add(pivot)
   }
   const state=valvePhase(phase)
   for(const valve of valves)valve.apply(state[valve.side])
 }
}
