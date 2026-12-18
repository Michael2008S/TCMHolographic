import {distance} from './atlas-anchors.mjs'
export function inspectSpacing(rows){
 const pairs=[],shared=new Set()
 let overlap=0,near=0
 for(const [i,a] of rows.entries())for(const b of rows.slice(i+1)){
   const mm=1000*distance(a.surface,b.surface),flags=[]
   if(a.triangle===b.triangle){shared.add(a.triangle);flags.push('共面')}
   if(mm<0.001){flags.push('重合');overlap++}
   else if(mm<5){flags.push('近邻');near++}
   if(flags.length)pairs.push({keys:[a.key,b.key],faces:[a.triangle,b.triangle],mm,flags})
 }
 return {sharedFaces:shared.size,overlap,near,pairs:pairs.sort((a,b)=>a.mm-b.mm)}
}
