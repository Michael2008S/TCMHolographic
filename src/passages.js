import * as T from 'three'
import {ranges} from './segments.js'

// Points in thousandths of a registered model unit, traced through the
// midpoints of successive cuts of the available surface parts. Not mm.
const trachea=[[-1,519,18.8],[-1,508,16],[-1,490,12],[-1,474,9.5],[-1,458,6.5],[-1,449,5],[0,444,4]]
const base={group:'airway',color:0x76eedc,seconds:22}
export const passages={
 left:{...base,title:'左支气管',ids:['FJ2541','FJ2450'],centers:[...trachea,[5,440,3],[11,436,2],[20,427,-1],[30,418,-3],[40,411,-4],[48,406,-5]],
   stops:[[0,'气管上段','从外侧看清气管与左右分支，再沿金色引导线进入。'],[.23,'气管中段','右上角是外侧定位图。拖动画面可以环顾截面。'],[.51,'分叉附近','在这里切换左右支，对照两条镜头的转向。'],[.64,'左主支气管','镜头向模型的左侧转弯，留意与外侧图的对应。']]},
 right:{...base,title:'右支气管',ids:['FJ2541','FJ2539'],centers:[...trachea.slice(0,-2),[-1.6,450,5],[-3.5,444,4],[-7,439,3],[-11,435,2],[-17,428,1.5],[-22,418,0],[-26,411,-1],[-31,403,-2],[-36,394,-4],[-39,386,-6]],
   stops:[[0,'气管上段','从气管沿引导线出发，目标是模型的右侧分支。'],[.22,'气管中段','截面轮廓取自配准模型，明暗和纹理是导览设计。'],[.47,'分叉附近','从外侧图确认镜头正要转向哪一支。'],[.61,'右主支气管','拖动下方进度条，可以反向观察这次转弯。']]},
 aorta:{title:'主动脉',group:'arteries',color:0xff896f,seconds:30,ids:['FJ3413','FJ3411','FJ1931','FJ1932'],
   centers:[[15,404,27],[10,415,29],[5,429,31],[4,436,31],[7,445,28],[12,450,21],[16,453,13],[20,451,5],[21,447,-3],[19,440,-9],[18,430,-10],[17,410,-11],[16,390,-9],[14,370,-5],[13,350,0],[11,330,4.5],[9,310,11],[9,290,18],[8,270,23],[7,250,28],[6,230,33],[6,210,35],[5,185,34]],
   stops:[[0,'升主动脉','选取四段模型，从升主动脉起步。金线只指示镜头行程。'],[.135,'主动脉弓','镜头沿弧线转向，右上角可以切换到外侧观察。'],[.285,'胸主动脉段','对比弧顶与下降段的走向。分支开口没有逐个重建。'],[.64,'腹主动脉段','镜头停在所选模型的末段。可回看转弯或返回人体。']]}
}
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
