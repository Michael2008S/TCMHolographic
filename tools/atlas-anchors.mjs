import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {channels} from '../src/routes.js'
import {book} from '../src/knowledge.js'

export const sha=data=>createHash('sha256').update(data).digest('hex')
export const files=Object.fromEntries(['lung-meridian.glb','paths.json','lung-knowledge.json','atlas.bin','atlas.json','anatomy.bin','anatomy.json'].map(name=>[name,sha(readFileSync('data/'+name))]))
const glb=readFileSync('data/lung-meridian.glb')
const length=glb.readUInt32LE(12)
const model=JSON.parse(glb.subarray(20,20+length))
const mesh=model.meshes[model.nodes.find(n=>n.name==='Body').mesh].primitives[0]
function view(id,type,components,C){
 const a=model.accessors[id],v=model.bufferViews[a.bufferView]
 const width=C.BYTES_PER_ELEMENT*(type==='VEC3'?3:1)
 if(a.componentType!==components||a.type!==type||a.sparse||v.buffer!==0||
   (v.byteStride&&v.byteStride!==width)||(a.byteOffset||0)+a.count*width>v.byteLength)throw Error('Body 网格格式已变化')
 return new C(glb.buffer,glb.byteOffset+28+length+(v.byteOffset||0)+(a.byteOffset||0),a.count*width/C.BYTES_PER_ELEMENT)
}
const xyz=view(mesh.attributes.POSITION,'VEC3',5126,Float32Array)
const index=view(mesh.indices,'SCALAR',5123,Uint16Array)
export const modelId=book.model.id
export const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
export function surfacePoint(triangle,weights){
 if(!Number.isInteger(triangle)||triangle<0||triangle*3+2>=index.length)throw Error('面号越界')
 if(!vec(weights)||weights.some(w=>w< -1e-6||w>1.000001)||Math.abs(weights.reduce((s,w)=>s+w,0)-1)>2e-6)throw Error('无效重心坐标')
 return [0,1,2].map(axis=>weights.reduce((v,w,j)=>v+w*xyz[index[3*triangle+j]*3+axis],0))
}
export function validateAnchor(a){
 const {key,side,triangle,weights,position,overlayOffset}=a
 const surface=surfacePoint(triangle,weights)
 if(!vec(position)||!vec(overlayOffset)||!vec(surface)||distance(surface.map((x,i)=>x+overlayOffset[i]),position)>0.000004)throw Error(key+' 坐标与原网格不符')
 if(side==='M'?Math.abs(surface[0])>0.000004:side==='L'?surface[0]<=0:side!=='R'||surface[0]>=0)throw Error(key+' 侧别与体表不符')
 return surface
}
export function collect(){
 const result=[]
 for(const r of Object.values(channels)){
   for(const [i,p] of r.points.entries()){
     const marks=r.id==='LU'?p.nodes.map(key=>{
       const n=model.nodes.find(n=>n.name===key)
       return {...n.extras,position:n.translation,id:n.extras.code,name:n.extras.labelZh,method:'glb'}
     }):r.sides.map(s=>s.marks[i])
     // LI20 crosses sides. Match the physical position, not the track index.
     for(const side of r.midline?['M']:['L','R']){
       const key=p.id+'_'+side
       const m=marks.find(m=>r.midline||((m.position[0]>0?'L':'R')===side))
       if(!m||m.id!==p.id||m.name!==p.name||!p.nodes.includes(key)||m.side&&m.side!==side)throw Error(key+' 标记缺失或名称、侧别不一致')
       const {triangle,weights,position,overlayOffset,method}=m
       const row={key,route:r.id,id:p.id,name:p.name,side,triangle,weights,position,overlayOffset,method}
       result.push({...row,surface:validateAnchor(row)})
     }
   }
 }
 if(new Set(result.map(a=>a.key)).size!==result.length)throw Error('重复标记')
 return result
}

export function bodyBuffers(){
 const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
 return {positions:encode(xyz),indices:encode(index)}
}

export function reviewTracks(anchors){
 const tracks=[]
 for(const r of Object.values(channels)){
   const points=anchors.filter(a=>a.route===r.id)
   if(!points.length)continue
   if(r.id==='LU'){
     const anim=model.animations[0]
     for(const side of ['L','R']){
       const channel=anim.channels.find(c=>model.nodes[c.target.node].name==='LU_flow_'+side)
       const values=view(anim.samplers[channel.sampler].output,'VEC3',5126,Float32Array)
       const line=Array.from({length:values.length/3},(_,i)=>Array.from(values.subarray(i*3,i*3+3)))
       const marks=points.filter(a=>a.side===side).map(a=>({key:a.key,at:line.findIndex(p=>distance(p,a.position)<.0001)}))
       tracks.push({id:'LU-'+side,route:'LU',line,marks})
     }
   }else for(const [i,s] of r.sides.entries()){
     for(const type of ['line','branch']){
       if(!s[type])continue
       const marks=s.marks.filter(m=>!!m.branch===(type==='branch')).map(m=>({
         key:m.id+'_'+(r.midline?'M':m.position[0]>0?'L':'R'),at:m.at
       }))
       tracks.push({id:r.id+'-'+i+'-'+type,route:r.id,line:s[type],marks})
     }
   }
 }
 const keys=tracks.flatMap(t=>t.marks.map(m=>m.key))
 if(keys.length!==anchors.length||new Set(keys).size!==keys.length||anchors.some(a=>!keys.includes(a.key))||
   tracks.some(t=>t.marks.some(m=>!t.line[m.at])))throw Error('循行路径与标记不一致')
 return tracks
}
