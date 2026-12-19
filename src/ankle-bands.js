import * as T from 'three'
import anchors from '../data/ankle-insertions.json' with {type:'json'}

// Separate tapered meshes in model millimetres. No inferred clinical attachments.
export function ankleBands(side){
 const {soleus,calcaneus,fibula,talus}=anchors[side]
 function band(name,start,end,radius,bow,color){
   const a=new T.Vector3(...start),b=new T.Vector3(...end)
   const curve=new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(new T.Vector3(...bow)),b)
   const g=new T.TubeGeometry(curve,36,radius,16,false),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const t=Math.floor(i/17)/36,center=curve.getPointAt(t)
     const v=new T.Vector3().fromBufferAttribute(p,i).sub(center).multiplyScalar(.7+.6*Math.pow(2*t-1,2))
     if(radius>3)v.z*=.56
     else v.x*=.42
     v.add(center)
     p.setXYZ(i,v.x,v.y,v.z)
   }
   g.computeVertexNormals()
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.62}))
   mesh.name=name
   return mesh
 }
 const sign=side==='L'?1:-1
 return [band('跟腱',soleus[0],calcaneus[0],5,[0,0,-10],0xffdf92),
   band('距腓前韧带',fibula[0],talus[0],2.4,[4*sign,0,0],0x5ce1d2),
   band('跟腓韧带',fibula[1],calcaneus[1],2.1,[4*sign,0,0],0x87bfff)]
}
