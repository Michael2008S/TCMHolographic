import * as T from 'three'
import atlas from '../data/atlas.json'
import bytes from '../data/atlas.bin'
import base from '../data/anatomy.json'
import packed from '../data/anatomy.bin'

// key, name, display color, linked meridian (curriculum navigation only)
export const catalog=[
 ['lungs','肺轮廓','#78deda','LU'],['airway','气道','#c1fff3','LU'],['vessels','肺部血管','#78aff4','LU'],
 ['heart','心脏','#ff8272','HT'],['liver','肝脏','#be655c','LR'],['gall','胆囊','#a0cd70','GB'],
 ['digestive','食管与胃','#ffb988','ST'],['spleen','脾脏','#cf87b3','SP'],['pancreas','胰腺','#efbc62'],
 ['small','小肠','#fab28b','SI'],['colon','大肠','#da8a70','LI'],['kidneys','双肾','#ea7468','KI'],
 ['bladder','膀胱','#dbad62','BL'],['brain','脑','#e1a699'],['nerves','部分脑神经','#ffe772'],
 ['diaphragm','膈肌','#bb7478'],['torso','颈胸腹肌','#e68f81'],['upper','肩臂肌','#ec8978'],['lower','髋腿肌','#df8175'],
 ['ribs','胸廓','#d1e3df'],['spine','颈胸椎','#c4dcd8'],['pelvis','腰骶与肩髋骨','#c3d9cf'],['arms','上肢长骨','#e3e4d7'],['legs','下肢骨','#dde5dc']
]
export const systems=[
 ['内脏','lungs airway heart liver gall digestive spleen pancreas small colon kidneys bladder'],
 ['神经','brain nerves'],['肌肉','torso diaphragm upper lower'],['骨骼','ribs spine pelvis arms legs'],['呼吸','lungs airway vessels diaphragm']
]
export const groups={...base.groups,...atlas.groups}
export const entries=Object.fromEntries(catalog.map(([id,label,color,link])=>[id,{id,label,color,link}]))
export async function createOrgans(scene){
 const decoded=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const root=new T.Group(), parts={}
 scene.add(root)
 for(const [id,label,tint] of catalog){
   const data=base.groups[id]?packed:new Uint8Array(decoded)
   const g=groups[id]
   const geometry=new T.BufferGeometry()
   const xyz=new Int16Array(data.buffer,data.byteOffset+g.offset,g.vertices*3)
   geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from(xyz,n=>n/32000),3))
   geometry.setIndex(new T.BufferAttribute(new Uint32Array(data.buffer,data.byteOffset+g.facesOffset,g.indices),1))
   geometry.computeVertexNormals()
   geometry.computeBoundingBox()
   const mat=new T.ShaderMaterial({
     uniforms:{tint:{value:new T.Color(tint).convertLinearToSRGB()},alpha:{value:1}},
     transparent:true,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:'varying vec3 N;void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec3 N;uniform vec3 tint;uniform float alpha;
      void main(){
        vec3 n=normalize(N);
        if(n.z<0.)n=-n;
        float d=max(0.,dot(n,normalize(vec3(-.55,.72,.62))));
        float s=pow(max(0.,dot(n,normalize(vec3(-.23,.65,.95)))),22.);
        float edge=pow(1.-clamp(n.z,0.,1.),2.);
        gl_FragColor=vec4(tint*(.44+.57*d)+s*.15+vec3(.21,.32,.32)*edge,alpha);
      }`
   })
   const mesh=new T.Mesh(geometry,mat);mesh.name=id;parts[id]=mesh;root.add(mesh)
 }
 function update(mode,l){
   const link=mode==='relations'
   root.visible=link||mode==='anatomy'||!!l.overlay
   if(!root.visible)return
   const selected=link?l.relation.targets:mode==='anatomy'?l.selected:[l.overlay]
   for(const m of root.children){
     m.visible=selected.includes(m.name)
     if(!m.visible)continue
     const color=link?l.relation.colors[selected.indexOf(m.name)]:entries[m.name].color
     m.material.uniforms.tint.value.set(color).convertLinearToSRGB()
     const veil=selected.length>1&&['lungs','brain','diaphragm'].includes(m.name)
     m.material.uniforms.alpha.value=veil?.37:.97
     m.renderOrder=veil?-1:-2
     m.material.depthWrite=!veil
   }
 }
 function bounds(id){
    return parts[id]?.geometry.boundingBox.clone()
 }
 function hit(ray){
   return ray.intersectObjects(root.children.filter(m=>m.visible),false)[0]?.object.name
 }
 return {update,bounds,hit}
}
