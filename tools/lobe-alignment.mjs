import {readFileSync} from 'node:fs'
import {compareBounds,envelope} from '../src/lobeFit.js'
import {studyPieces} from '../src/detailAtlas.js'
import {sourceGroups} from '../src/segments.js'
import {lobeViews} from '../src/lungLobes.js'

// One-way extent check only. These open surfaces cannot be used for a
// watertight containment test. A point within an AABB can be outside a lobe.
function mesh(bytes,key,item,visual){
 const {offset,facesOffset}=sourceGroups[key]
 const xyz=new Int16Array(bytes.buffer,bytes.byteOffset+offset+item.vertex*6,item.vertices*3)
 const bounds=envelope(Float32Array.from(xyz,v=>v/32))
 const data={source:item.source,bounds}
 if(visual){
   const indices=new Uint32Array(bytes.buffer,bytes.byteOffset+facesOffset+item.start*4,item.count)
   const local=Uint16Array.from(indices,index=>{
     if(index<item.vertex||index>=item.vertex+item.vertices||index-item.vertex>65535)throw Error('跨部件索引 '+item.source)
     return index-item.vertex
   })
   data.xyz=Buffer.from(xyz.buffer,xyz.byteOffset,xyz.byteLength).toString('base64')
   data.faces=Buffer.from(local.buffer).toString('base64')
 }
 return data
}
export function lobeInputs(visual=true){
 const parts=studyPieces('pulmonary')
 const lobes=readFileSync(new URL('../data/za-lobes.bin',import.meta.url))
 const branches=readFileSync(new URL('../data/anatomy.bin',import.meta.url))
 return parts.filter(p=>p.lobe).map(p=>{
   const shell=mesh(lobes,p.id,p.items[0],visual)
   const rows=lobeViews(parts,p).slice(1).flatMap(i=>parts[i].items.map(item=>({
     ...mesh(branches,parts[i].id,item,visual),branch:parts[i].label
   })))
   return {label:p.label,code:p.lobe,shell,branches:rows}
 })
}
export function lobeAudit(){
 return lobeInputs(false).map(({label,code,shell,branches})=>{
   const axes=shell.bounds.slice(0,3)
   const outer={min:axes.map(d=>d.low),max:axes.map(d=>d.high)}
   const rows=branches.map(({source,bounds,branch})=>{
     const {axis,worst}=compareBounds(shell.bounds,bounds)
     return {source,branch,delta:axis.mm,worst:worst.mm}
   })
   return {label,code,mesh:shell.source,outer,count:rows.length,
     diagonalOnly:rows.filter(r=>!r.delta&&r.worst>0).sort((a,b)=>b.worst-a.worst),
     outside:rows.filter(r=>r.delta>0).sort((a,b)=>b.delta-a.delta)}
 })
}
export function lobeReview(){
 return lobeAudit().map(({label,code,mesh,count,outside,diagonalOnly})=>[
   label+' · '+code+' ↔ '+mesh,count+' 段中有 '+outside.length+' 段超出包围盒。'+
     outside.map(r=>r.source+' '+r.branch+' '+r.delta.toFixed(2)+' 模型毫米').join('、')+'。另有 '+diagonalOnly.length+' 段仅在斜向超出区间。'+diagonalOnly.map(r=>r.source+' '+r.worst.toFixed(2)+' 模型毫米').join('、')
 ])
}
