import {BufferAttribute,MeshPhongMaterial,DoubleSide} from 'three'
import {fieldLayers} from './fieldCatalog.js'

// The original normals and edges determine which vertices sit in a recess.
// A planar patch is unchanged. Normalize by incident edge lengths so that a
// change of units cannot alter a crease. No displacement or painted fibers.
export function reliefTint({attributes,index}){
 const {position,normal}=attributes,pos=position.array,norm=normal.array
 const edges=new Float32Array(position.count),sum=new Float32Array(position.count)
 const colors=new Uint8Array(position.count*3)
 function connect(a,b){
   const i=a*3,j=b*3,x=pos[j]-pos[i],y=pos[j+1]-pos[i+1],z=pos[j+2]-pos[i+2]
   const length=Math.sqrt(x*x+y*y+z*z)
   edges[a]+=length;edges[b]+=length
   sum[a]+=x*norm[i]+y*norm[i+1]+z*norm[i+2]
   sum[b]-=x*norm[j]+y*norm[j+1]+z*norm[j+2]
 }
 const faces=index.array
 for(let i=0;i<faces.length;i+=3){
   const a=faces[i],b=faces[i+1],c=faces[i+2]
   connect(a,b);connect(b,c);connect(c,a)
 }
 for(let v=0,j=0;v<position.count;v++,j+=3){
   const concave=edges[v]?sum[v]/edges[v]:0
   const value=Math.round(255*(1-Math.min(.50,Math.max(0,concave-.025)*1.55)))
   colors[j]=colors[j+1]=colors[j+2]=value
 }
 return new BufferAttribute(colors,3,true)
}

// Illustrative swatches, not measured tissue properties. Keep the tissue's
// gloss on a highlighted part. Changing opacity alone needs no new shader.
const finish={
 bone:[8,0x18191b],muscle:[17,0x372118],nerve:[30,0x352f26],
 artery:[52,0x563435],vein:[43,0x30465b]
}
const accent={focus:[0xffb63e,0x3c1f05],pin:[0x46e4cf,0x042e29]}
export const fieldMaterial=()=>new MeshPhongMaterial({side:DoubleSide,forceSinglePass:true,vertexColors:true})
export function shadePart(material,role,type,opacity){
 const highlight=accent[role]
 material.color.set(highlight?highlight[0]:fieldLayers[type][2])
 material.emissive.set(highlight?highlight[1]:0)
 material.shininess=finish[type][0]
 material.specular.setHex(finish[type][1])
 material.opacity=highlight?1:opacity
 const blend=material.opacity<1
 if(material.transparent!==blend){
   material.transparent=blend
   material.depthWrite=!blend
   material.needsUpdate=true
 }
}
