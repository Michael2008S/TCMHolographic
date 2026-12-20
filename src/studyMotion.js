import {valveControls} from './valveCycle.js'
import {Vector3} from 'three'

export const breathingSource={type:'节律资料',label:'NHLBI · 呼吸时膈肌与胸廓的变化',url:'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits'}
export const breathingNote='吸气时胸廓扩张，膈肌下降，肺的体积增大。动作幅度、亮带和时长为演示设定，不表示实测通气量。'

// Scope the toolbar to visible tissue. In particular, the branch and lobe
// views never pretend to be the same mesh. The spine is a fixed reference.
export function studyRhythm(plate){
 if(!plate?.study)return ''
 const {study,solo,focus,pieces}=plate,id=pieces[focus].id
 if(study==='cardiac')return (solo<0||pieces[focus].group==='瓣膜')?'heart':''
 if(study==='cage')return solo>=0&&id==='spine'?'':'air'
 if(study==='pulmonary')return id==='lungLobes'||solo>=0&&id!=='heart'?'air':'both'
 return ''
}
export function breathControls(plate){
 if(plate.study==='cardiac')return valveControls(plate)
 if(!studyRhythm(plate))return ''
 return '<div class="phaseMenu"><div class="sliceBox"><b>定格对照</b>'+
   '<button data-respire="0">呼气末</button><button data-respire="2.4">吸气末</button></div>'+
   '<p class="note">'+breathingNote+' <a target="_blank" rel="noreferrer" href="'+breathingSource.url+'">呼吸资料 ↗</a></p><button id="studyContrast" class="atlasLink">对照气机与呼吸</button></div>'
}

// All transforms are absolute. The same three.js matrices are used by
// rendering, ray picking, labels and spatial sampling. No vertex drift.
function pivotPose(mesh,pivot,x,y,z,angle=0,twist=0){
 mesh.scale.set(x,y,z)
 mesh.rotation.set(angle,0,twist)
 mesh.position.copy(pivot).multiply(mesh.scale).applyQuaternion(mesh.quaternion).negate().add(pivot)
}
export function breathingMotion(pieces,meshes){
 const apex=new Vector3(0,.50,0)
 const entries=meshes.map((mesh,i)=>{
   const {id}=pieces[i],box=mesh.geometry.boundingBox
   const pivot=box.getCenter(new Vector3())
   if(id==='diaphragm')pivot.y=box.min.y
   if(id==='ribs'){
     // Rotate around a posterior line near the spine, lifting the
     // anterior end with a smaller transverse excursion.
     pivot.set(0,pivot.y,-.042)
   }
   return {id,mesh,pivot}
 })
 return (breath,beat,airPhase)=>{
   for(const {id,mesh,pivot} of entries){
     if(!mesh.visible)continue
     if(id==='ribs')pivotPose(mesh,pivot,1+.022*breath,1,1+.017*breath,-.047*breath)
     if(id==='diaphragm')pivotPose(mesh,pivot,1,1-.106*breath,1)
     if(id==='lungs'||id==='lungLobes'||id==='airway'||id==='vessels'){
       // Use one affine map for all five lobes so the fissures stay together.
       pivotPose(mesh,apex,1+.035*breath,1+.069*breath,1+.057*breath)
       mesh.material.uniforms.motion.value.set(airPhase,-1)
     }
     if(id==='heart'){
       pivotPose(mesh,pivot,1-.115*beat,1-.075*beat,1-.1*beat,0,.055*beat)
       mesh.position.y-=.008*breath
     }
   }
 }
}
