import * as T from 'three'
import {channels} from './routes.js'
import {passages} from './passages.js'
import {makeRoute} from './passagePlayer.js'
const {clamp,smoothstep}=T.MathUtils
const v=()=>new T.Vector3()
const at=(p,t)=>t<p[1]?0:t<p[2]?1:t<p[3]?2:3
export function breathPose(time){
 const t=clamp(time,0,1)
 // A single slowed observation. Decelerate before changing direction and
 // retrace the sampled centre-line, without inventing new distal surfaces.
 const inward=t<.5,progress=.5-.5*Math.cos(2*Math.PI*t)
 const stage=at([0,.16,.49,.83],t)
 return {stage,progress,inward}
}
function airway(id,source){
 const path=makeRoute(passages[id],source.parts)
 const phases=['从胸廓靠近气道','跟随吸气示意前进','沿呼气方向返回','回到胸廓外侧']
 const hint=['从外部看两侧分支，顺着导览线进入。','观察分叉与转向，轮廓由模型截面插值。','镜头沿原路后退。亮点只提示观察方向。','比较左右两侧的外形，再选择另一条路线。']
 return {...path,seconds:34,stops:[0,.23,.55,.89],title:passages[id].title+' · 一次呼吸',
   frame(w,h,t,x,y,outer){
     const {stage,progress}=breathPose(t)
     const camera=path.render(w,h,progress,x,y,outer)
     return {camera,stage,label:phases[stage],hint:hint[stage],phase:progress}
   }}
}

