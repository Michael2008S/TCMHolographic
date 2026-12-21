import {components} from './detailProgress.js'
import {phases} from './studyViews.js'
export function bodyAlias(raw,search=false){
 if(typeof raw!=='string')return raw
 const text=raw.trim()
 if(/^(?:用(?:一分钟|\d{2,3}秒)讲解|讲解)?二尖瓣的?开合$/.test(text))
   return search?'二尖瓣':text.includes('讲解')?text:'讲解二尖瓣的开合'
 return text.replace(/^([左右]?)(?:脚脚踝|足踝关节|踝关节)$/,'$1脚踝')
}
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
