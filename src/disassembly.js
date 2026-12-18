import * as T from 'three'
import {swatches} from './segments.js'

export function componentGeometry(geometry,items){
 const g=new T.BufferGeometry()
 for(const key of ['position','normal'])g.setAttribute(key,geometry.getAttribute(key))
 const indices=new Uint32Array(items.reduce((n,p)=>n+p.count,0)),all=geometry.index.array
 const bounds=new T.Box3(),point=new T.Vector3()
 let offset=0
 for(const {vertex,vertices,start,count} of items){
   indices.set(all.subarray(start,start+count),offset)
   offset+=count
   for(let i=vertex;i<vertex+vertices;i++)bounds.expandByPoint(point.fromBufferAttribute(g.attributes.position,i))
 }
 g.setIndex(new T.BufferAttribute(indices,1))
 g.boundingBox=bounds
 g.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
 return g
}

// An exploded plate uses translations only. Meshes retain their orientation,
// relative size, normals and original inter-part alignment at zero separation.
export function disassembly(scene,parts){
 const row=new T.Group()
 scene.add(row)
 let selected,box,tween
 function clear(){
   for(const mesh of row.children){mesh.geometry.dispose();mesh.material.dispose()}
   row.clear()
   selected=tween=null
 }
 function build(pieces){
   clear()
   selected=pieces
   const full=new T.Box3(),size=new T.Vector3()
   pieces.forEach(({id,items},i)=>{
     const original=parts[id],g=componentGeometry(original.geometry,items),m=original.material.clone()
     m.uniforms.section.value.set(0,0,0,-1)
     m.uniforms.wave.value.z=-1
     m.uniforms.tint.value.set(swatches[i%swatches.length]).convertLinearToSRGB()
     m.uniforms.alpha.value=1;m.depthWrite=true
     const part=new T.Mesh(g,m)
     part.userData.id=i
     size.max(g.boundingBox.getSize(new T.Vector3()))
     full.union(g.boundingBox)
     row.add(part)
   })
   const center=full.getCenter(new T.Vector3())
   const count=pieces.length
   const cols=Math.max(2,Math.min(count,Math.round(Math.sqrt(count*size.y/Math.max(.012,size.x)))))
   const rows=Math.ceil(count/cols)
   box=full.clone()
   row.children.forEach((mesh,i)=>{
     const r=Math.floor(i/cols)
     const offsetX=(i%cols-(Math.min(cols,count-r*cols)-1)/2)*size.x*1.11
     const offsetY=((rows-1)/2-r)*size.y*1.12
     const goal=center.clone().add(new T.Vector3(offsetX,offsetY,0))
     const shift=goal.sub(mesh.geometry.boundingBox.getCenter(new T.Vector3()))
     mesh.userData.shift=shift
     box.union(mesh.geometry.boundingBox.clone().translate(shift))
   })
 }
 function move(t){
   row.children.forEach(m=>m.position.copy(m.userData.shift).multiplyScalar(t))
 }
 function update(state,reduced){
   if(!state){if(selected)clear();return null}
   const first=state.pieces!==selected
   if(first)build(state.pieces)
   const solo=row.children[state.solo]
   for(const mesh of row.children)mesh.visible=!solo||solo===mesh
   const goal=solo?0:state.spread/100
   const from=first?0:row.userData.fraction
   tween=null
   if(!reduced&&!solo&&state.animate&&Math.abs(goal-from)>.01){
     tween={start:performance.now(),from,goal}
     move(from);row.userData.fraction=from
   }else{move(goal);row.userData.fraction=goal}
   return solo?solo.geometry.boundingBox:box
 }
 function tick(now){
   if(!tween)return false
   const t=T.MathUtils.clamp((now-tween.start)/780,0,1)
   move(row.userData.fraction=T.MathUtils.lerp(tween.from,tween.goal,t*t*(3-2*t)))
   if(t>=1)tween=null
   return true
 }
 function hit(ray){
   return ray.intersectObjects(row.children.filter(m=>m.visible),false)[0]?.object.userData.id
 }
 return {update,tick,hit}
}
