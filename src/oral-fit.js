import * as T from 'three'
import {channels} from './routes.js'
import {oralModel} from './oral-model.js'

function skinPoint(body,code){
 const m=channels[code.slice(0,2)].sides[0].marks.find(a=>a.id===code)
 const point=new T.Vector3()
 m.weights.forEach((w,i)=>point.addScaledVector(new T.Vector3().fromBufferAttribute(body.attributes.position,body.index.getX(3*m.triangle+i)),w))
 if(point.distanceTo(new T.Vector3(...m.position).sub(new T.Vector3(...m.overlayOffset)))>.000005)throw Error('口周底图不匹配')
 return point
}
// Two midline correspondences with the transverse axis held fixed.
// This determines a display transform only, not an anatomical calibration.
export function fitMouth(body){
 const upper=skinPoint(body,'GV27'),lower=skinPoint(body,'CV24')
 const a=new T.Vector3(0,14,25),b=new T.Vector3(0,-25,-2)
 const local=b.clone().sub(a),world=lower.clone().sub(upper)
 const scale=world.length()/local.length()
 const rotation=new T.Quaternion().setFromUnitVectors(local.normalize(),world.normalize())
 const origin=upper.clone().sub(a.clone().multiplyScalar(scale).applyQuaternion(rotation))
 const matrix=new T.Matrix4().compose(origin,rotation,new T.Vector3().setScalar(scale))
 const {parts,model,span}=oralModel()
 const gum=parts.牙龈.getObjectByName('上牙龈')
 const hit=new T.Raycaster(new T.Vector3(0,14,40),new T.Vector3(0,0,-1)).intersectObject(gum)[0]
 if(!hit)throw Error('缺少牙龈表面')
 const candidate=hit.point.clone().applyMatrix4(matrix)
 const marker=new T.Mesh(new T.SphereGeometry(1.4,24,16),new T.MeshBasicMaterial({color:0xffde57,depthTest:true,transparent:true}))
 marker.position.copy(hit.point)
 marker.renderOrder=8
 parts.口唇.visible=false
 model.add(marker)
 parts['龈交候选']=marker
 const skin=body.clone().applyMatrix4(matrix.clone().invert())
 const ids=[],p=skin.attributes.position
 for(let i=0;i<skin.index.count;i+=3){
   const tri=[0,1,2].map(k=>skin.index.getX(i+k))
   if(tri.every(k=>Math.abs(p.getX(k))<65&&Math.abs(p.getY(k))<65&&p.getZ(k)>-55))ids.push(...tri)
 }
 skin.setIndex(ids)
 const mesh=new T.Mesh(skin,new T.MeshBasicMaterial({color:0x72e5d9,transparent:true,opacity:.28,wireframe:true,depthWrite:false}))
 parts['全身口周网格']=mesh
 model.add(mesh)
 return {model,parts,span,matrix,candidate,face:hit.faceIndex,upper,lower}
}