// The guide floats above the actual surface. Use nearby vertex normals to
// choose a camera side, damp the result in path space instead of frame time.
// Do not draw interpolation across a branch jump.
function orientations(g,sample){
 const pos=g.attributes.position,norm=g.attributes.normal
 const temp=v(),p=v(),dirs=[]
 for(let i=0;i<=160;i++){
   if(!sample(i/160,p)){dirs.push(null);continue}
   let best=Infinity,idx=0
   for(let k=0;k<pos.count;k++){
     const distance=temp.fromBufferAttribute(pos,k).distanceToSquared(p)
     if(distance<best){best=distance;idx=k}
   }
   const n=v().fromBufferAttribute(norm,idx).normalize()
   if(n.lengthSq()<.1)n.set(0,0,1)
   dirs.push(n)
 }
 return dirs.map((d,i)=>{
   if(!d)return null
   const sum=d.clone().multiplyScalar(2)
   for(const side of [-1,1])for(let k=1;k<=6;k++){
     const next=dirs[i+k*side]
     if(!next||next.dot(d)<-.25)break
     sum.addScaledVector(next,1-k/7)
   }
   return sum.normalize()
 })
}
function meridian(id,source){
 const r=channels[id],side=r.sides?.[0],{sample,progress}=source.journey(id)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.002,10)
 const normals=orientations(source.geometry,sample)
 const body=new T.Mesh(source.geometry,new T.MeshPhongMaterial({color:0x487b82,shininess:33,transparent:true,opacity:.7,side:T.DoubleSide}))
 const light=new T.DirectionalLight(0xcdffff,2.1)
 const fill=new T.HemisphereLight(0xb6f6ff,0x2c4859,1.55)
 scene.add(body,light,fill)
 const tubeMaterial=new T.MeshBasicMaterial({color:0x4bdcca,transparent:true,opacity:.78})
 const timeline=id==='LU'?[source.lung]:[side.line,side.branch].filter(Boolean)
 for(const track of timeline){
   const curve=new T.CatmullRomCurve3(track.map(item=>v().fromArray(item)))
   const line=new T.Mesh(new T.TubeGeometry(curve,Math.max(160,2*track.length),.00165,6,false),tubeMaterial)
   line.renderOrder=2;scene.add(line)
 }
 const orb=new T.SphereGeometry(1,14,9)
 const pearl=new T.MeshBasicMaterial({color:0xa0eadd})
 const nodes=r.points.map((point,i)=>{
   const m=new T.Mesh(orb,pearl)
   m.position.fromArray(id==='LU'?source.marks[i]:side.marks[i].position)
   m.scale.setScalar(.0037)
   scene.add(m);return m
 })
 const halo=new T.Mesh(orb,new T.MeshBasicMaterial({color:0xffd27c,transparent:true,opacity:.29,depthWrite:false,depthTest:false}))
 const focus=new T.Mesh(orb,new T.MeshBasicMaterial({color:0xffe8b0,transparent:true,depthTest:false}))
 focus.scale.setScalar(.009);focus.renderOrder=5;halo.renderOrder=4
 scene.add(halo,focus)
 const tail=Array.from({length:19},(_,i)=>{
   const bead=new T.Mesh(orb,new T.MeshBasicMaterial({color:0xffc56a,transparent:true,depthWrite:false,opacity:.82*(1-i/20)}))
   bead.scale.setScalar(.0045*(1-i/24))
   bead.renderOrder=4;scene.add(bead);return bead
 })
 const up=new T.Vector3(0,1,0),center=v()
 const seconds=Math.min(92,Math.max(34,progress.length*1.45))
 const stops=[0,1,2,3].map(i=>progress[Math.round((progress.length-1)*i/3)])
 const name=i=>r.points[i].name+' '+r.points[i].id
 function frame(w,h,t,x,y,outside){
   const next=progress.findIndex(p=>p>t)
   const i=next<0?progress.length-1:Math.max(0,next-1)
   const valid=sample(t,center)
   if(!valid)center.copy(nodes[i].position).lerp((nodes[i+1]||nodes[i]).position,.5)
   halo.visible=focus.visible=valid
   halo.position.copy(center);focus.position.copy(center)
   halo.scale.setScalar(.015+.004*Math.sin(t*seconds*5))
   tail.forEach((bead,j)=>{
     const u=t-(j+1)*.045/seconds
     bead.visible=valid&&u>=0&&sample(u,bead.position)
   })
   const u=t*160,idx=Math.floor(u),normal=normals[idx]?.clone()||v().set(0,.1,1)
   if(normals[idx+1])normal.lerp(normals[idx+1],u-idx).normalize()
   const overview=outside||!valid
   const aim=overview?v().set(0,-.04,0):center.clone()
   const length=overview?Math.max(2.05,1.5*h/w):.245*Math.max(1,.8*h/w)
   if(overview)normal.set(0,.015,1)
   // Prevent sudden roll at the scalp and fingertips.
   normal.y=clamp(normal.y,-.77,.77)
   normal.applyAxisAngle(up,-x).normalize()
   const right=v().crossVectors(up,normal).normalize()
   normal.applyAxisAngle(right,clamp(y,-.66,.66))
   camera.position.copy(aim).addScaledVector(normal,length)
   camera.up.copy(up);camera.lookAt(aim)
   light.position.copy(camera.position).add(v().set(.23,.25,.12))
   camera.aspect=w/h;camera.updateProjectionMatrix()
   const stage=at(stops,t)
   const label=valid?name(i):'分支切换 · '+name(i)+' → '+name(i+1)
   const hint=!valid?'这里没有连续体表段，镜头退回全景。':t===1?'到达当前图谱的末个标记。':
     stage===0?r.summary:stage===1?'金色提示阅读顺序。转动视角观察附近的标记。':
     stage===2?'可切换全景，对照模型上的相对位置。':'沿体表路线看向'+name(r.points.length-1)+'。'
   return {camera,stage,label,hint,phase:t}
 }
 return {scene,frame,seconds,stops,title:r.name+' · 沿体表漫游',
   dispose(){
     const owned=new Set()
     scene.traverse(m=>{if(m.isMesh){owned.add(m.material);if(m.geometry!==source.geometry)owned.add(m.geometry)}})
     for(const resource of owned)resource.dispose()
   }}
}
export const flightScene=(id,source)=>['left','right'].includes(id)?airway(id,source):meridian(id,source)
