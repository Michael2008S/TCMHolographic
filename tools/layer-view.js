import * as T from 'three'
async function decode({parts,data},color){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const buffer=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const group=new T.Group()
 let offset=0
 const read=(Type,n)=>{
   const start=offset
   offset+=n*Type.BYTES_PER_ELEMENT
   return new Type(buffer.slice(start,offset))
 }
 for(const {key,vertices,indices,ranges} of parts){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(read(Int16Array,vertices*3),n=>n/32000),3))
   geo.setIndex(new T.BufferAttribute(read(Uint32Array,indices),1))
   geo.computeVertexNormals()
   const material=new T.MeshStandardMaterial({color,roughness:.8,transparent:true,depthWrite:false})
   const mesh=new T.Mesh(geo,material)
   mesh.name=key;mesh.userData.ranges=ranges
   mesh.renderOrder=color===0xff9880?2:1
   group.add(mesh)
 }
 return group
}
export function mountLayers(layers,scene,body,render){
 const el=id=>document.getElementById(id)
 const loaded={},pending={}
 function load(id){
   return pending[id]??=decode(layers[id],id==='bones'?0xfff3ce:0xff9880).then(group=>{
     group.visible=false
     scene.add(group)
     loaded[id]=group
     return group
   }).catch(e=>{delete pending[id];throw e})
 }
 body.renderOrder=3
 function skin(){
   const opacity=Number(el('skin').value)/100
   body.material.transparent=opacity<1
   body.material.depthWrite=opacity===1
   body.material.opacity=opacity
   body.material.needsUpdate=true
   render()
 }
 el('skin').oninput=skin
 for(const id of ['bones','muscles']){
   const input=el(id)
   input.oninput=async()=>{
     if(Number(input.value)&&el('skin').value==='100'){el('skin').value='20';skin()}
     if(!loaded[id]){
       if(!Number(input.value))return
       input.disabled=true
       try{
         await load(id)
       }catch{
         el('layerStatus').textContent='图层解压失败，请检查浏览器 gzip 支持。'
         input.value='0'
         return
       }finally{input.disabled=false}
     }
     const opacity=Number(input.value)/100
     loaded[id].visible=opacity>0
     for(const mesh of loaded[id].children)mesh.material.opacity=opacity
     el('layerStatus').textContent='骨骼 '+el('bones').value+'% · 肌肉 '+el('muscles').value+'% · 选点仍在原体表'
     render()
   }
 }
 el('skinOnly').onclick=()=>{
   for(const id of ['bones','muscles']){el(id).value='0';el(id).oninput()}
   el('skin').value='100';skin()
 }
 return load
}
