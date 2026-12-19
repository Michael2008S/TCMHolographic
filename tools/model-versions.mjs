import {captureGroup,vertexDelta} from './vertex-delta.mjs'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {bodyBuffers,modelId,files,sha,distance} from './atlas-anchors.mjs'
import {revisedLine} from './center-line.js'
import {change} from './precision-score.js'
import anatomy from '../data/anatomy.json' with {type:'json'}
import atlas from '../data/atlas.json' with {type:'json'}

const rawGroups=new Map()
function parts(){
 const out={}
 for(const [source,groups] of [['anatomy',anatomy.groups],['atlas',atlas.groups]]){
   const packed=readFileSync('data/'+source+'.bin')
   const data=source==='atlas'?gunzipSync(packed):packed
   for(const [id,g] of Object.entries(groups)){
     const vertices=data.subarray(g.offset,g.offset+g.vertices*6)
     const faces=data.subarray(g.facesOffset,g.facesOffset+g.indices*4)
     rawGroups.set(id,[vertices,faces,g.items])
     out[id]=sha(Buffer.concat([vertices,faces,Buffer.from(JSON.stringify(g.items))]))
   }
 }
 return out
}
const geometry=bodyBuffers(),groups=parts()
export function snapshot(paths,anchors,notes,edits,score){
 const tracks=Object.fromEntries(paths.map(p=>[p.id,{line:revisedLine(p,anchors,notes,edits),marks:p.marks}]))
 const points=Object.fromEntries(anchors.map(a=>{
   const p=notes[a.key]?.proposed
   return [a.key,{surface:p?.position||a.surface,triangle:p?.triangle??a.triangle,weights:p?.weights||a.weights,offset:a.overlayOffset}]
 }))
 const data={format:1,modelId,geometry,groups,tracks,points}
 return {...data,id:sha(JSON.stringify(data)),score,files}
}
const decode=(s,T)=>new T(Uint8Array.from(Buffer.from(s,'base64')).buffer)
function validate(v){
 const {format,modelId:id,geometry:g,groups,tracks,points}=v
 if(format!==1||id!==modelId||sha(JSON.stringify({format,modelId:id,geometry:g,groups,tracks,points}))!==v.id)throw Error('模型快照损坏或模型不一致')
 const pos=decode(g.positions,Float32Array),ix=decode(g.indices,Uint16Array)
 const vec=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
 if(!pos.length||pos.length%3||!ix.length||ix.length%3||!pos.every(Number.isFinite)||ix.some(n=>n>=pos.length/3)||
 Object.values(tracks).some(t=>!Array.isArray(t.line)||t.line.length<2||!t.line.every(vec))||
 Object.values(points).some(p=>!vec(p.surface)||!vec(p.offset)||!vec(p.weights)))throw Error('模型快照几何无效')
 return pos
}
export function compareModels(a,b){
 const p=validate(a),q=validate(b)
 const compatible=a.geometry.indices===b.geometry.indices&&p.length===q.length
 const body={compatible,before:p.length/3,after:q.length/3,moved:compatible?0:null,maxMm:compatible?0:null}
 if(compatible)for(let i=0;i<p.length;i+=3){
   const d=Math.hypot(p[i]-q[i],p[i+1]-q[i+1],p[i+2]-q[i+2])*1000
   if(d>.0001)body.moved++
   body.maxMm=Math.max(body.maxMm,d)
 }
 const keys=(l,r)=>[...new Set([...Object.keys(l),...Object.keys(r)])]
 const changes=(l,r)=>keys(l,r).filter(k=>l[k]!==r[k])
 const points=[],tracks=[]
 for(const id of keys(a.points,b.points)){
   const x=a.points[id],y=b.points[id]
   if(!x||!y)points.push({id,state:x?'移除':'新增'})
   else if(JSON.stringify(x)!==JSON.stringify(y))points.push({id,state:'修改',mm:distance(x.surface,y.surface)*1000})
 }
 for(const id of keys(a.tracks,b.tracks)){
   const x=a.tracks[id],y=b.tracks[id]
   if(!x||!y){tracks.push({id,state:x?'移除':'新增'});continue}
   if(x.line.length!==y.line.length||JSON.stringify(x.marks)!==JSON.stringify(y.marks)){
     tracks.push({id,state:'采样结构变化'});continue
   }
   const samples=[]
   for(const [at,v] of x.line.entries()){
     const mm=distance(v,y.line[at])*1000
     if(mm>.0001)samples.push({at,mm})
   }
   if(samples.length)tracks.push({id,state:'修改',samples,maxMm:Math.max(...samples.map(s=>s.mm))})
 }
 let score=null
 if(compatible&&!tracks.some(t=>!t.samples)&&a.score&&b.score){
   try{score=change(a.score,b.score)}catch{/* Different metrics cannot be compared. */}
 }
 return {from:a.id,to:b.id,body,points,tracks,groups:changes(a.groups,b.groups),files:changes(a.files,b.files),score}
}

export function vertexSnapshot(){
 return Object.fromEntries([...rawGroups].map(([id,raw])=>[id,captureGroup(...raw)]))
}
export function compareAnatomy(from,previous,details){
 const result={groups:[],count:0,moved:0,maxMm:0}
 for(const id of new Set([...Object.keys(from.groups),...rawGroups.keys()])){
   const raw=rawGroups.get(id)
   if(!raw||!from.groups[id]){
     result.groups.push({id,status:raw?'新增':'移除'})
     continue
   }
   if(!previous?.[id]){
     result.groups.push({id,status:'基线不含顶点'})
     continue
   }
   const g=vertexDelta(id,previous[id],...raw,from.groups[id],details)
   result.groups.push(g)
   if(g.status==='可比'){
     result.count+=g.count
     result.moved+=g.moved
     result.maxMm=Math.max(result.maxMm,g.maxMm)
   }
 }
 return result
}
