export function quality(paths,report){
 const {limits}=report
 const levels={'穿模':limits.inside,'急弯':limits.turn,'悬空':limits.outside,'镜像':limits.mirror}
 const flags=[...report.issues.map(f=>({...f,id:[f.track,f.at,f.kind].join('/')})),
   ...report.mirror.filter(m=>m.flag).map(m=>({id:'mirror/'+m.id,kind:'镜像',value:m.mm,route:m.route}))]
 const summarize=route=>{
   const matches=item=>!route||item.route===route
   const count=paths.filter(matches).reduce((sum,p)=>sum+p.line.length,0)+report.mirror.filter(matches).length
   if(!count)throw Error('计分对象为空')
   const items=flags.filter(matches)
   const penalty=items.reduce((sum,f)=>sum+Math.min(3,f.value/levels[f.kind]),0)
   const score=+Math.max(0,100-1000*penalty/count).toFixed(2)
   return {route,count,score,penalty:+penalty.toFixed(4),flags:items.length,
     counts:Object.fromEntries(Object.keys(levels).map(k=>[k,items.filter(f=>f.kind===k).length]))}
 }
 return {method:'density-v1',limits,overall:summarize(null),routes:[...new Set(paths.map(p=>p.route))].map(summarize),
   readings:Object.fromEntries(flags.map(f=>[f.id,f.value]))}
}
export function change(before,after){
 if(before.method!==after.method||before.overall.count!==after.overall.count||
    Object.keys(before.limits).some(k=>before.limits[k]!==after.limits[k]))throw Error('评分口径不同')
 const result={delta:+(after.overall.score-before.overall.score).toFixed(2),added:[],cleared:[],worse:[],better:[]}
 for(const id of new Set([...Object.keys(before.readings),...Object.keys(after.readings)])){
   const a=before.readings[id],b=after.readings[id]
   if(a===undefined)result.added.push(id)
   else if(b===undefined)result.cleared.push(id)
   else if(b>a)result.worse.push(id)
   else if(b<a)result.better.push(id)
 }
 return result
}
export function scorecard(paths,original,current,plan){
 const candidate=quality(paths,plan.after)
 return {original,current,candidate,actual:change(original,current),projected:change(current,candidate)}
}
