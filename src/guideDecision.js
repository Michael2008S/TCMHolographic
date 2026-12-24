// This wire format contains only bounded task attributes and tool results.
export const actions=['search_classics','query_knowledge','find_scene','find_readings']
export const kinds=['route','point','fork','belongs','detail','frame','solo','reading','organ','slice','part','topic','relation','chain','recap']
const shape=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&
 Object.keys(value).length===names.length&&names.every(n=>Object.hasOwn(value,n))
export function checkContext(x){
 if(!shape(x,['topic','lang','seconds','audience','pending','sources','edges','kinds','repair'])||
   !['wrist','breath','digits','frame'].includes(x.topic)||!['zh-CN','zh-Hant','en'].includes(x.lang)||
   !['child','visitor'].includes(x.audience)||!Number.isInteger(x.seconds)||x.seconds<4||x.seconds>180||
   ![0,1,2].includes(x.sources)||![0,1,2,3].includes(x.edges)||!['none','timing','action'].includes(x.repair)||
   !Array.isArray(x.kinds)||x.kinds.length>6||x.kinds.some(s=>!kinds.includes(s))||
   !Array.isArray(x.pending)||x.pending.length>4||x.pending.some(s=>!actions.includes(s))||
   !x.pending.length&&!x.kinds.length)throw Error('context')
 return x
}
export function checkDecision(x,d){
 if(x.pending.length){
   if(!shape(d,['tools'])||!Array.isArray(d.tools)||!d.tools.length||d.tools.length>x.pending.length||
      d.tools.some(s=>!x.pending.includes(s))||new Set(d.tools).size!==d.tools.length)throw Error('action')
 }else{
   if(!shape(d,['durations','focus'])||!['overview','contrast'].includes(d.focus))throw Error('action')
   if(!Array.isArray(d.durations)||d.durations.length!==x.kinds.length||
     d.durations.some(v=>!Number.isInteger(v)||v<4||v>20)||
     d.durations.reduce((n,v)=>n+v,0)!==x.seconds)throw Error('timing')
 }
 return d
}
