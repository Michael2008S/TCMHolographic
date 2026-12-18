import {channels} from './routes.js'
import {normalize,parseQuery} from './knowledge.js'

// Only a fully matched object and action can remove polite prefixes. Keep the
// original text for all unrelated safety, topic and medication checks.
export function spoken(raw){
 return normalize(raw).replace(/^(?:老师|请问|请你|麻烦|请|帮我|给我|能不能|可以|能否)+/,'').replace(/[吧吗呢呀]$/,'')
}
const names=new Map()
for(const r of Object.values(channels)){
 names.set(r.name,r)
 if(!r.midline)names.set(r.name.slice(3),r)
 names.set(r.id.toLowerCase(),r)
}
const verb=/^(播放|演示|展示|跟着|跟随|带我看看|带我看|带我走一遍|沿着|看看|看一下|查看|显示|我想看|讲讲|介绍一下)/
const direction=/(经过哪些部位|经过哪些地方|经过哪儿|经过哪里|从哪到哪|从哪里到哪里|是怎么走的|怎么走的|怎么走|往哪走|走向哪里|走向|的路线|如何循行|的循行|循行|走一遍|在哪里|在哪儿)$/
export function routeIntent(raw){
 const q=spoken(raw)
 const name=q.replace(verb,'').replace(direction,'')
 const route=names.get(name)
 if(!route)return null
 return {route,play:direction.test(q)||verb.test(q)&&!/^查看|^显示/.test(q),query:direction.test(q)}
}
export function displayText(raw){
 const q=normalize(raw)
 if(routeIntent(q))return spoken(q)
 return q
}
export function blockedDemo(raw){
 const q=displayText(raw)
 return ['safety','distribution'].includes(parseQuery(q).key)||
   /不要|别演示|别播放|不想|停止播放|取消|怎么治|怎么办|推荐|针法|几毫升|看病|治病|[疼痛]|难受|用药|药物|开药|[<>]/.test(q)
}
