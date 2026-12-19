import {ankleBands} from './ankle-bands.js'
import * as T from 'three'

// Each original triangle becomes four. Keep the original mesh for all raycasts
// and all saved barycentric annotations. Limit silhouettes to 1 mm displacement.
export function refineSurface(geometry,limit=.001,local=false){
 const {position,normal}=geometry.attributes
 const vertices=Array.from(position.array),edges=new Map(),faces=[]
 const p=new T.Vector3(),q=p.clone(),a=p.clone(),b=p.clone(),d=p.clone()
 function midpoint(i,j){
   const key=Math.min(i,j)*position.count+Math.max(i,j)
   if(edges.has(key))return edges.get(key)
   p.fromBufferAttribute(position,i);q.fromBufferAttribute(position,j)
   a.fromBufferAttribute(normal,i);b.fromBufferAttribute(normal,j)
   d.subVectors(q,p)
   a.multiplyScalar(-a.dot(d)/8).addScaledVector(b,b.dot(d)/8).clampLength(0,limit)
   const k=vertices.length/3
   vertices.push(...p.lerp(q,.5).add(a).toArray())
   edges.set(key,k)
   return k
 }
 const selected=i=>regionAt(position.getX(i),position.getY(i),position.getZ(i))
 const indices=geometry.index.array
 for(let i=0;i<indices.length;i+=3){
   const x=indices[i],y=indices[i+1],z=indices[i+2]
   if(local){
     const u=selected(x),v=selected(y),w=selected(z)
     if(!(u&&v&&w)){
       // A shared edge splits only when both endpoints belong to the detail zone.
       const half=(a,b,c)=>{const m=midpoint(a,b);faces.push(a,m,c,m,b,c)}
       if(u&&v)half(x,y,z)
       else if(v&&w)half(y,z,x)
       else if(w&&u)half(z,x,y)
       else faces.push(x,y,z)
       continue
     }
   }
   const a=midpoint(x,y),b=midpoint(y,z),c=midpoint(z,x)
   faces.push(x,a,c,a,y,b,c,b,z,a,b,c)
 }
 const detail=new T.BufferGeometry()
 detail.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 detail.setIndex(faces)
 detail.computeVertexNormals()
 return detail
}

// Two bounded rounds for the small carpal bones. Compact to the chosen
// source range first, so a single wrist never copies both entire hands.
export function refineCarpal(geometry,item){
 const local=new T.BufferGeometry()
 const {vertex,vertices}=item
 for(const name of ['position','normal']){
   const src=geometry.getAttribute(name)
   local.setAttribute(name,new T.BufferAttribute(src.array.subarray(3*vertex,3*(vertex+vertices)),3))
 }
 local.setIndex(Array.from(geometry.index.array,i=>i-vertex))
 const result=refineSurface(refineSurface(local,.00022),.00008)
 result.computeBoundingBox()
 result.computeBoundingSphere()
 return result
}

export function regionAt(x,y,z){
 x=Math.abs(x)
 if(x>.056&&x<.1&&y>.632&&y<.732&&z>-.015&&z<.084)return '耳廓'
 if(x>.485&&y<.15)return '手指'
 if(y<-.755&&z>.073)return '足趾'
 if(y<-.63&&z<=.073)return '踝部'
}
export function skinDetail(source){
 const base=refineSurface(source)
 const detail=refineSurface(base,.001,true)
 base.dispose()
 return detail
}
export function localSurface(source,kind,side){
 const model=new T.Group(),parts={}
 const refined=skinDetail(source)
 const direction=side==='R'?-1:1
 const bounds={
   耳廓:[[0,.056,.1],[1,.632,.732],[2,-.015,.084]],
   手指:[[0,.485,1],[1,-1,.15]],足趾:[[0,.001,1],[1,-1,-.755],[2,.073,1]],
   踝部:[[0,.001,1],[1,-1,-.63],[2,-1,.073]]
 }[kind]
 function clip(poly,axis,limit,sign){
   const d=v=>(v.p.getComponent(axis)*(axis===0?direction:1)-limit)*sign
   const out=[]
   for(let i=0;i<poly.length;i++){
     const a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b)
     if(da>=0)out.push(a)
     if(da*db<0){
       const t=da/(da-db)
       out.push({p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize()})
     }
   }
   return out
 }
 for(const [label,g] of [['精细表面',refined],['原始线框',source]]){
   const {position,normal}=g.attributes
   const v=[],n=[],idx=g.index.array
   for(let i=0;i<idx.length;i+=3){
     const [a,b,c]=[idx[i],idx[i+1],idx[i+2]]
     const ids=[a,b,c]
     if(bounds.some(([axis,min,max])=>{
       const factor=axis===0?direction:1
       return ids.every(k=>position.getComponent(k,axis)*factor<min)||ids.every(k=>position.getComponent(k,axis)*factor>max)
     }))continue
     let poly=ids.map(k=>({p:new T.Vector3().fromBufferAttribute(position,k),n:new T.Vector3().fromBufferAttribute(normal,k)}))
     for(const [axis,min,max] of bounds)poly=clip(clip(poly,axis,min,1),axis,max,-1)
     for(let j=1;j<poly.length-1;j++)for(const point of [poly[0],poly[j],poly[j+1]]){
       v.push(...point.p.clone().multiplyScalar(1000).toArray())
       n.push(...point.n.toArray())
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   const wire=label==='原始线框'
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:wire?0x65f1d9:0xe8bda2,roughness:.8,wireframe:wire,side:T.DoubleSide}))
   m.visible=!wire
   parts[label]=m;model.add(m)
 }
 refined.dispose()
 const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3())
 for(const m of model.children)m.geometry.translate(-center.x,-center.y,-center.z)
 if(kind==='踝部'){
   const mat=parts.精细表面.material
   mat.transparent=true;mat.opacity=.28;mat.depthWrite=false
   for(const m of ankleBands(side)){
     m.position.copy(center).negate()
     parts[m.name+'示意']=m
     model.add(m)
   }
 }
 if(kind==='耳廓'||kind==='踝部')model.rotation.y=(side==='R'?1:-1)*1.33
 if(kind==='足趾')model.rotation.x=.98
 return {model,parts,span:box.getSize(new T.Vector3()).length()}
}
