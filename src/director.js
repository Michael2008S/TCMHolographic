import {lecturePlan} from './lecture.js'
import {storyboard,title} from './storyboard.js'
import {routeIntent,spoken,displaySubjects,forkIntent} from './navigation.js'

// Exact commands and constrained alternatives share a vocabulary on both sides
// of the loopback connection. No DOM selectors, code or coordinates from AI.
const layers={
 '肺':['lungs','airway'],'肺部':['lungs','airway'],'心脏':['heart'],'心肺':['heart','lungs','airway'],
 '手骨':['hands'],'手部肌肉':['palm'],'骨骼':['ribs','spine','arms','legs','pelvis','skull','hands','feet'],
 '胸廓':['ribs'],'膈肌':['diaphragm'],'肝脏':['liver'],'胃':['digestive'],'双肾':['kidneys'],'头骨':['skull']
}
const commands={
 '放大':'plus','放大一点':'plus','再近一点':'plus','靠近一点':'plus','缩小':'minus','远一点':'minus',
 '等一下':'pause','停一下':'pause','先停一下':'pause','继续刚才的演示':'resume',
 '转到背面':'back','转到正面':'front','恢复正面':'front','暂停演示':'pause','暂停循行':'pause',
 '继续演示':'resume','继续循行':'resume','回到刚才的经脉':'resume','下一条经脉':'next','上一条经脉':'previous',
 '这里为什么分开':'fork','为什么分成两条':'fork','这里为什么分成两条':'fork','看看支脉':'fork'
}
export function choices(raw){
 const q=spoken(raw).replace(/^(?:等一下|停一下|先停一下)(?=这里|为什么)/,'')
 if(Object.hasOwn(commands,q))return [{op:commands[q],title:q}]
 const lecture=lecturePlan(raw)
 if(lecture.length)return [{op:'plan',steps:lecture,title:lecture.map(title).join('、')}]
 const route=routeIntent(raw)
 if(route?.play)return [{op:'route',id:route.route.id,title:route.route.name+'。'+route.route.summary}]
 for(const [name,ids] of Object.entries(layers)){
   const focus={op:'organ',ids,title:'单独查看'+name}
   const add={op:'add',ids,title:'叠加'+name}
   if(['叠加','加上','再加上','同时显示','再看看','同时叠加'].some(v=>q===v+name))return [add]
   if(['单独看','放大','只看','聚焦'].some(v=>q===v+name))return [focus]
   if(['看看','看一下','把','显示','查看','带我看','带我看看','让我看看','找一下'].some(v=>[v+name,v+name+'在哪里',v+name+'显示出来',v+name+'放大'].includes(q)))
     return [focus,{...focus,oblique:true,title:'斜侧观察'+name}]
 }
 if(displaySubjects(raw).length||forkIntent(raw)){
   const steps=storyboard(raw)
   if(steps.length)return [{op:'plan',steps,title:steps.map(title).join('、')}]
 }
 return []
}
export async function direct(raw,generate,signal){
 const options=choices(raw)
 if(!options.length)return null
 if(generate&&options.length>1){
   const labels=options.map(o=>o.title)
   const grammar='root ::= '+labels.map(s=>JSON.stringify(s)).join(' | ')+'\n'
   const prompt='为三维图谱选择动作。两种机位均聚焦指定结构。需要观察纵深时可用斜侧视角。只输出一个动作名。请求：'+raw+'。可选：'+labels.join('、')
   const result=(await generate(prompt,grammar,signal)).trim()
   const index=labels.indexOf(result)
   if(index>=0)return {index,mode:'generated'}
 }
 return {index:0,mode:'offline'}
}
