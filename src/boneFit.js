import {Vector3,Box3,Matrix4,Quaternion} from 'three'
import {ranges} from './segments.js'
import {fieldAxes,fieldFrame,fieldPlane} from './fieldPlanes.js'

// Explicit bilateral pairs. Do not match by distance or infer a missing side.
// One pose per hand or foot. No warp is applied to either original model.
const pairs={
 hands:[['Scaphoid bone','scaphoid'],['Lunate bone','lunate'],['Triquetrum bone','triquetral'],['Pisiform bone','pisiform'],
   ['Trapezium bone','trapezium'],['Trapezoid bone','trapezoid'],['Capitate bone','capitate'],['Hamate bone','hamate']],
 feet:[['Talus','talus'],['Calcaneus','calcaneus'],['Navicular bone','navicular'],['Cuboid bone','cuboid bone'],
   ['Medial cuneiform bone','medial cuneiform bone'],['Intermediate cuneiform bone','intermediate cuneiform bone'],['Lateral cuneiform bone','lateral cuneiform bone']]
}
for(const word of ['First','Second','Third','Fourth','Fifth']){
 for(const [id,part] of [['hands','metacarpal'],['feet','metatarsal']]){
   const name=word+' '+part+' bone'
   pairs[id].push([name,name.toLowerCase()])
 }
}
export function bonePairs(items,id,side){
 if(!Object.hasOwn(pairs,id)||!['L','R'].includes(side))throw Error('Unknown local region')
 const label=side==='L'?'Left':'Right',data=ranges(id)
 return pairs[id].map(([fieldName,atlasName])=>{
   const a=items.filter(p=>p.type==='bone'&&p.side===side&&p.name===fieldName+'.'+side.toLowerCase())
   const name=atlasName==='navicular'?'Navicular bone of '+label.toLowerCase()+' foot':label+' '+atlasName
   const b=data.filter(r=>r.name===name)
   if(a.length!==1||b.length!==1)throw Error('Missing or non-unique landmark')
   return {field:a[0],course:b[0]}
 })
}

// Solve the symmetric 4 × 4 quaternion problem (Horn) with Jacobi sweeps.
// Use the largest signed eigenvalue. A unit quaternion excludes reflection.
function orientation(c){
 const [xx,xy,xz,yx,yy,yz,zx,zy,zz]=c
 const a=[
   [xx+yy+zz,yz-zy,zx-xz,xy-yx],
   [yz-zy,xx-yy-zz,xy+yx,zx+xz],
   [zx-xz,xy+yx,yy-xx-zz,yz+zy],
   [xy-yx,zx+xz,yz+zy,zz-xx-yy]
 ]
 const v=a.map((row,i)=>row.map((_,j)=>Number(i===j)))
 for(let n=0;n<16;n++){
   let changed=false
   for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
     const x=a[i][i],y=a[i][j],z=a[j][j]
     if(Math.abs(y)<1e-14)continue
     changed=true
     const angle=.5*Math.atan2(2*y,z-x),co=Math.cos(angle),si=Math.sin(angle)
     for(let k=0;k<4;k++){
       const p=v[k][i],q=v[k][j]
       v[k][i]=co*p-si*q;v[k][j]=si*p+co*q
       if(k===i||k===j)continue
       const left=a[k][i],right=a[k][j]
       a[k][i]=a[i][k]=co*left-si*right
       a[k][j]=a[j][k]=si*left+co*right
     }
     a[i][i]=co*co*x-2*co*si*y+si*si*z
     a[j][j]=si*si*x+2*co*si*y+co*co*z
     a[i][j]=a[j][i]=0
   }
   if(!changed)break
 }
 const i=a.reduce((best,row,k)=>row[k]>a[best][best]?k:best,0)
 return new Quaternion(v[1][i],v[2][i],v[3][i],v[0][i]).normalize()
}
function centered(points){
 const mean=points.reduce((s,p)=>s.add(p),new Vector3()).divideScalar(points.length)
 const rows=points.map(p=>p.clone().sub(mean))
 const total=rows.reduce((s,p)=>s+p.lengthSq(),0)
 const far=rows.reduce((p,q)=>p.lengthSq()>q.lengthSq()?p:q)
 if(!Number.isFinite(total)||!rows.some(p=>p.clone().cross(far).lengthSq()>1e-12*total*total))throw Error('Degenerate landmarks')
 return {rows,mean,total}
}
export function fitCenters(source,goal){
 if(source.length!==goal.length||source.length<3)throw Error('Incomplete landmarks')
 const a=centered(source),b=centered(goal),cov=Array(9).fill(0),norm=Math.sqrt(a.total*b.total)
 for(const [k,r] of a.rows.entries()){
   const p=r.toArray(),q=b.rows[k].toArray()
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)cov[i*3+j]+=p[i]*q[j]/norm
 }
 const rotation=orientation(cov)
 const scale=a.rows.reduce((sum,p,i)=>sum+p.applyQuaternion(rotation).dot(b.rows[i]),0)/a.total
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid scale')
 const offset=b.mean.clone().sub(a.mean.clone().applyQuaternion(rotation).multiplyScalar(scale))
 return new Matrix4().compose(offset,rotation,new Vector3(scale,scale,scale))
}

