import {relation,organs} from './relations.js'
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
// Each meridian has a reading exercise anchored to an intermediate point.
const stops={
 LU:['LU7','区分列缺附近的腕部支线与主线。主线的末穴和通往食指的支线各是哪一条？'],
 LI:['LI4','记下手背的合谷，再沿上肢外侧向头面追踪。注意面部交叉后的左右变化。'],
 ST:['ST36','先认出足三里，再回看它与前一穴犊鼻的编号。想一想，足阳明的编号朝头还是朝足增加？'],
 SP:['SP6','从足内侧向上观察三阴交。对照这条线和足阳明胃经的方向，哪一条从足走向胸部？'],
 HT:['HT7','在腕部找到神门，朝编号增加的方向看。你能在少冲之前找到少府吗？'],
 SI:['SI11','看肩胛区的天宗。小肠经经过背侧后转向头面，试着把肩部和耳前两段接起来。'],
 BL:['BL40','观察委中，再看模型背侧的两列。编号从委中切换到附分时存在跳转，不能把两点直接连成体表路线。'],
 KI:['KI3','先看太溪，再回忆涌泉。肾经与膀胱经一条上行、一条下行，哪一条从足底起看？'],
 PC:['PC6','以内关为参照，看看腕部到掌心的顺序。分清通向中指的主线和联系无名指的支线。'],
 TE:['TE5','对照外关与心包经的内关。沿手背和上肢外侧向上追踪，看看路线怎样绕过耳侧。'],
 GB:['GB34','从阳陵泉向足部看。再回到头侧，辨认耳周曲折的路线和下肢外侧较长的线段。'],
 LR:['LR3','看足背的太冲。沿足厥阴向上，注意它与足太阴在小腿内侧的相对位置变化。'],
 CV:['CV8','以神阙作为腹部参照，比较任脉与左右成对的经脉。正中线的穴名只列一次。'],
 GV:['GV20','先看头顶的百会，再顺序看向面部。留意印堂是增列编号，龈交只用唇部投影提示。']
}
for(const [id,[mark,exercise]] of Object.entries(stops)){
 const c=channels[id],points=c.points,first=points[0],last=points.at(-1)
 const i=points.findIndex(p=>p.id===mark)
 const pair=points.slice(i-1,i+2)
 const all=[first,...pair,last].flatMap(p=>refs(p.id,'归属'))
 const direction=c.direction.replace(' → ','走向').replace(' · ','，')
 lectures[id]={title:c.name+' · 循行精读',slides:[
   {id,route:id,title:'看全程 · '+c.name,text:'观察方向，'+direction+'。'+c.summary,refs:all},
   {id:first.id,route:id,title:'首穴 · '+first.name,text:'按本课编号，首穴是'+first.name+'，下一穴是'+points[1].name+'。体表编号只用来识读模型，不能代替完整的经脉循行。',refs:[...refs(first.id,'归属'),...refs(points[1].id,'归属')]},
   {id:mark,route:id,title:'沿线辨认 · '+title(mark),text:exercise+'按图中编号依次读作'+pair.map(p=>p.name).join('、')+'。',refs:pair.flatMap(p=>refs(p.id,'归属'))},
   {id:last.id,route:id,title:'末穴 · '+last.name,text:'最后两穴依次为'+points.at(-2).name+'、'+last.name+'。'+(c.midline?'把任脉和督脉的前后正中线放在一起比较。':'这条经与'+c.next.name+'衔接。末穴名称与交接部位要分别理解。')+'回忆一下，刚才观察的中间一站是哪一穴？',refs:[...refs(points.at(-2).id,'归属'),...refs(last.id,'归属')]}
 ]}
}
for(const [kind,key] of ['generate','restrain','pair'].entries()){
 const slides=organs.slice(0,kind===2?6:5).map(([id],index)=>{
   const r=relation(kind,index),[a,b]=r.labels
   const label=['相生','相克','表里'][kind]
   const links=edges.filter(e=>e.from===a&&e.to===b&&e.relation===label)
   const text=kind===2?
     '把'+r.meridians.map(title).join('与')+'放在一起看。按本课的表里配对，一条属'+a+'，另一条属'+b+'。'+(index===5?'心包与三焦只作概念展示。':'试着遮住文字，分别说出这两条经脉的全名。'):
     '从'+r.first+'读向'+r.last+'。在五行配属中，这里用“'+r.verb+'”表示'+(kind?'制约':'资生')+'关系。接着从'+r.last+'出发，下一项是什么？'+(index===4?'回到第一组，检查有没有把方向读反。':'')
   return {id,kind,index,title:r.first+(kind===2?'与':r.verb)+r.last,text,refs:[...links.map(e=>e.id),...r.meridians.flatMap(k=>refs(k,'属'))]}
 })
 lectures[key]={title:['五行相生 · 顺序','五行相克 · 方向','脏腑表里 · 六组关系'][kind],slides}
}
lectures.lungQi={title:'肺气 · 宣发与肃降',slides:[
 {id:'shed',title:'宣发 · 向上向外',text:'观察肺部向外展开的箭头。中医以宣发描述肺气向上、向外布散的趋势。画面方向用来帮助记忆。',refs:['R06']},
 {id:'sink',title:'肃降 · 向下向内',text:'再看向下的箭头。肃降强调向下、向内。把这两个方向与上一节对照，注意它们是同一理论中的两种趋势。',refs:['R07']},
 {...overview('reverse'),title:'对照 · 肺气上逆'},
 {id:'sink',title:'辨方向 · 回到肃降',text:'现在回到肃降。请用自己的话说出它与宣发的方向差异。不要把气机箭头理解成真实气流。',refs:['R06','R07']}
]}
export {lectures}
export function lectureFor(id){
 if(Object.hasOwn(lectures,id))return id
 if(Object.hasOwn(herbs,id))return 'tropism'
 if(id==='sink'||id==='shed')return 'lungQi'
 return 'cough'
}
export function command(raw){
 const q=raw.trim().replace(/[。！？!?，,\s]/g,'')
 if(/^(?:老师|请|可以|能不能|能|麻烦)*(?:刚才那一段|刚才这段)?(?:可以|能不能|能)?再讲一遍(?:吗|吧)?$/.test(q))return 'repeat'
 return new Map([['开始讲课','start'],['自动讲课','start'],['暂停讲课','pause'],['暂停','pause'],['继续讲课','resume'],['继续上课','resume'],['继续讲','resume'],['接着讲','resume'],['回到课程','resume'],['等一下','pause'],['先停一下','pause'],['上一段','prev'],['下一段','next'],['恢复讲课','resume'],['下一节','next'],['上一节','prev'],['重讲本节','repeat'],['结束讲课','stop'],['停止朗读','silence']]).get(q)
}
