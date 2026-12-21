import * as T from 'three'
import {cardiacMotion} from './leafletMotion.js'
import {breathingMotion} from './studyMotion.js'
import {bindDistance} from './organSurface.js'
import {refineCarpal} from './surface.js'
import {sameLungView} from './lungLobes.js'
import {familyColor} from './handMuscles.js'
import {swatches} from './segments.js'

export function componentGeometry(geometry,items){
 const g=new T.BufferGeometry()
 for(const key of ['position','normal','travel'])if(geometry.hasAttribute(key))g.setAttribute(key,geometry.getAttribute(key))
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
 let selected,box,tween,anchor,window3D,full,animateStudy,subject
 function clear(){
   for(const mesh of row.children){mesh.geometry.dispose();mesh.material.dispose()}
   row.clear()
   selected=tween=anchor=window3D=full=animateStudy=subject=null
 }
 function build(pieces){
   clear()
   selected=pieces
   full=new T.Box3()
   const size=new T.Vector3()
   pieces.forEach(({id,items,group,finger},i)=>{
     const original=parts[id]
     if(id==='airway')bindDistance(id,original.geometry,parts.heart.geometry.boundingBox)
     const source=componentGeometry(original.geometry,items),m=original.material.clone()
     const g=group==='腕骨'||finger?refineCarpal(source,items[0]):source
     m.uniforms.section.value.set(0,0,0,-1)
     m.uniforms.wave.value.z=-1
     m.uniforms.motion.value.set(-1,-1)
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
 // Keep the highlight and its callout on source vertices, even for a
 // hollow or crescent-shaped mesh whose box centre is in empty space.
 function onSurface(mesh,target){
   const g=mesh.geometry,xyz=g.attributes.position,p=new T.Vector3(),best=new T.Vector3()
   let min=Infinity
   for(const i of g.index.array){
     p.fromBufferAttribute(xyz,i)
     const d=p.distanceToSquared(target)
     if(d<min){min=d;best.copy(p);mesh.userData.surfaceIndex=i}
   }
   return best
 }
 function inspect({study,pieces,focus,solo,family}){
   const active=row.children[focus],piece=pieces[focus],isolated=solo>=0
   let bounds=isolated?active.geometry.boundingBox:full
   let mid=active.geometry.boundingBox.getCenter(new T.Vector3())
   window3D=null
   if(!isolated&&piece.id==='lungLobes'){
     bounds=new T.Box3()
     pieces.forEach((p,i)=>{if(p.id==='lungLobes')bounds.union(row.children[i].geometry.boundingBox)})
   }else if(family){
     bounds=new T.Box3()
     pieces.forEach((p,i)=>{if(p.family===piece.family)bounds.union(row.children[i].geometry.boundingBox)})
   }else if(study==='ankle'&&!isolated){
     // Start from actual foot bounds so switching sides or selecting a
     // long shin bone never frames a knee in place of the foot.
     const foot=new T.Box3()
     pieces.forEach((p,i)=>{if(p.id==='feet')foot.union(row.children[i].geometry.boundingBox)})
     const center=foot.getCenter(new T.Vector3())
     const radius=foot.getSize(new T.Vector3()).length()*.61
     if(piece.id==='legs')mid=onSurface(active,center)
     if(piece.toe!=null&&piece.position)center.lerp(mid,.68)
     const r=piece.position?radius*.58:radius
     window3D=new T.Vector4(center.x,center.y,center.z,r)
     bounds=new T.Box3().setFromCenterAndSize(center,new T.Vector3().setScalar(r*1.85))
   }else if(study==='wrist'&&!isolated){
     const carpus=new T.Box3()
     pieces.forEach((p,i)=>{if(p.group==='腕骨')carpus.union(row.children[i].geometry.boundingBox)})
     const center=carpus.getCenter(new T.Vector3())
     const nearest=onSurface(active,center)
     // A proximal muscle may lie entirely outside the wrist. Bring it
     // into the window without moving or stretching any anatomy.
     if(piece.finger||piece.group==='手内肌'||center.distanceTo(nearest)>.047)center.copy(mid)
     const radius=piece.finger?.044:piece.group==='手内肌'?Math.max(.044,active.geometry.boundingSphere.radius*1.24):.064
     window3D=new T.Vector4(center.x,center.y,center.z,radius)
     bounds=new T.Box3().setFromCenterAndSize(center,new T.Vector3().setScalar(radius*1.76))
     if(center.distanceTo(mid)>.042)mid=center
   }
   subject=active
   anchor=onSurface(active,mid)
   row.children.forEach((m,i)=>{
     const highlight=i===focus,p=pieces[i],u=m.material.uniforms
     m.visible=family?p.family===piece.family:highlight||!isolated&&sameLungView(piece,p)
     m.renderOrder=highlight?5:p.id==='lungs'?3:1
     m.material.depthWrite=highlight
     u.tint.value.set(highlight?'#ffcd70':family?familyColor(i):p.color).convertLinearToSRGB()
     u.alpha.value=highlight?1:family?.42:p.id==='lungs'?.055:
       p.id==='lungLobes'?.40:
       p.id==='handMuscles'?(p.group==='前臂肌'?.06:.105):
       p.id==='wristExtra'?(p.group==='腕周神经'?(piece.id==='wristExtra'?.36:.22):p.group===piece.group?.26:.04):
       piece.group==='腕周神经'?(p.group==='腕骨'?.30:p.id==='armFlow'?.42:p.id==='forearm'?.03:.11):
       study==='wrist'?(p.finger&&p.finger===piece.finger?.64:p.group==='腕骨'?.62:p.id==='armFlow'?.68:p.id==='forearm'?.085:.24):
       study==='ankle'?(piece.toe!=null&&p.toe===piece.toe?.71:p.group===piece.group?.46:p.id==='sole'?.11:.28):
       study==='pulmonary'?(p.id==='heart'||p.id==='diaphragm'?.16:p.parent===piece.parent?.53:.24):
       p.group===piece.group?.42:study==='cage'?.30:.18
     if(window3D)u.window3D.value.copy(window3D)
     else u.window3D.value.set(0,0,0,0)
   })
   return bounds
 }
 function update(state,reduced){
   if(!state){if(selected)clear();return null}
   const first=state.pieces!==selected
   if(first){
     build(state.pieces)
     if(state.study==='cardiac')animateStudy=cardiacMotion(state.pieces,row.children)
     if(['cage','pulmonary'].includes(state.study))animateStudy=breathingMotion(state.pieces,row.children)
   }
   if(state.study)return inspect(state)
   const solo=row.children[state.solo]
   const contextual=solo&&state.context&&state.pieces[state.solo].base
   for(const [i,mesh] of row.children.entries()){
     const active=mesh===solo,reference=contextual&&!active
     mesh.visible=!!(!solo||active||reference)
     if(!state.pieces[i].base)continue
     mesh.renderOrder=active?5:1
     mesh.material.depthWrite=!reference
     mesh.material.uniforms.alpha.value=reference?.15:1
     mesh.material.uniforms.tint.value.set(contextual?(active?'#ffd27a':'#86d1d4'):swatches[i%swatches.length]).convertLinearToSRGB()
   }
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
   const hits=ray.intersectObjects(row.children.filter(m=>m.visible),false)
   const center=window3D&&new T.Vector3().copy(window3D)
   // Prefer the highlighted and solid surfaces. Faint context is still
   // selectable where it does not cover a more prominent structure.
   const visible=hits.filter(h=>!center||center.distanceTo(h.point)<window3D.w*.94)
   const hit=visible.find(h=>h.object.material.uniforms.alpha.value===1)
     ||visible.find(h=>h.object.material.uniforms.alpha.value>=.1)||visible[0]
   return hit?.object.userData.id
 }
 function motion(breath,beat,airPhase,cardiac){animateStudy?.(breath,beat,airPhase,cardiac)}
 function trackedAnchor(){
   if(!subject)return
   anchor.fromBufferAttribute(subject.geometry.attributes.position,subject.userData.surfaceIndex)
   return subject.localToWorld(anchor.clone())
 }
 return {update,tick,hit,motion,anchor:trackedAnchor,get meshes(){return row.children}}
}
