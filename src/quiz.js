import {lectures} from './lectures.js'
import {edges,nodes} from './graph.js'
import {channels} from './routes.js'
import {formulas,pathways} from './study.js'
import {lessons} from './cases.js'

// Each answer is fixed by a particular course passage. Never grade generated text.
const name=id=>nodes.get(id).name
const byId=new Map(edges.map(e=>[e.id,e]))
const points=Object.values(channels)
const labels=points.slice(0,12).map(c=>c.name)
const ingredients=[...nodes.values()].filter(n=>n.type==='中药材').map(n=>n.name)
const roles={
 sjzt:['居君位','侧重燥湿','作为使药调和诸药'],
 xys:['疏肝','与茯苓并列讲解健脾','辅助疏散','在另一份方论中写作炙甘草'],
 jgt:['在方解中对应宣肺利咽']
}
const themes=Object.values(pathways).flatMap(p=>p.branches.map(b=>b.theme))
export const bank=new Map()
export const byCourse={}
for(const [course,{slides}] of Object.entries(lectures)){
 const list=byCourse[course]=[]
 function add(key,index,prompt,answer,alternatives,explain){
   const id=course+'/'+key
   const others=[...new Set(alternatives)].filter(s=>s!==answer)
   if(!answer||others.length<2||bank.has(id))throw Error('无效题目 '+id)
   const question={id,course,index,prompt,answer,others,explain,refs:slides[index].refs}
   bank.set(id,question)
   list.push(question)
 }
 if(channels[course]){
   add('direction',0,'本课观察'+name(course)+'时，图上的方向是？',channels[course].direction,
     points.map(c=>c.direction),slides[0].text)
   const names=slides.slice(1).map(s=>name(s.id))
   for(const [i,role] of ['首穴','沿线辨认时重点观察的穴位','末穴'].entries()){
     add(slides[i+1].id,i+1,'按本课编号，'+name(course)+'的'+role+'是哪一个？',names[i],names,
       '本课从'+names[0]+'读起，中途重点看'+names[1]+'，最后读到'+names[2]+'。')
   }
 }else if(course==='routes'){
   slides.forEach((s,i)=>{
     const c=channels[s.id]
     add(s.id,i,'按编号从'+c.points[0].name+'读到'+c.points.at(-1).name+'，对应哪条经？',c.name,labels,
       c.name+'的首末穴编号分别是 '+c.points[0].id+' 和 '+c.points.at(-1).id+'。')
   })
 }else if(pathways[course]){
   add('scope',0,'这节'+pathways[course].name+'对读课采用了哪组资料？',pathways[course].scope,
     Object.values(pathways).map(p=>p.scope),slides[0].text)
   pathways[course].branches.forEach((b,i)=>{
     add(b.id,i*2+1,pathways[course].name+'的两条路径中，“'+name(b.id)+'”这段从哪个主题讲起？',
       b.theme,themes,b.explain+'这里只回顾讲稿，不能凭单一表现确定证候。')
   })
 }else if(formulas[course]){
   const f=formulas[course],all=Object.keys(f.roles).map(name)
   add('composition',0,'按本课组成栏，'+f.name+'列了几味药材？',all.length+' 味',
     Object.values(formulas).map(item=>Object.keys(item.roles).length+' 味'),slides[0].text)
   f.groups.forEach((g,i)=>{
     const target=g.ids[0]
     add('group'+i,i+1,'按本课'+f.name+'的方解，哪一味药'+roles[course][i]+'？',
       name(target),all.length>=3?all:ingredients,g.text)
   })
   add('all',slides.length-1,'哪一组药材都列在本课'+f.name+'的组成栏中？',all.slice(-2).join('、'),
     ingredients.filter(x=>!all.includes(x)).map(x=>all.at(-2)+'、'+x),'本课所列为'+all.join('、')+'。'+f.edition)
 }else if(lessons[course]){
   const involved=id=>slidesFor(id).filter(e=>e.relation==='涉及').map(e=>name(e.to)).join('、')
   function slidesFor(id){return lectures[id].slides[0].refs.map(k=>byId.get(k))}
   add('intro',0,'“'+name(course)+'”的开场讲解列出了哪些脏腑？',involved(course),
     Object.keys(lessons).map(involved),slides[0].text)
   const stages=slides.filter(s=>s.phase!==undefined).map(s=>s.title)
   stages.forEach((title,i)=>{
     add('phase'+i,i+2,'“'+name(course)+'”三维分解的第'+(i+1)+'步是什么？',title,stages,
       '本课演示顺序为'+stages.join('、')+'。'+slides[i+2].text)
   })
 }else if(course==='tropism'){
   slides.forEach((s,i)=>{
     const targets=s.refs.map(k=>name(byId.get(k).to))
     add(s.id,i,'本课收录的'+name(s.id)+'归经包括哪一条？',targets[0],labels.filter(l=>!targets.includes(l)),
       '按本课资料，'+name(s.id)+'归经列有'+targets.join('、')+'。')
   })
 }else if(course==='lungQi'){
   for(const [i,edge] of ['R06','R07'].map(k=>byId.get(k)).entries()){
     add(edge.to,i,'课中哪一项描述了“'+name(edge.to)+'”的方向？',edge.context,
       [byId.get('R06').context,byId.get('R07').context,'没有方向之分'],slides[i].text)
   }
 }else{
   const links=slides.map(s=>byId.get(s.refs[0]))
   links.forEach(({from,to,relation},i)=>{
     const prompt=relation==='表里'?'按表里配对，与'+from+'相配的是哪一腑？':
       '按五行'+relation+'的箭头，从'+from+'出发指向哪一脏？'
     add(from,i,prompt,to,links.map(e=>e.to),slides[i].title+'。'+slides[i].text)
   })
 }
}

export function choices(q,random=Math.random){
 const pool=q.others.slice()
 const options=[q.answer]
 for(let i=0;i<2;i++)options.push(pool.splice(Math.floor(random()*pool.length),1)[0])
 for(let i=2;i>0;i--){
   const j=Math.floor(random()*(i+1))
   const a=options[i];options[i]=options[j];options[j]=a
 }
 return options
}

export const normalizeVoice=raw=>raw.trim().toUpperCase().replace(/[。！？!?，,、\s.]/g,'')
export function quizCommand(raw,options=[]){
 const q=normalizeVoice(raw).replace(/^(?:我选|选)?第?[一二三123ABC](?:项|个)?(?:不对|说错了|改选|改成)/,'')
 const chosen=q.replace(/^(?:我选择|我选|选择|选|答案是)/,'')
 const index=options.findIndex(text=>normalizeVoice(text)===chosen)
 if(index!==-1)return index
 if(/^(开始|进入|来个|来一次)?(随堂测验|测验|本课测验|随堂测试)$/.test(q))return 'start'
 if(/^(复习错题|错题复习|重练错题)$/.test(q))return 'review'
 if(/^(退出测验|结束测验|回到讲课)$/.test(q))return 'exit'
 if(/^(下一题|查看成绩|看成绩|交卷)$/.test(q))return 'next'
 if(/^(再读一遍|重读题目|读题|重复题目)$/.test(q))return 'read'
 const match=q.match(/^(?:我选|选择|选项|选|答案是|我选择)?第?([ABC一二两三123])(?:项|个|个选项|选项)?$/)
 if(match)return ['A一1','B二两2','C三3'].findIndex(g=>g.includes(match[1]))
}
