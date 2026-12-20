// Keep renderer and export on the same sample order, including LI20's crossover.
export function samplePosition(s){
 return s?.offset?s.position.map((n,i)=>n+s.offset[i]):s?.position
}
// The standalone reviewer renders the selected tracks without loading
// named nodes from the runtime GLB. Resolve LU7 on exactly those tracks.
export function wristOrigins(paths,anchors,notes,edits,original){
 return Object.fromEntries(['L','R'].map(side=>{
   const path=paths.find(p=>p.id==='LU-'+side)
   const at=path?.marks.find(m=>m.key==='LU7_'+side)?.at
   if(!path?.line[at])throw Error('待复核的肺经轨迹缺少列缺')
   const line=original?path.line:revisedLine(path,anchors,notes,edits)
   return [side,line[at]]
 }))
}
export function revisedLine(path,anchors,notes,edits){
 const line=path.line.map((p,i)=>samplePosition(edits.get(path.id+'/'+i))||p)
 for(const {key,at} of path.marks){
   const candidate=notes[key]?.proposed?.position
   if(candidate){
     const a=anchors.find(a=>a.key===key)
     line[at]=candidate.map((n,i)=>n+a.overlayOffset[i])
   }
 }
 return line
}
