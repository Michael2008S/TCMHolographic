import * as T from 'three'
const V=(...v)=>new T.Vector3(...v)
function element(root,name,geometry,color){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.58,side:T.DoubleSide}))
 m.name=name
 root.add(m)
 return m
}
function arch(t,lower){
 return V((lower?25:27)*Math.sin(t),lower?-12:12, (lower?16:18)-38*(1-Math.cos(t)))
}
function tube(root,name,points,r,color){
 return element(root,name,new T.TubeGeometry(new T.CatmullRomCurve3(points),96,r,14,false),color)
}
export function oralModel(){
 const model=new T.Group(),parts={}
 for(const k of ['口腔','牙龈','牙列','口唇']){
   parts[k]=new T.Group();parts[k].name=k;model.add(parts[k])
 }
 const bowl=new T.SphereGeometry(1,64,32,Math.PI,Math.PI)
 const cavity=element(parts.口腔,'口腔内壁',bowl,0x773345)
 cavity.scale.set(31,23,31)
 const palate=element(parts.口腔,'腭部',new T.SphereGeometry(1,48,24),0xb35b65)
 palate.scale.set(23,4,22);palate.position.set(0,15,-6)
 const tongue=element(parts.口腔,'舌体',new T.SphereGeometry(1,48,24),0xbe566a)
 tongue.scale.set(18,6,20);tongue.position.set(0,-9,-8)
 for(const sign of [1,-1]){
   const lower=sign<0,name=lower?'下':'上'
   const path=Array.from({length:49},(_,i)=>arch((i-24)*.071,lower))
   tube(parts.牙龈,name+'牙龈',path,5.2,0xdc7e82)
   for(const side of [-1,1])for(let i=0;i<7;i++){
     const t=side*[.145,.411,.65,.87,1.09,1.325,1.594][i]
     const p=arch(t,lower),mol=i>=3
     const shape=new T.SphereGeometry(1,32,18)
     const pos=shape.attributes.position
     const power=x=>Math.sign(x)*Math.abs(x)**.46
     for(let j=0;j<pos.count;j++){
       const x=power(pos.getX(j)),y=power(pos.getY(j)),z=power(pos.getZ(j))
       const tip=i===2?1.3*(1-Math.abs(x)):mol?.65*Math.abs(Math.sin(x*2.9)*Math.sin(z*3)):0
       pos.setXYZ(j,x*(1-.1*sign*y),y*4.6-sign*tip*Math.max(0,-y*sign),z)
     }
     shape.computeVertexNormals()
     const tooth=element(parts.牙列,name+'排 '+(side>0?'左':'右')+(i+1),shape,0xfff4d6)
     tooth.scale.set([3.7,3.2,3.1,3.25,3.6,4.2,4.6][i]*(lower?.94:1),1,mol?4:2.7)
     tooth.rotation.y=Math.atan2(38*Math.sin(t),27*Math.cos(t))
     tooth.position.copy(p);tooth.position.y=sign*(mol?7:6.7)
   }
   const lip=Array.from({length:41},(_,i)=>{
     const u=(i-20)/20,w=1-u*u
     return V(u*33,sign*(w*(lower?14:14+2*Math.sin(7*Math.abs(u)))),9+16*w)
   })
   const rim=new T.BufferGeometry(),vertices=[],faces=[]
   for(let i=0;i<=80;i++){
     const u=2*i/80-1,w=1-u*u
     for(let j=0;j<=8;j++){
       const v=j/8
       vertices.push(u*(33+3*v),sign*(w*(lower?14:14+2*Math.sin(7*Math.abs(u)))+v*11*Math.sqrt(w)),9+16*w-27*v)
       const a=i*9+j
       if(i&&j)faces.push(a-10,a-9,a,a-10,a,a-1)
     }
   }
   rim.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   rim.setIndex(faces);rim.computeVertexNormals()
   element(parts.口腔,name+'口周组织',rim,0xa95058)
   const m=tube(parts.口唇,name+'唇',lip,4.3,lower?0xc26468:0xb24c58)
   const attr=m.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
     const k=Math.floor(i/15)/96,u=m.geometry.parameters.path.getPointAt(k)
     const point=V().fromBufferAttribute(attr,i).sub(u).multiplyScalar(.48+.52*Math.sin(Math.PI*k)).add(u)
     attr.setXYZ(i,point.x,point.y,point.z)
   }
   m.geometry.computeVertexNormals()
 }
 return {model,parts,span:96}
}
