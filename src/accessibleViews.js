import {components} from './detailProgress.js'
import {phases} from './studyViews.js'
export function stillFor(raw){
 const match=/^(只看|单看)?(.+?)的?(吸气末|呼气末|射血|充盈|等容)$/.exec(raw)
 if(!match)return
 const solo=!!match[1]
 for(const {label,scene} of components.values()){
   if(label!==match[2])continue
   const step={...scene,solo}
   const phase=phases(step).find(f=>f.label===match[3])
   if(phase)return {...step,frame:phase.id}
 }
}
