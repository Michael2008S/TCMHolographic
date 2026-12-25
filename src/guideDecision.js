// This wire format contains only bounded task attributes and tool results.
export const actions=['search_classics','query_knowledge','find_scene','find_readings']
export const kinds=['route','point','fork','belongs','detail','frame','solo','reading','organ','slice','part','topic','relation','chain','recap']
export const gapReasons=['missing_classic','missing_relation','missing_scene','tool_error']
export const recoveryActions=['recheck_edition','text_only','switch_topic','stop']
export const guideRanges={
 wrist:{min:20,max:120,default:60},
 breath:{min:20,max:120,default:30},
 digits:{min:20,max:40,default:30},
 frame:{min:4,max:20,default:8}
}
export function guideDurationBounds(topic,shotCount){
 if(shotCount){
   if(!Number.isInteger(shotCount)||shotCount<1||shotCount>6)return
   return {min:4*shotCount,max:Math.min(120,20*shotCount)}
 }
 if(!Object.hasOwn(guideRanges,topic))return
 const {min,max}=guideRanges[topic]
 return {min,max}
}
const baseContextKeys=['topic','lang','seconds','audience','pending','sources','edges','kinds','repair']
const gapContextKeys=[...baseContextKeys,'gap','allowed']
const shape=(value,names)=>value&&typeof value==='object'&&!Array.isArray(value)&&
 Object.keys(value).length===names.length&&names.every(n=>Object.hasOwn(value,n))
export function checkContext(x){
 const hasGap=!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.hasOwn(x,'gap')
 const expected=hasGap?gapContextKeys:baseContextKeys
 if(!shape(x,expected)||
   !Object.hasOwn(guideRanges,x.topic)||!['zh-CN','zh-Hant','en'].includes(x.lang)||
   !['child','visitor'].includes(x.audience)||!Number.isInteger(x.seconds)||x.seconds<4||x.seconds>120||
   ![0,1,2].includes(x.sources)||![0,1,2,3].includes(x.edges)||!['none','timing','action'].includes(x.repair)||
   !Array.isArray(x.kinds)||x.kinds.length>6||x.kinds.some(s=>!kinds.includes(s))||
   !Array.isArray(x.pending)||x.pending.length>4||x.pending.some(s=>!actions.includes(s))||
   (!hasGap&&!x.pending.length&&!x.kinds.length))throw Error('context')
 if(hasGap){
   if(!gapReasons.includes(x.gap)||!Array.isArray(x.allowed)||
     x.allowed.length<1||x.allowed.length>recoveryActions.length||
     x.allowed.some(a=>!recoveryActions.includes(a))||
     new Set(x.allowed).size!==x.allowed.length)throw Error('context')
 }
 const bounds=x.kinds.length?guideDurationBounds(x.topic,x.kinds.length):guideDurationBounds(x.topic)
 if(!bounds||x.seconds<bounds.min||x.seconds>bounds.max)throw Error('context')
 return x
}
export function checkDecision(x,d){
 if(x?.gap){
   if(!shape(d,['recovery'])||typeof d.recovery!=='string'||!x.allowed.includes(d.recovery))throw Error('action')
   return d
 }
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
