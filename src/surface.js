import * as T from 'three'

// Each original triangle becomes four. Keep the original mesh for all raycasts
// and all saved barycentric annotations. Limit silhouettes to 1 mm displacement.
export function refineSurface(geometry,limit=.001){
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
 const indices=geometry.index.array
 for(let i=0;i<indices.length;i+=3){
   const x=indices[i],y=indices[i+1],z=indices[i+2]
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
