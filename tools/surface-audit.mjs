import {pointTasks} from './atlas-tasks.mjs'
import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {anklePair,distal} from './ankle.mjs'
import {base,attachDraft} from './center-draft.mjs'
import {quality,change} from './precision-score.js'
import {inspect,surfaceIndex} from './precision.js'
import {proposals} from './precision-proposals.js'
import {collect,bodyBuffers,reviewTracks,modelId,distance} from './atlas-anchors.mjs'
import {snapshot,compareModels} from './model-versions.mjs'

// Recompute both candidates from a clean set of anchors. Only this immutable
// report is embedded in the kit. Never read local notes, records or approvals.
export function surfaceAudit(){
 const anchors=collect(),paths=reviewTracks(anchors)
 const {positions,indices}=bodyBuffers()
 const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
 const nearest=surfaceIndex(new Float32Array(decode(positions)),new Uint16Array(decode(indices)))
 const original=inspect(paths,anchors,{},new Map(),nearest)
 const plan=proposals(paths,anchors,{},new Map(),nearest,original)
 const samples=plan.groups.flatMap(g=>g.samples)
 const edits=new Map(samples.map(s=>[s.track+'/'+s.at,s]))
 const notes=anklePair(anchors,nearest)
 const refs=distal()
 const ankles=anchors.filter(a=>notes[a.key]).map(a=>{
   const bone=refs[a.side],point=notes[a.key].proposed.position
   const before=distance(a.surface,bone.point)*1000,after=distance(point,bone.point)*1000
   const move=distance(a.surface,point)*1000
   if(move>1||Math.abs(after-before)>.25)throw Error('踝部试调超限')
   return {key:a.key,label:a.name,source:bone.id,before,after,move}
 })
 const draft={modelId,base,version:1,notes,samples}
 for(const marks of [{},notes])attachDraft({anchors,tasks:pointTasks(anchors)},{...draft,notes:marks})
 const trial=inspect(paths,anchors,notes,edits,nearest)
 const variants=[original,plan.after,trial]
 const scores=variants.map(v=>quality(paths,v))
 for(let i=1;i<scores.length;i++){
   const delta=change(scores[i-1],scores[i])
   if(delta.added.length||delta.worse.length)throw Error('试调引出其他预警，请重新核对')
 }
 const versions=scores.map((score,i)=>snapshot(paths,anchors,i===2?notes:{},i?edits:new Map(),score))
 const [first,curves,both]=versions
 const comparisons=[compareModels(first,curves),compareModels(curves,both)]
 const rows=original.issues.map(issue=>{
   const {kind,at,track,value}=issue
   const path=paths.find(p=>p.id===track)
   const closest=path.marks.reduce((a,b)=>Math.abs(at-b.at)<Math.abs(at-a.at)?b:a)
   const key=[track,at,kind].join('/')
   return {key,kind,value,label:track+' #'+at,unit:kind==='急弯'?'°':' mm',point:issue.position,
     ref:closest.key,remaining:Object.hasOwn(scores[1].readings,key)}
 })
 for(const p of original.mirror.filter(p=>p.flag)){
   rows.unshift({key:'mirror/'+p.id,kind:'镜像',value:p.mm,label:p.id+' '+p.name,unit:' mm',ref:p.left,
     point:first.points[p.left].surface,remaining:Object.hasOwn(scores[1].readings,'mirror/'+p.id),
     paired:p.right,distance:variants.map(v=>v.mirror.find(m=>m.id===p.id).mm)})
 }
 // Identical surface topology. Share a single copy of the geometry.
 const geometry=first.geometry
 for(const v of versions)delete v.geometry
 return {rows,versions,geometry,comparisons,draft,ankles,tracks:plan.groups.length}
}
export async function surfacePage(id,digest){
 const data={build:id,digest,...surfaceAudit()}
 const bundle=await build({entryPoints:['tools/surface-client.js'],format:'iife',bundle:true,minify:true,write:false,target:'es2021',legalComments:'none'})
 const html=await readFile('tools/surface-audit.html','utf8')
 return html.replace('@BUILD@',id)
   .replace('@DATA@',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
   .replace('@JS@',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
}
