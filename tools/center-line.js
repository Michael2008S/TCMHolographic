// Keep renderer and export on the same sample order, including LI20's crossover.
export function samplePosition(s){
 return s?.offset?s.position.map((n,i)=>n+s.offset[i]):s?.position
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
