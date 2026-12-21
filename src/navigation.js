import {channels} from './routes.js'
import {normalize,parseQuery} from './knowledge.js'
import {lessonSeconds} from './lessonDuration.js'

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
// Preserve a separator between exactly two registered point codes before
// normalize() collapses "GB1 GB2" into text that resembles a quantity.
// Unknown IDs, extra words and dosage suffixes go through the original guards.
const pointCodes=new Set(Object.values(channels).flatMap(r=>r.points.map(p=>p.id)))
export function pointCodeQuery(raw){
 if(typeof raw!=='string'||raw.length>120||!/[a-zＡ-Ｚａ-ｚ]/i.test(raw)||/[\x00-\x1f<>]/.test(raw))return raw
 const match=raw.normalize('NFKC').trim().match(/^((?:请问|請問|请|請|帮我|幫我|老师|老師)?\s*(?:用([零〇一二两兩三四五六七八九十百半分钟鐘秒\d\s]{1,24}))?\s*(?:讲解|講解|介绍|介紹|看看|查看|显示|顯示|搜索|查找|比较|比較|对比|對比)?)\s*([左右](?:侧|側|边|邊)?)?\s*([a-z]{2}|ren)-?(\d{1,3}\+?)\s*(?:[和与與及跟、,]| +)\s*([左右](?:侧|側|边|邊)?)?\s*([a-z]{2}|ren)-?(\d{1,3}\+?)\s*((?:之间|之間)?(?:的|有|有什么|有什麼|是什么|是什麼|有何)?(?:关系|關係|关联|關聯|联系|聯繫)?(?:吗|嗎|呢)?[?。!]?)$/i)
 if(!match)return raw
 const [,start,duration,a='',left,x,b='',right,y,end]=match
 if(duration&&!lessonSeconds(duration))return raw
 const code=(prefix,n)=>{
   const key=prefix.toUpperCase()
   return (({SJ:'TE',DU:'GV',REN:'CV'})[key]||key)+n.replace(/^0+(?=\d)/,'')
 }
 const first=code(left,x),last=code(right,y)
 if(!pointCodes.has(first)||!pointCodes.has(last))return raw
 return start+a+first+'和'+b+last+end
}
// A list request must match in full. An arbitrary phrase containing a
// meridian must never turn symptoms or personal advice into a camera action.
const subjects=new Map()
for(const [name,r] of names)subjects.set(name,{id:r.id,name:r.name})
for(const r of Object.values(channels))for(const p of r.points)subjects.set(p.name,{id:p.id,name:p.name})
for(const name of ['肺','心','肝','脾','胃','胆','小肠','大肠','肾','膀胱'])subjects.set(name,{id:name,name})
for(const [alias,name] of Object.entries({心脏:'心',肺部:'肺',肝脏:'肝',脾脏:'脾',双肾:'肾',肾脏:'肾',胆囊:'胆',胃部:'胃'}))subjects.set(alias,subjects.get(name))
// Accept only a complete catalogue name. Don't assign sides to a midline.
const lateral=new Map()
for(const r of Object.values(channels)){
 if(r.midline)continue
 for(const name of [r.id.toLowerCase(),r.name,r.name.slice(3)])lateral.set(name,{route:r.id,point:null})
 for(const [point,p] of r.points.entries())for(const name of [p.name,p.name+'穴',p.id.toLowerCase()])lateral.set(name,{route:r.id,point})
}
export function sidedTarget(text){
 const m=text?.match(/^(?:人体)?(左|右)(?:侧|边)?的?(.+)$/)
 if(!m)return
 const direct=lateral.get(m[2]),target=direct||lateral.get(m[2].replace(/^(?:手|脚|足)的?/,''))
 if(!target||!direct&&!channels[target.route].name.startsWith(m[2].startsWith('手')?'手':'足'))return
 const r=channels[target.route],p=r.points[target.point]
 return {...target,id:p?.id||r.id,name:p?.name||r.name,side:m[1]==='右'?'R':'L'}
}
export function displaySubjects(raw){
 const q=spoken(raw)
 const match=q.match(/^(?:演示|播放|展示|看看|带我看看|带我看|我想看|看一下|查看|显示|先看|对比|比较)(.+?)(?:在哪里|在哪儿|的位置|的联动|联动|怎么走|的路线)?$/)
 if(!match)return []
 const whole=subjects.get(match[1])||sidedTarget(match[1])
 if(whole)return [whole]
 const terms=match[1].split(/以及|然后看|最后看|再演示|再播放|再看|和|与|跟|→/)
 const matches=terms.map(t=>subjects.get(t)||sidedTarget(t))
 return terms.length<=6&&matches.every(Boolean)?matches:[]
}
// The names on the home screen and in a spoken request refer to the same
// illustrated branch. A complete match keeps unrelated health questions out.
export function wristLines(text){
 const phrase=text.replace(/^(?:演示|看看|播放|展示|讲讲|对比)/,'')
 if(/^(?:(?:手太阴)?肺经的?)?(?:主线[和与]支脉|两根线|两条线)$/.test(phrase))return {side:undefined}
 const match=phrase.match(/^(?:(?:手太阴)?肺经的?)?(?:人体)?([左右])?(?:侧|边)?的?(?:手?腕(?:后|部)?(?:上|处)?的?(?:这|那)?(?:两条线|两根线|两条经线|两根手指|双线|主线[和与]支脉|分支|分叉|支脉)|肺经的?(?:腕后)?(?:分支|分叉|支脉|双线|两条线|两根线|两根手指))$/)
 if(match)return {side:match[1]?(match[1]==='右'?'R':'L'):undefined}
}
export function forkIntent(raw){
 if(wristLines(spoken(raw)))return true
 return /^(?:演示|看看|播放|展示|讲讲|对比)?(?:一条)?(?:手太阴)?肺经(?:的?(?:腕后)?支脉(?:走向|到哪里|走向哪里)?|的?主线和支脉|(?:为何|为什么|怎么)(?:会)?(?:分开|分成两条(?:线)?|有两条(?:线)?|画到两(?:个手)?指|走到两(?:个手)?指|连到两(?:个手)?指))$/.test(spoken(raw))
}
export function displayText(raw){
 const q=normalize(raw)
 if(routeIntent(q)||displaySubjects(q).length||forkIntent(q))return spoken(q)
 return q
}
export function blockedDemo(raw){
 const q=displayText(raw)
 return ['safety','distribution'].includes(parseQuery(q).key)||
   /不要|别演示|别播放|不想|停止播放|取消|怎么治|怎么办|推荐|针法|几毫升|看病|治病|[疼痛]|难受|用药|药物|开药|[<>]/.test(q)
}
