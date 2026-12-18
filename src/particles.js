import * as T from 'three'

// Sampling the playback clock keeps both sides, pauses, jumps and scrubbing aligned.
export function particleStream(scene,texture){
 const count=24
 const geometry=new T.BufferGeometry()
 const position=new T.BufferAttribute(new Float32Array(count*2*3),3).setUsage(T.DynamicDrawUsage)
 const colors=new T.BufferAttribute(new Float32Array(count*2*3),3)
 geometry.setAttribute('position',position)
 geometry.setAttribute('color',colors)
 const mat=new T.PointsMaterial({map:texture,vertexColors:true,size:19,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const cloud=new T.Points(geometry,mat)
 cloud.frustumCulled=false;cloud.renderOrder=9;cloud.visible=false
 scene.add(cloud)
 const v=new T.Vector3()
 return (samplers,time,tint,trails=4)=>{
  cloud.visible=!!samplers&&time>0&&time<1
  if(!cloud.visible)return
  mat.color.set(tint).lerp(new T.Color(0xffffff),.43)
  let n=0
  for(const sample of samplers){
   for(let j=0;j<Math.min(count,trails*6);j++){
    const t=time-(j%6)*.009-Math.floor(j/6)*.105
    if(t<0||!sample(t,v))continue
    const light=(1-j%6/7)*(1-.13*Math.floor(j/6))
    position.setXYZ(n,v.x,v.y,v.z)
    colors.setXYZ(n,light,light,light)
    n++
   }
  }
  geometry.setDrawRange(0,n)
  position.needsUpdate=colors.needsUpdate=true
 }
}
