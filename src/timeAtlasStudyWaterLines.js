import {waterEdges,paths as base} from './timeAtlasStudyWater.js'

// Same paths as the link-reading lesson. Keep line labels distinct from
// explanatory verbs added for teaching. Row 7 reads the other half of row 6.
export const paths=[[0,1,2,5,6,7],[0,1,2,3,4],[0,1,2,5,6,10,11,12],[0,1,2,5,6,8,9],[10,6,8,9],[13,8,9],[10,5],[14]]
export const outlets=[0,0,1,2]
export const edgeRows=[0,1,3,4,2,5,6,8,10,9,11,12,14,15,13]
export const labels=['','','别浊','','分清','升','宣','','通道','疏','降 · 清中之浊','升 · 浊中之清','浊中之浊','','']
export const notes=[16,16,16,27,27,17,25,18,24,19,17,22,23,28,20]
export const aside=waterEdges.length
export function waterSelection(edge,missing=1,outlet=0){
 if(edge===aside)return {edge,missing:1,outlet:0}
 return {edge,missing,outlet:edge===6?outlet:0}
}
export function waterGap(version,s){
 if(version!==15&&s.tab!==0)return
 const outlet=version===100?(s.column?s.right:s.left):s.outlet
 const steps=version===15?base[s.route][1]:paths[version===100?outlets[outlet]:s.route]
 if(steps.length===1)return waterSelection(aside)
 const i=version===100?steps.length-1-s.edge:s.at
 const at=Math.max(1,i)
 const edge=waterEdges.findIndex(([a,b])=>a===steps[at-1]&&b===steps[at])
 if(edge>=0)return waterSelection(edge,i?0:1,Number(outlet===1))
}
export function waterPosition(edge,baseLesson){
 const routes=baseLesson?base.map(r=>r[1]):paths
 if(edge===aside)return {route:7,at:0}
 const [a,b]=waterEdges[edge]
 const route=routes.findIndex(nodes=>nodes.some((k,i)=>k===a&&nodes[i+1]===b))
 // The original lessons explain the incoming segment at its destination.
 return {route,at:routes[route].indexOf(b)}
}
