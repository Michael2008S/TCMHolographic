import {formulas,pathways} from './study.js'
import {lessons} from './cases.js'
import {herbs} from './herbs.js'
import {channels} from './routes.js'
import {nodes,edges} from './graph.js'
import {prepareLesson,reading} from './teacher.js'

// A model may phrase a cited passage, but never supplies a scene or a command.
const lectures={}
const title=id=>nodes.get(id).name
const refs=(id,relation)=>edges.filter(e=>e.from===id&&e.relation===relation).map(e=>e.id)
function overview(id){
 const question='讲讲'+title(id)
 const reply=reading(prepareLesson(question))
 return {id,question,title:title(id)+' · 图谱导读',text:reply.text,refs:reply.refs}
}
for(const [id,p] of Object.entries(pathways)){
 const all=p.branches.flatMap(b=>b.refs)
 const intro={id,title:p.name+' · 对读线索',text:'这一课从'+p.name+'出发。'+p.scope+'。先读两列的线索，试着找出两种解释的差别。单个表现不能确定证候。',refs:all,branch:0,step:0}
 const slides=[intro]
 p.branches.forEach((b,branch)=>{
   const label=title(b.id)
   slides.push({id,branch,step:1,title:label+' · '+b.theme,text:'从“'+b.cue+'”这条线索读起。'+b.explain,refs:b.refs})
   slides.push({...overview(b.id),title:label+' · 三维观察'})
 })
 slides.push({id,branch:1,step:3,title:'回看两条路径',text:p.summary+'请回想，两条路径各从哪里讲起？',refs:all})
 lectures[id]={title:p.name+' · 两条病机路径',slides}
}
for(const [id,f] of Object.entries(formulas)){
 const slides=[overview(id)]
 f.groups.forEach((g,group)=>slides.push({id,group,title:g.title,text:g.text,refs:refs(id,'组成含')}))
 slides.push({...overview('gc'),title:'从方中甘草看归经'})
 slides.push({id,title:'回到原方 · 核对出处',text:f.edition+'请回忆组成栏中的药名。这里只对照文献，不据此选药。',refs:refs(id,'组成含')})
 lectures[id]={title:f.name+' · 组方配伍',slides}
}
for(const [id,l] of Object.entries(lessons)){
 const first=overview(id)
 const slides=[first,{id,normal:true,title:'常态 · '+l.normal[0],text:l.normal[1],refs:first.refs}]
 l.steps.forEach(([heading,text],phase)=>slides.push({id,phase,title:heading,text,refs:first.refs}))
 lectures[id]={title:l.title+' · 三维分解',slides}
}
lectures.tropism={title:'归经 · 八味药材',slides:Object.keys(herbs).map(overview)}
lectures.routes={title:'十二经脉 · 首末穴',slides:Object.keys(channels).slice(0,12).map(overview)}
export {lectures}
export function lectureFor(id){
 if(Object.hasOwn(lectures,id))return id
 if(Object.hasOwn(herbs,id))return 'tropism'
 if(Object.hasOwn(channels,id))return 'routes'
 return 'cough'
}
export function command(raw){
 const q=raw.trim().replace(/[。！？!?，,\s]/g,'')
 return new Map([['开始讲课','start'],['自动讲课','start'],['暂停讲课','pause'],['暂停','pause'],['继续讲课','resume'],['恢复讲课','resume'],['下一节','next'],['上一节','prev'],['重讲本节','repeat'],['结束讲课','stop'],['停止朗读','silence']]).get(q)
}
