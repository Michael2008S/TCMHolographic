import {limbFor} from './limbs.js'
import {passagePlayer} from './passagePlayer.js'
import {disassembly} from './disassembly.js'
import {tissue} from './transparency.js'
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
 ['ribs','胸廓','#d1e3df'],['spine','颈胸椎','#c4dcd8'],['pelvis','腰骶与肩髋骨','#c3d9cf'],['arms','上肢长骨','#e3e4d7'],['legs','下肢骨','#dde5dc'],
 ['skull','颅面骨','#eadcc7'],['jaw','下颌骨','#dfc9ae'],['eyes','巩膜','#cce5e4'],['iris','虹膜','#43b1b6'],['ocular','眼外肌群','#f38374'],['orbital','眶周神经','#ffce53'],
 ['hands','手骨','#eae0d4'],['feet','足骨','#eae0d4'],['palm','手内肌','#ff856f'],['sole','足内肌','#ec8674'],['forearm','前臂肌','#ed7563'],['calf','小腿肌','#ea7264'],
 ['arteries','大动脉','#fe665c'],['veins','主要静脉','#549bfc'],['armFlow','上肢动脉','#ff8b74'],['legFlow','股动脉','#f27a62']
]
export const systems=[
 ['内脏','lungs airway heart liver gall digestive spleen pancreas small colon kidneys bladder'],
 ['神经','brain nerves orbital'],['肌肉','torso diaphragm upper lower forearm calf palm sole ocular'],['骨骼','ribs spine pelvis arms legs skull jaw hands feet'],['呼吸','lungs airway vessels diaphragm'],
 ['头面','skull jaw eyes iris ocular orbital'],['眼眶','eyes iris ocular orbital nerves'],['手部','hands palm'],['足部','feet sole'],['血管','heart arteries veins armFlow legFlow'],['腹部','liver gall spleen pancreas small colon']
]
export const groups={...base.groups,...atlas.groups}
export const entries=Object.fromEntries(catalog.map(([id,label,color,link])=>[id,{id,label,color,link}]))
export async function createOrgans(scene){
 const decoded=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const root=new T.Group(), parts={}
 const plane=new T.Vector4(0,0,0,-1)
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
   const mat=new T.ShaderMaterial({
     uniforms:{wave:{value:new T.Vector3(geometry.boundingBox.min.y,geometry.boundingBox.max.y,-1)},accent:{value:new T.Color()},section:{value:plane},tint:{value:new T.Color(tint).convertLinearToSRGB()},alpha:{value:1}},
     transparent:true,side:T.DoubleSide,forceSinglePass:true,
     vertexShader:'varying vec3 N,world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec3 N,world;uniform vec4 section;uniform vec3 tint,wave,accent;uniform float alpha;
      void main(){
        float dist=dot(section,vec4(world,1.));
        float border=1.-smoothstep(.0004,.001+fwidth(dist),abs(dist));
        if(dist>0.)discard;
        vec3 n=normalize(N);
        if(n.z<0.)n=-n;
        float d=max(0.,dot(n,normalize(vec3(-.55,.72,.62))));
        float s=pow(max(0.,dot(n,normalize(vec3(-.23,.65,.95)))),22.);
        float edge=pow(1.-clamp(n.z,0.,1.),2.);
        vec3 shade=tint*(.44+.57*d)+s*.15+vec3(.21,.32,.32)*edge;
        if(length(section.xyz)>.5&&!gl_FrontFacing)shade*=.66;
        if(wave.z>=0.){
          float y=(world.y-wave.x)/max(.001,wave.y-wave.x);
          float light=1.-smoothstep(.02,.27,abs(y-(1.25-1.5*wave.z)));
          shade=mix(shade,accent,.24+.48*light)+light*.36;
        }
        gl_FragColor=vec4(mix(shade,vec3(1.,.84,.5),border),max(border,alpha));
      }`
   })
   const mesh=new T.Mesh(geometry,mat);mesh.name=id;parts[id]=mesh;root.add(mesh)
 }
 const plate=disassembly(scene,parts)
 function update(mode,l){
   if(mode==='anatomy'&&l.plate){root.visible=false;return}
   plane.set(0,0,0,-1)
   if(mode==='anatomy'&&l.slice&&!l.xray){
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
   const selected=live?['lungs','heart','airway','diaphragm']:link?l.relation.targets:mode==='anatomy'?l.selected:[l.overlay]
   for(const m of root.children){
     const alpha=l.xray?.[tissue[m.name]]
     m.visible=l.xray?alpha>0:(selected.includes(m.name)||!!l.extra?.includes(m.name))
     if(!m.visible)continue
     m.userData.rhythmic=live||mode==='anatomy'
     m.material.uniforms.wave.value.z=-1
     const color=link?l.relation.colors[selected.indexOf(m.name)]:entries[m.name].color
     m.material.uniforms.tint.value.set(color).convertLinearToSRGB()
     const veil=selected.length>1&&(['lungs','brain','diaphragm'].includes(m.name)||m.name==='heart'&&selected.includes('arteries'))
     m.material.uniforms.alpha.value=alpha??(l.extra?.includes(m.name)?.65:veil?.37:.97)
     m.renderOrder=l.xray?({organ:-5,nerve:-4,vessel:-3,bone:-2,muscle:-1})[tissue[m.name]]:veil?-1:-2
     m.material.depthWrite=l.xray?alpha===1:!veil
   }
 }
 function bounds(id){
    return parts[id]?.geometry.boundingBox.clone()
 }
 function hit(ray){
   return ray.intersectObjects(root.children.filter(m=>m.visible),false).find(({point:p})=>p.x*plane.x+p.y*plane.y+p.z*plane.z+plane.w<=0)?.object.name
 }
 // Pivots are derived from the registered meshes, not the scene origin.
 const animated=['lungs','diaphragm','heart','ribs'].map(id=>{
   const mesh=parts[id],box=mesh.geometry.boundingBox,pivot=box.getCenter(new T.Vector3())
   if(id==='lungs')pivot.y=box.max.y
   return {id,mesh,pivot}
 })
 function motion(breath,beat){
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
 return {update,bounds,hit,motion,plane,illuminate,plate,passage:passagePlayer(parts)}
}
