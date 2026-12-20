import {readFileSync} from 'node:fs'
import {studyPieces} from '../src/detailAtlas.js'
import {sourceGroups} from '../src/segments.js'
import {lobeViews} from '../src/lungLobes.js'

// One-way extent check only. These open surfaces cannot be used for a
// watertight containment test. A point within an AABB can be outside a lobe.
function extents(bytes,key,item){
 const offset=bytes.byteOffset+sourceGroups[key].offset+item.vertex*6
 const points=new Int16Array(bytes.buffer,offset,item.vertices*3)
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
 for(let i=0;i<points.length;i++){
   min[i%3]=Math.min(min[i%3],points[i]/32)
   max[i%3]=Math.max(max[i%3],points[i]/32)
 }
 return {min,max}
}
export function lobeAudit(){
 const parts=studyPieces('pulmonary')
 const lobes=readFileSync(new URL('../data/za-lobes.bin',import.meta.url))
 const branches=readFileSync(new URL('../data/anatomy.bin',import.meta.url))
 return parts.filter(p=>p.lobe).map(p=>{
   const outer=extents(lobes,p.id,p.items[0])
   const rows=lobeViews(parts,p).slice(1).flatMap(i=>parts[i].items.map(item=>{
     const b=extents(branches,parts[i].id,item)
     const delta=Math.max(0,...[0,1,2].flatMap(k=>[outer.min[k]-b.min[k],b.max[k]-outer.max[k]]))
     return {branch:parts[i].label,source:item.source,delta}
   }))
   return {label:p.label,code:p.lobe,mesh:p.items[0].source,outer,count:rows.length,
     outside:rows.filter(r=>r.delta>0).sort((a,b)=>b.delta-a.delta)}
 })
}
export function lobeReview(){
 return lobeAudit().map(({label,code,mesh,count,outside})=>[
   label+' · '+code+' ↔ '+mesh,count+' 段中有 '+outside.length+' 段超出包围盒。'+
     outside.map(r=>r.source+' '+r.branch+' '+r.delta.toFixed(2)+' 模型毫米').join('、')
 ])
}