// Extract only indexed vertices, without touching either source buffer or
// using the transient draw list of the interactive layer renderer.
function surface(geometry,start,count,matrix){
 const box=new Box3(),pos=geometry.attributes.position,ids=geometry.index
 if(!ids||!pos||count<3||count%3||start<0||start+count>ids.count)throw Error('Incomplete source')
 const points=[],mapped=new Map(),index=new Uint32Array(count),p=new Vector3()
 for(let i=0;i<count;i++){
   const at=ids.getX(start+i)
   if(!mapped.has(at)){
     p.fromBufferAttribute(pos,at)
     if(matrix)p.applyMatrix4(matrix)
     if(!Number.isFinite(p.x+p.y+p.z))throw Error('Invalid source point')
     box.expandByPoint(p)
     mapped.set(at,points.length/3)
     points.push(p.x,p.y,p.z)
   }
   index[i]=mapped.get(at)
 }
 return {box,center:box.getCenter(new Vector3()),indices:count,start:0,
   geometry:{attributes:{position:{array:Float32Array.from(points)}},index:{array:index}}}
}
export function localBones(model,atlas,id,side){
 return bonePairs(model.items,id,side).map(({field,course})=>{
   const start=surface(model.geometry,field.start,field.indices)
   const goal=surface(atlas,course.start,course.count)
   const sign=side==='R'?-1:1
   if(sign*start.center.x<=0||sign*goal.center.x<=0)throw Error('Wrong side')
   return {field,course,start,goal}
 })
}
export function fitBone(model,rows,index,hold=true){
 const control=rows.filter((_,i)=>!hold||i!==index)
 if(!rows[index])throw Error('Missing target')
 const matrix=fitCenters(control.map(p=>p.start.center),control.map(p=>p.goal.center))
 const {field,course,start,goal}=rows[index]
 const aligned=surface(model.geometry,field.start,field.indices,matrix)
 const at=start.center.clone().applyMatrix4(matrix)
 const error=at.distanceTo(goal.center)
 const rms=Math.sqrt(control.reduce((sum,p)=>sum+p.start.center.clone().applyMatrix4(matrix).distanceToSquared(p.goal.center),0)/control.length)
 const span=new Box3().setFromPoints(rows.map(p=>p.goal.center)).getSize(new Vector3()).length()
 const frame=fieldFrame([aligned,goal])
 return {field,course,hold,controls:control.length,matrix,aligned,goal,at,error,rms,span,frame}
}
export function boneImages(fit,axis,size=192){
 const pixels=s=>fieldPlane(s.geometry,[s],fit.frame,fieldAxes[axis],size).rgb
 return {size,field:pixels(fit.aligned),course:pixels(fit.goal)}
}
