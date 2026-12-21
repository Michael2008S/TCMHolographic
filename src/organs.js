import {overlayIds} from './materials.js'
import {organSurface,bindDistance} from './organSurface.js'
import {limbFor} from './limbs.js'
import {passagePlayer} from './passagePlayer.js'
import {disassembly} from './disassembly.js'
import {tissue} from './transparency.js'
import * as T from 'three'
import atlas from '../data/atlas.json' with {type:'json'}
import base from '../data/anatomy.json' with {type:'json'}

import {catalog} from './structures.js'
export {catalog,systems} from './structures.js'
export const groups={...base.groups,...atlas.groups}
export const entries=Object.fromEntries(catalog.map(([id,label,color,link])=>[id,{id,label,color,link}]))
export function createOrgans(scene,store){
 const root=new T.Group(), parts={}
 const plane=new T.Vector4(0,0,0,-1)
 scene.add(root)
 function makeGeometry(id){
   const data=store.get(id),geometry=new T.BufferGeometry()
   if(!data){
     // Precomputed from the exact quantized mesh, for correct framing while loading.
     const box=store.boxes[id]
     geometry.boundingBox=new T.Box3(new T.Vector3().fromArray(box),new T.Vector3().fromArray(box,3))
     return geometry
   }
   const {positions:xyz,indices}=data
   geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz,n=>n/32000),3))
   geometry.setIndex(new T.BufferAttribute(indices,1))
   geometry.computeVertexNormals()
   geometry.computeBoundingBox()
   // One mesh holds both limbs. Cache per-side extents once, outside the
   // slider/render loop, so the depth never traverses the gap between hands.
   if(limbFor([id])){
     const boxes=geometry.userData.sides={L:new T.Box3(),R:new T.Box3()},v=new T.Vector3()
     const position=geometry.getAttribute('position')
     for(let i=0;i<position.count;i++){
       v.fromBufferAttribute(position,i)
       boxes[v.x<0?'R':'L'].expandByPoint(v)
     }
   }
   return geometry
 }
 for(const [id,label,tint] of catalog){
   const geometry=makeGeometry(id)
   const mat=organSurface(id,tint,plane,geometry.boundingBox)
   const mesh=new T.Mesh(geometry,mat);mesh.name=id;parts[id]=mesh;root.add(mesh)
 }
 // Study-only meshes share the same loading path. Keep these out of the
 // general layer registry and saved selections so 3.6 visits remain valid.
 const all={...parts}
 for(const [id,finish] of [['wristExtra','nerves'],['handMuscles','forearm'],['lungLobes','lungs']]){
   const g=makeGeometry(id)
   all[id]=new T.Mesh(g,organSurface(finish,'#91dfcf',plane,g.boundingBox))
   all[id].name=id
 }
 const plate=disassembly(scene,all)
 function selection(mode,l){
   if(mode==='vitals')return ['lungs','heart','airway','diaphragm']
   if(mode==='relations'||mode==='simulation')return l.relation.targets
   return mode==='anatomy'?l.selected:[l.overlay]
 }
 function missing(mode,l){
   if(!store.load)return []
   const ids=new Set([...selection(mode,l),...l.extra||[],...overlayIds(mode,l)])
   if(mode==='anatomy'&&l.plate?.study)for(const p of l.plate.pieces)ids.add(p.id)
   for(const diagram of l.diagrams||[])for(const id of diagram.relation.targets)ids.add(id)
   if(l.xray)for(const id of Object.keys(parts))if(l.xray[tissue[id]]>0&&(!l.xray.scope||l.xray.scope.ids.includes(id)))ids.add(id)
   return [...ids].filter(id=>id&&all[id]&&!all[id].geometry.index)
 }
 async function load(ids){
   await store.load(ids)
   for(const id of ids){
     const mesh=all[id]
     if(mesh.geometry.index)continue
     mesh.geometry.dispose()
     mesh.geometry=makeGeometry(id)
   }
 }
 function update(mode,l){
   if(mode==='anatomy'&&l.plate){root.visible=false;return}
   plane.set(0,0,0,-1)
   if(mode==='anatomy'&&l.slice&&!l.xray&&l.selected.every(id=>parts[id].geometry.index)){
     const {axis,depth}=l.slice,box=new T.Box3()
     const local=limbFor(l.selected),side=l.closeSide==='R'?'R':'L'
     for(const key of l.selected){
       const geometry=parts[key].geometry
       box.union(local?geometry.userData.sides[side]:geometry.boundingBox)
     }
     // On either limb start at the outside and cut toward the midline.
     const reverse=local&&axis==='x'&&side==='R'
     plane[axis]=reverse?-1:1
     const t=depth/100
     plane.w=reverse?T.MathUtils.lerp(box.min.x,box.max.x,t):-T.MathUtils.lerp(box.max[axis],box.min[axis],t)
   }
   const live=mode==='vitals'
   const link=mode==='relations'||mode==='simulation'
   root.visible=!!l.extra?.length||!!l.xray||live||link||mode==='anatomy'||!!l.overlay
   if(!root.visible)return
   const selected=selection(mode,l)
   for(const m of root.children){
     if(!m.geometry.index){m.visible=false;continue}
     const alpha=l.xray?.[tissue[m.name]]
     m.visible=l.xray?alpha>0&&(!l.xray.scope||l.xray.scope.ids.includes(m.name)):(selected.includes(m.name)||!!l.extra?.includes(m.name))
     if(!m.visible)continue
     bindDistance(m.name,m.geometry,parts.heart.geometry.boundingBox)
     m.userData.rhythmic=live||mode==='anatomy'
     m.material.uniforms.wave.value.z=-1
     const color=link?l.relation.colors[selected.indexOf(m.name)]:entries[m.name].color
     m.material.uniforms.tint.value.set(color).convertLinearToSRGB()
     const ribs=m.name==='ribs'&&selected.includes('lungs')
     const veil=ribs||selected.length>1&&(['lungs','brain','diaphragm'].includes(m.name)||m.name==='heart'&&selected.includes('arteries'))
     m.material.uniforms.alpha.value=alpha??(l.extra?.includes(m.name)?.65:ribs?.22:veil?.37:.97)
     m.renderOrder=l.xray?({organ:-5,nerve:-4,vessel:-3,bone:-2,muscle:-1})[tissue[m.name]]:veil?-1:-2
     m.material.depthWrite=l.xray?alpha===1:!veil
   }
 }
 function bounds(id){
    return parts[id]?.geometry.boundingBox.clone()
 }
 function hit(ray){
   return ray.intersectObjects(root.children.filter(m=>m.visible),false).find(({point:p})=>p.x*plane.x+p.y*plane.y+p.z*plane.z+plane.w<=0)
 }
 // Pivots are derived from the registered meshes, not the scene origin.
 const animated=['lungs','diaphragm','heart','ribs'].map(id=>{
   const mesh=parts[id],box=mesh.geometry.boundingBox,pivot=box.getCenter(new T.Vector3())
   if(id==='lungs')pivot.y=box.max.y
   return {id,mesh,pivot}
 })
 function motion(breath,beat,airPhase=-1,cardiac=-1){
   if(plate.meshes.length){plate.motion(breath,beat,airPhase,cardiac);return}
   for(const id of ['heart','diaphragm','lungs','airway','arteries','armFlow','legFlow']){
     const m=parts[id]
     if(m.visible)m.material.uniforms.motion.value.set(airPhase,id==='heart'?beat:cardiac)
   }
   for(const {mesh,id,pivot} of animated){
     if(id==='heart')mesh.scale.set(1-.115*beat,1-.075*beat,1-.1*beat)
     else if(id==='ribs')mesh.scale.set(1+.02*breath,1+.012*breath,1+.036*breath)
     else if(id==='lungs')mesh.scale.set(1+.04*breath,1+.078*breath,1+.065*breath)
     mesh.position.copy(pivot).multiply(mesh.scale).negate().add(pivot)
     if(id==='diaphragm')mesh.position.y-=.016*breath
     if(id==='heart'){
       mesh.rotation.z=.055*beat
       mesh.position.copy(pivot).multiply(mesh.scale).applyQuaternion(mesh.quaternion).negate().add(pivot)
       mesh.position.y-=.008*breath
       if(mesh.visible&&mesh.userData.rhythmic)mesh.material.uniforms.tint.value.set(entries.heart.color).convertLinearToSRGB().multiplyScalar(1+.45*beat)
     }
   }
 }
 function illuminate(id,color,phase,intensity){
   const u=parts[id].material.uniforms
   u.wave.value.z=phase
   u.accent.value.set(color).convertLinearToSRGB()
   u.alpha.value=.56+.42*intensity
 }
 function preparePassage(ids){
   const missing=ids.filter(id=>!parts[id].geometry.index)
   if(missing.length)return load(missing)
 }
 async function studyCopy(pieces){
   const ids=new Set(pieces.map(p=>p.id))
   if(ids.has('airway'))ids.add('heart')
   const pending=[...ids].filter(id=>!all[id].geometry.index)
   if(pending.length)await load(pending)
   // The offscreen plate may bind travel distances or isolate valve
   // vertices. Give it private buffers, including the study-only groups.
   return Object.fromEntries([...ids].map(id=>[id,{geometry:all[id].geometry.clone(),material:all[id].material}]))
 }
 return {update,missing,load,bounds,hit,motion,plane,illuminate,plate,parts,studyCopy,passage:passagePlayer(parts,preparePassage)}
}
