import {samplePosition} from './center-line.js'
import {task} from './atlas-tasks.mjs'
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
   if(s.offset!==undefined&&(!Array.isArray(s.offset)||s.offset.length!==3||!s.offset.every(Number.isFinite)||Math.hypot(...s.offset)>.006001))throw Error('显示偏移异常')
   const shown=samplePosition(s)
   if(['CV','GV'].includes(t.route)&&Math.max(Math.abs(position[0]),Math.abs(shown[0]))>.000004)throw Error('中线偏移')
   seen.add(key)
   tasks.push(task({key:'revision/'+key,category:'修改复审',title:'路径 '+key,track:s.track,at:s.at,
     check:'检查曲线衔接、体表及穿模。采样点移动 '+(1000*distance(shown,t.line[s.at])).toFixed(3)+' 模型毫米。'},[base,s]))
 }
 for(const a of anchors){
   const note=tasks.find(t=>t.key===a.key)?.note
   if(note?.surface){
     if(a.method==='proxy')throw Error('缺模占位不能修订')
     validateAnchor({...a,triangle:note.triangle,weights:note.weights,position:note.surface,overlayOffset:[0,0,0]})
     const proposal={triangle:note.triangle,weights:note.weights,surface:note.surface}
     tasks.push(task({key:'revision/'+a.key,category:'修改复审',point:a.key,proposal,title:a.name+' · '+a.key,
       check:'核对资料、侧别及相邻路径。体表移动 '+note.mm.toFixed(3)+' 模型毫米。'},[base,a,proposal]))
   }
 }
 // Neighbouring edits also affect the curve being reviewed.
 const revisions=tasks.filter(t=>t.category==='修改复审')
 const snapshot=sha(JSON.stringify(revisions.map(t=>[t.key,t.digest]).sort(([a],[b])=>a<b?-1:a>b?1:0)))
 for(const t of revisions)t.digest=sha(t.digest+snapshot)
 report.samples=data.samples
}
export const base=sha(files['lung-meridian.glb']+files['paths.json'])
