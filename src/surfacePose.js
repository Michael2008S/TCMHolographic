import {BufferAttribute,BufferGeometry,Mesh,Vector3} from 'three'

// The overview draws two non-affine changes in local coordinates. Keep
// their weights together with the shader and sample the identical pose for
// picking and directional questions. Study meshes have motion set to -1
// for these effects and may already contain a deformed position buffer.
const twist=.068,drop=.006,low=.25
export const poseShader=`
 #ifdef HEART_MESH
   float u=clamp((p.y-range.x)/range.y,0.,1.);
   float gain=max(0.,motion.y)*${twist};
   float turn=gain*(1.-u*u*(3.-2.*u));
   mat2 rot=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
   vec2 arm=rot*(p.xz-pivot.xz);
   p.xz=arm+pivot.xz;
   n.xz=rot*n.xz;
   // Inverse transpose of the height-dependent turn.
   n.y-=gain*6.*u*(1.-u)/range.y*(n.x*arm.y-n.z*arm.x);
 #endif
 #ifdef DIAPHRAGM_MESH
   float height=(1.-${low})*range.y;
   float u=clamp((p.y-range.x-${low}*range.y)/height,0.,1.);
   float gain=max(0.,motion.x)*${drop};
   p.y-=gain*u*u*(3.-2.*u);
   n.y/=max(.001,1.-gain*6.*u*(1.-u)/height);
 #endif
`
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function surfaceWarp(mesh){
 const {defines,uniforms}=mesh?.material||{}
 const motion=uniforms?.motion?.value
 if(!motion)return
 if(defines?.HEART_MESH&&motion.y>0){
   const pivot=uniforms.pivot.value,{x:y0,y:h}=uniforms.range.value
   const gain=twist*motion.y
   return p=>{
     const turn=gain*(1-smooth((p.y-y0)/h)),c=Math.cos(turn),s=Math.sin(turn)
     const x=p.x-pivot.x,z=p.z-pivot.z
     return p.set(c*x-s*z+pivot.x,p.y,s*x+c*z+pivot.z)
   }
 }
 if(defines?.DIAPHRAGM_MESH&&motion.x>0){
   const {x:y0,y:h}=uniforms.range.value,gain=drop*motion.x
   return p=>{
     p.y-=gain*smooth((p.y-y0-low*h)/((1-low)*h))
     return p
   }
 }
}

// Only a pointer hit needs triangles. Reuse a scratch mesh per live source
// and never replace the registered buffers or bounds shared by other views.
const scratch=new WeakMap()
function pickMesh(mesh,warp){
 const source=mesh.geometry,position=source.attributes.position
 let pick=scratch.get(mesh)
 if(!pick||pick.geometry.index!==source.index){
   const geo=new BufferGeometry()
   geo.setAttribute('position',new BufferAttribute(new Float32Array(position.count*3),3))
   geo.setIndex(source.index)
   pick=new Mesh(geo,mesh.material)
   scratch.set(mesh,pick)
 }
 const g=pick.geometry,v=new Vector3(),out=g.attributes.position
 for(let i=0;i<position.count;i++){
   warp(v.fromBufferAttribute(position,i))
   out.setXYZ(i,v.x,v.y,v.z)
 }
 // Compute again for this frame. An extremum can move beyond the source box.
 g.computeBoundingBox()
 g.computeBoundingSphere()
 pick.matrixWorld.copy(mesh.matrixWorld)
 pick.layers.mask=mesh.layers.mask
 pick.material=mesh.material
 return pick
}
export function surfaceHit(ray,meshes,plane){
 let first
 for(const mesh of meshes){
   if(!mesh.visible||!mesh.geometry.index)continue
   mesh.updateWorldMatrix(true,false)
   const warp=surfaceWarp(mesh)
   const list=ray.intersectObject(warp?pickMesh(mesh,warp):mesh,false)
   for(const hit of list){
     if(first&&first.distance<=hit.distance)break
     const p=hit.point
     if(p.x*plane.x+p.y*plane.y+p.z*plane.z+plane.w>0)continue
     hit.object=mesh
     first=hit
     break
   }
 }
 return first
}
