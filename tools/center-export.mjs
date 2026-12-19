import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {Vector3,Quaternion} from 'three'
import {reviewTracks,sha,files,distance} from './atlas-anchors.mjs'
import {revisedLine} from './center-line.js'

function lungBuffer(bytes,changes,notes){
 if(!changes.length)return bytes
 const start=20+bytes.readUInt32LE(12)
 const m=JSON.parse(bytes.subarray(20,start)),bin=Buffer.from(bytes.subarray(start))
 const node=name=>m.nodes.find(n=>n.name===name)
 function array(i){
   const a=m.accessors[i],v=m.bufferViews[a.bufferView]
   if(a.type!=='VEC3'||a.componentType!==5126||v.byteStride||a.sparse)throw Error('不支持的肺经网格格式')
   return new Float32Array(bin.buffer,bin.byteOffset+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*3)
 }
 function bounds(id){
   const a=m.accessors[id],values=array(id)
   for(const [key,op] of [['min',Math.min],['max',Math.max]])if(a[key])a[key]=[0,1,2].map(j=>op(...values.filter((_,k)=>k%3===j)))
 }
 for(const {path,line} of changes){
   const side=path.id.at(-1),flow=node('LU_flow_'+side),anim=m.animations[0]
   const channel=anim.channels.find(c=>m.nodes[c.target.node]===flow)
   const output=anim.samplers[channel.sampler].output,frames=array(output)
   const attr=m.meshes[node('LU_path_'+side).mesh].primitives[0].attributes
   const pos=array(attr.POSITION),norm=array(attr.NORMAL)
   if(pos.length!==line.length*36||frames.length!==line.length*3)throw Error('肺经管线采样数变化')
   const tangent=(points,i)=>new Vector3(...points[Math.min(points.length-1,i+1)]).sub(new Vector3(...points[Math.max(0,i-1)])).normalize()
   for(const [i,p] of line.entries()){
     if(distance(p,path.line[i])===0&&line[i-1]===path.line[i-1]&&line[i+1]===path.line[i+1])continue
     const from=new Vector3(...path.line[i]),to=new Vector3(...p)
     const q=new Quaternion().setFromUnitVectors(tangent(path.line,i),tangent(line,i))
     for(let j=36*i;j<36*(i+1);j+=3){
       const v=new Vector3().fromArray(pos,j).sub(from)
       if(v.length()>.005)throw Error('管线顶点排序已变化')
       v.applyQuaternion(q).add(to).toArray(pos,j)
       new Vector3().fromArray(norm,j).applyQuaternion(q).toArray(norm,j)
     }
     frames.set(p,i*3)
   }
   flow.translation=line[0]
   for(const {key,at} of path.marks)if(notes[key]){
     const n=node(key),{triangle,weights}=notes[key]
     n.translation=line[at]
     Object.assign(n.extras,{triangle,weights,review:'prototype'})
   }
   for(const id of [output,attr.POSITION,attr.NORMAL])bounds(id)
 }
 const json=Buffer.from(JSON.stringify(m)),size=Math.ceil(json.length/4)*4
 const header=Buffer.alloc(20+size,32)
 bytes.copy(header,0,0,20)
 header.writeUInt32LE(header.length+bin.length,8)
 header.writeUInt32LE(size,12)
 json.copy(header,20)
 return Buffer.concat([header,bin])
}

export function packageModel(report){
 const revisions=report.tasks.filter(t=>t.category==='修改复审')
 if(!revisions.length||revisions.some(t=>t.status!=='通过'))throw Error('需逐项通过当前草案复审')
 const notes=Object.fromEntries(revisions.filter(t=>t.point).map(t=>[t.point,{...t.proposal,proposed:{position:t.proposal.surface}}]))
 const edits=new Map((report.samples||[]).map(s=>[s.track+'/'+s.at,s]))
 const pack=JSON.parse(readFileSync('data/paths.json'))
 const lung=[]
 for(const path of reviewTracks(report.anchors)){
   const line=revisedLine(path,report.anchors,notes,edits)
   if(path.route!=='GV'&&!line.some((p,i)=>p!==path.line[i]))continue
   if(line.some((p,i)=>i&&distance(p,line[i-1])<1e-8))throw Error('相邻采样点重合 '+path.id)
   if(path.route==='LU'){lung.push({path,line});continue}
   const [route,index,type]=path.id.split('-')
   const r=pack.routes.find(r=>r.id===route),side=r.sides[index]
   side[type]=line
   r.review='pending'
   for(const {key,at} of path.marks)if(notes[key]){
     const {triangle,weights}=notes[key]
     const m=side.marks.find(m=>m.at===at&&!!m.branch===(type==='branch'))
     Object.assign(m,{triangle,weights,position:line[at]})
   }
 }
 const bytes=readFileSync('data/lung-meridian.glb')
 if(sha(bytes)!==files['lung-meridian.glb']||sha(readFileSync('data/paths.json'))!==files['paths.json'])throw Error('底图版本变化')
 const glb=lungBuffer(bytes,lung,notes)
 pack.sha256=sha(glb)
 const paths=JSON.stringify(pack)
 const manifest={modelId:report.modelId,base:report.base,status:'pending',files:{'lung-meridian.glb':pack.sha256,'paths.json':sha(paths)},revisions:revisions.map(({key,digest})=>({key,digest}))}
 return {'lung-meridian.glb':glb,'paths.json':paths,'review-manifest.json':JSON.stringify(manifest,null,2)}
}
export function exportModel(report,dir){
 const result=packageModel(report)
 mkdirSync(dir)
 for(const [name,content] of Object.entries(result))writeFileSync(join(dir,name),content,{flag:'wx'})
}
