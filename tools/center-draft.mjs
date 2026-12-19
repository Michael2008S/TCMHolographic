import {reviewTracks,modelId,files,surfacePoint,distance,validateAnchor,sha} from './atlas-anchors.mjs'
import {applyNotes} from './atlas-records.mjs'
export function attachDraft(report,data){
 const {anchors,tasks}=report
 const paths=reviewTracks(anchors)
 if(data.version!==1||data.modelId!==modelId||data.base!==base)throw Error('草案底图版本不一致')
 if(!Array.isArray(data.samples))throw Error('路径草案格式错误')
 applyNotes(tasks,anchors,data)
 const seen=new Set()
 for(const s of data.samples){
   const t=paths.find(p=>p.id===s.track),key=s.track+'/'+s.at
   if(!t||!Number.isInteger(s.at)||!t.line[s.at]||t.marks.some(m=>m.at===s.at)||seen.has(key))throw Error('无效、重复或已绑定穴位的采样点 '+key)
   const position=surfacePoint(s.triangle,s.weights)
   if(!Array.isArray(s.position)||s.position.length!==3||!s.position.every(Number.isFinite)||distance(position,s.position)>.000004)throw Error('采样点坐标不符')
   if(['CV','GV'].includes(t.route)&&Math.abs(position[0])>.000004)throw Error('中线偏移')
   seen.add(key)
 }
 for(const a of anchors){
   const note=tasks.find(t=>t.key===a.key)?.note
   if(note?.surface){
     if(a.method==='proxy')throw Error('缺模占位不能修订')
     validateAnchor({...a,triangle:note.triangle,weights:note.weights,position:note.surface,overlayOffset:[0,0,0]})
   }
 }
 report.samples=data.samples
}
export const base=sha(files['lung-meridian.glb']+files['paths.json'])
