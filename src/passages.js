import * as T from 'three'
import {ranges} from './segments.js'

export {passages} from './passageCatalog.js'

export function passageItems(d){
 const items=ranges(d.group)
 return d.ids.map(id=>items.find(i=>i.source===id))
}
export function passageCurve(d){
 return new T.CatmullRomCurve3(d.centers.map(p=>new T.Vector3(...p).multiplyScalar(.001)))
}

// For each plane take the closest intersection of every radial ray with
// a triangle of the original mesh. Reject end caps and outlying branch
// edges. Smooth across adjacent stations to bridge the separate parts.
export function passageWall(curve,geometry,vascular=false,count=vascular?155:87,sides=40){
 const {position}=geometry.attributes,index=geometry.index.array
 const frames=curve.computeFrenetFrames(count,false)
 const pts=curve.getSpacedPoints(count)
 const rows=[],rays=Array.from({length:sides},(_,k)=>[Math.cos(2*Math.PI*k/sides),Math.sin(2*Math.PI*k/sides)])
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 let hits=0
 for(let i=0;i<=count;i++){
   const o=pts[i],n=frames.normals[i],up=frames.binormals[i]
   const normal=frames.tangents[i],s=normal.dot(o)
   const r=rays.map(()=>Infinity)
   function cross(x,y,z,dx,dy,dz){
     a.copy(x).lerp(y,dx/(dx-dy)).sub(o)
     b.copy(x).lerp(z,dx/(dx-dz)).sub(o)
     const ax=a.dot(n),ay=a.dot(up),bx=b.dot(n),by=b.dot(up)
     for(let k=0;k<sides;k++){
       const [u,v]=rays[k],h=u*ay-v*ax,l=u*by-v*bx
       if((h>0)===(l>0))continue
       const rad=(ax*by-ay*bx)/(l-h)
       if(rad>.0017&&rad<.016&&rad<r[k])r[k]=rad
     }
   }
   const x=new T.Vector3(),y=new T.Vector3(),z=c
   for(let j=0;j<index.length;j+=3){
     const dx=normal.dot(x.fromBufferAttribute(position,index[j]))-s
     const dy=normal.dot(y.fromBufferAttribute(position,index[j+1]))-s
     const dz=normal.dot(z.fromBufferAttribute(position,index[j+2]))-s
     if((dx>0)===(dy>0)&&(dx>0)===(dz>0))continue
     if((dx>0)===(dy>0))cross(z,x,y,dz,dx,dy)
     else if((dx>0)===(dz>0))cross(y,z,x,dy,dz,dx)
     else cross(x,y,z,dx,dy,dz)
   }
   hits+=r.filter(Number.isFinite).length
   rows.push(r)
 }
 const indices=[],vertices=[],uv=[]
 for(let i=0;i<=count;i++)for(let k=0;k<sides;k++){
   const near=[]
   for(let j=Math.max(0,i-2);j<=Math.min(count,i+2);j++)for(let l=-1;l<=1;l++){
     const d=rows[j][(k+l+sides)%sides]
     if(Number.isFinite(d))near.push(d)
   }
   const radius=near.sort((a,b)=>a-b)[Math.floor(near.length/2)]??(vascular?.006:.005)
   const v=pts[i].clone().addScaledVector(frames.normals[i],rays[k][0]*radius).addScaledVector(frames.binormals[i],rays[k][1]*radius)
   vertices.push(v.x,v.y,v.z);uv.push(k/sides,i/count)
   if(i===count)continue
   const m=i*sides+k,l=i*sides+(k+1)%sides
   indices.push(m,l,m+sides,l,l+sides,m+sides)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return {geometry:g,frames,coverage:hits/(sides*(count+1))}
}
