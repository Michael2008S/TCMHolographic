// The eight-map lesson groups several branches of a detailed drawing.
// Open one representative branch on the way out and the same group on return.
const branches=[[0,1,2],[0,2,3,5],[0,1,3],[0,2,3],[0,1,3,4]]
export const sampleBranch=(chart,spot)=>branches[chart][spot]
export function spotOfBranch(chart,index){
 return branches[chart].findLastIndex(start=>start<=index)
}
