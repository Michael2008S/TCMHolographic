import {sha} from './atlas-anchors.mjs'
import {samplePosition} from './center-line.js'

export function baseline(report){
 const {snapshot,precision,scores,plan}=report
 const layout=Object.entries(snapshot.tracks).map(([id,t])=>[id,t.line.length,t.marks])
 return {
   model:report.modelId,method:scores.original.method,limits:precision.limits,
   layout:sha(JSON.stringify(layout)),points:Object.keys(snapshot.points).length,
   groups:snapshot.groups,body:sha(JSON.stringify(snapshot.geometry)),
   original:scores.original.readings,candidate:scores.candidate.readings,
   regions:Object.fromEntries(plan.regions.map(r=>[r.track,{start:r.start,end:r.end,steps:r.after.steps,blocked:r.blocked,before:r.before.worst,after:r.after.worst}]))
 }
}
export function regressions(report,base){
 const now=baseline(report),errors=[]
 for(const k of ['model','method','limits','layout','points','body']){
   if(JSON.stringify(now[k])!==JSON.stringify(base[k]))errors.push('复核基准发生变化 '+k)
 }
 for(const id of new Set([...Object.keys(now.groups),...Object.keys(base.groups)])){
   if(now.groups[id]!==base.groups[id])errors.push('解剖部件变化，需比对顶点 '+id)
 }
 for(const stage of ['original','candidate']){
   for(const [id,value] of Object.entries(now[stage])){
     if(!Object.hasOwn(base[stage],id))errors.push(stage+' 新增预警 '+id)
     else if(!Number.isFinite(value)||value>base[stage][id]+.00001)errors.push(stage+' 预警加重 '+id)
   }
 }
 for(const id of new Set([...Object.keys(now.regions),...Object.keys(base.regions)])){
   const a=base.regions[id],b=now.regions[id]
   if(!a||!b||['start','end','steps','blocked'].some(k=>a[k]!==b[k]))errors.push('专项检查范围变化 '+id)
   else if(b.before>a.before+.00001||b.after>a.after+.00001)errors.push('加密采样异常加重 '+id)
 }
 const seen=new Set()
 for(const s of report.plan.groups.flatMap(g=>g.samples)){
   const path=report.snapshot.tracks[s.track],id=s.track+'/'+s.at
   if(!path||!Number.isInteger(s.at)||s.at<=0||s.at>=path.line.length-1||seen.has(id)||path.marks.some(m=>m.at===s.at||m.key==='GV28_M'&&Math.abs(m.at-s.at)<=2)){
     errors.push('受保护或重复采样点 '+id)
     continue
   }
   seen.add(id)
   const mm=1000*Math.hypot(...samplePosition(s).map((v,j)=>v-path.line[s.at][j]))
   if(!Number.isFinite(mm)||mm>6.001)errors.push('位移超限 '+id)
 }
 for(const k of ['added','worse'])for(const id of report.scores.projected[k])errors.push('候选引入异常 '+id)
 return errors
}
