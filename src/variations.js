import {lessons,stage,phase} from './cases.js'

// Controls refer to individual authored changes in the drawing. They do
// not represent probabilities or establish a new causal rule.
export const conditions={
 heartSpleen:['脾侧金色弧线收短','心侧红色弧线收短','心侧出现光圈'],
 heartCase:['蓝色上行线收短','红色下行线收短','心侧出现光圈'],
 liverCase:['肝侧弧线转为回环','肝脾连线展开','脾侧弧线收短并亮起光圈'],
 reverse:['蓝色下行线收短','橙色上行线展开','咽喉处出现光圈'],
 stomachCase:['蓝色下行线收短','胃脘向上的橙线展开','上方出现光圈'],
 yangCase:['肾脾间的暖色弧线收短','脾侧扇形箭头收短','脘腹处出现光圈'],
 fireCase:['肝侧亮起光圈，绿线收短','肝肺间的橙线展开','蓝线收短，上行箭头展开']
}
const pairs={heartSpleen:'heartCase',heartCase:'heartSpleen',fireCase:'reverse',reverse:'fireCase',stomachCase:'liverCase',liverCase:'yangCase',yangCase:'liverCase'}
export function labState(primary,same=false){
 return {primary,compare:pairs[primary],depth:100,same,time:same?.9:.5,side:0,enabled:[false,false,false]}
}
export function labIds(s){
 return [s.primary,s.same?s.primary:s.compare]
}
export function diagrams(s){
 if(!s)return null
 return labIds(s).map((caseId,i)=>({
   caseId,relation:lessons[caseId],blend:s.depth/100,
   enabled:s.same&&i?s.enabled:null,differences:s.same?s.enabled.map(on=>!on):null
 }))
}
export function explain(s,side){
 const id=labIds(s)[side],n=phase(s.time)
 if(s.depth===0||side&&s.same&&!s.enabled.some(Boolean))return stage(id,0,true)
 if(side&&s.same&&!s.enabled.every(Boolean)){
   const [title]=stage(id,s.time,false)
   return s.enabled[n]?[title,'保留该项图示变化。'+conditions[id][n]+'。']:['条件未引入','该项沿用起始图。原案在这一步讲解「'+title+'」。']
 }
 return stage(id,s.time,false)
}
export function changes(s){
 const ids=labIds(s),[a,b]=ids.map(id=>lessons[id])
 if(!s.same){
   const overlap=a.targets.filter(id=>b.targets.includes(id))
   const onlyA=a.targets.filter(id=>!overlap.includes(id)),onlyB=b.targets.filter(id=>!overlap.includes(id))
   return {overlap,onlyA,onlyB}
 }
 return conditions[s.primary].flatMap((text,i)=>s.enabled[i]?[]:[{i,title:a.steps[i][0],text}])
}
export function labHistory(){
 const history=[]
 const copy=s=>({...s,enabled:[...s.enabled]})
 return {
   get size(){return history.length},
   keep(s){if(history.length>=32)history.shift();history.push(copy(s))},
   undo(s){return history.pop()||s},
   clear(){history.length=0}
 }
}
