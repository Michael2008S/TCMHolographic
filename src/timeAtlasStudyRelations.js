import {names} from './timeAtlasStudyKit.js'
import {roles} from './timeAtlasStudyZang.js'

// Explicit correspondence, never match by a shared character such as 水.
// Several cells combine two ideas. Those targets are presented as related.
const jobs=[[0,0,0,0,1],[0,0,1,1,1],[0,0,0,1,2],[1,1,4,1,2],[0,0,0,2,0]]
const related=new Set(['01','02','04','12','14','24','41','44'])
export function roleFor(organ,inner){
 const role=jobs[organ][inner],exact=!related.has(''+organ+inner)
 return {label:(exact?'查':'参读')+names[organ]+roles[organ][role][0],exact,
   selection:{organ,role,part:0,...(organ===3&&role===1?{breath:inner===1?2:1}:{})}}
}
