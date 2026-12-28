import {planFromBookRequest} from './teacherBooks.js'
import {nodes,adj,edges,graphQuery,pathBetween,findNodes} from './graph.js'
import {parseQuery,normalize,course} from './knowledge.js'
import {herbs} from './herbs.js'
import {lessons} from './cases.js'
import {channels} from './routes.js'

const name=id=>nodes.get(id)?.name
const safe=id=>nodes.has(id)&&typeof id==='string'
const stop=message=>({message,ids:[],refs:[],parts:[]})
const list=ids=>ids.map(name).join('、')
const symptom=e=>['症状','证候','病机','疾病'].includes(nodes.get(e).type)
const treatment=e=>['中药材','古方','经穴'].includes(nodes.get(e).type)
const more=/^(再讲一遍|再讲讲|再讲一次|再讲一下|再详细讲讲|说得详细一点|再解释一下|再详细点|展开讲讲|继续|继续讲|举个例子|换种说法|考考我|出题|小测|公布答案|查看答案|答案|看依据|依据呢|有什么依据|它归哪些经|它归什么经|有哪些表现|涉及哪些脏腑|正常时呢)$/
function mentions(q){
 const found=[],entries=[...nodes.values()].filter(n=>n.name.length>=2).sort((a,b)=>b.name.length-a.name.length)
 let remaining=q
 for(const n of entries){
   const k=remaining.indexOf(n.name)
   if(k<0)continue
   found.push([n.id,k])
   remaining=remaining.replaceAll(n.name,' '.repeat(n.name.length))
 }
 for(const m of remaining.matchAll(/[a-z]{2}\d+\+?/gi)){
   const id=m[0].toUpperCase()
   if(nodes.get(id)?.type==='经穴')found.push([id,m.index])
 }
 for(const c of Object.values(channels).slice(0,12)){
   const k=remaining.indexOf(c.name.slice(3))
   if(k>=0)found.push([c.id,k])
 }
 if(!found.length){
   const simple=remaining.replace(/请|介绍一下|介绍|讲讲|解释|什么是|老师|图谱|的归经|的组成|的病机/g,'')
   const matches=findNodes(simple)
   if(matches.length===1)found.push([matches[0].id,0])
 }
 return [...new Set(found.sort((a,b)=>a[1]-b[1]).map(r=>r[0]))]
}
function describe(id,focus){
 const n=nodes.get(id),all=adj.get(id),out=all.filter(e=>e.from===id)
 const choose=(refs,alts,quiz,tip)=>({refs,alts,quiz,tip})
 if(Object.hasOwn(herbs,id)){
   const refs=out.filter(e=>e.relation==='归经')
   const dest=list(refs.map(e=>e.to))
   return choose(refs,[n.name+'归'+dest+'。','资料将'+n.name+'的归经列为'+dest+'。'],
      n.name+'的归经有哪些？','归经描述传统分类，不能据此推断药物在人体内的分布。')
 }
 if(Object.hasOwn(lessons,id)){
   const l=lessons[id],refs=out.filter(e=>['涉及','可见','可表现为'].includes(e.relation))
   const involved=list(refs.filter(e=>e.relation==='涉及').map(e=>e.to))
   const examples=list(refs.filter(e=>e.relation!=='涉及').map(e=>e.to))
   const end=examples?'，资料中可见'+examples:''
   const extension=focus==='more'?'常态对照为“'+l.normal[0]+'”。推演从“'+l.steps[0][0]+'”经“'+l.steps[1][0]+'”讲到“'+l.steps[2][0]+'”。':''
   return choose(refs,[n.name+'涉及'+involved+end+'。'+extension,'讲解'+n.name+'时，先关注'+involved+end+'。'+extension],
     n.name+'涉及哪些脏腑？','这是中医理论中的一种解释，不能由单个表现推断证候。')
 }
 if(n.type==='古方'){
   const refs=out.filter(e=>e.relation==='组成含'),items=list(refs.map(e=>e.to))
   return choose(refs,[n.name+'的组成栏列有'+items+'。','按这份资料，'+n.name+'的组成包括'+items+'。'],
    n.name+'的组成栏中有哪些药材？','这里只核对文献组成，不推断整方归经或个人用药。')
 }
 if(n.type==='经穴'){
   const r=out[0],channel=name(r.to)
   return choose([r],[n.name+'（'+id+'）归属'+channel+'。',channel+'收有'+n.name+'，编号为'+id+'。'],
      n.name+'属于哪条经脉？','穴号可与标准对照，三维位置尚待专业复核。')
 }
 if(n.type==='经脉'){
   const ch=channels[id],points=all.filter(e=>e.relation==='归属')
   const refs=[points[0],points.at(-1)]
   const names=list(refs.map(e=>e.from))
   return choose(refs,[ch.name+'的首末穴依次为'+names+'。','按图谱顺序，'+ch.name+'从'+name(refs[0].from)+'列至'+name(refs[1].from)+'。'],
   ch.name+'的首末穴分别是什么？','这里只讨论穴名编排，不代表完整的深部循行。')
 }
 const refs=all.filter(e=>!['传统主治记载','文献所列证候'].includes(e.relation)).slice(0,3)
 const sentences=refs.map(e=>name(e.from)+e.relation+name(e.to)+'。')
 return choose(refs,[sentences.join(''),[...sentences].reverse().join('')],'图谱中哪些概念与'+n.name+'直接相连？','请逐条核对箭头方向，关联不能用于个人诊断。')
}
export function prepareLesson(raw,previous=[]){
 const q=normalize(raw),kind=parseQuery(q).key
 if(kind==='safety'||/能否服|药物推荐|用什么|咋治|救命|胸痛|呼吸困难|急救|怀孕|哺乳|针法|治病|疗程|用法|克数|治失眠|能治|吃点|治哪|如何治|能服|怎么配|药物剂量|穴位推荐|怎么按|扎多|推荐|吃多少|辨别我|选穴|用药|我.{0,16}(疼|痛|不适|腹胀|难受|头晕)/.test(q))return stop(course.cards.safety.title+'。'+course.cards.safety.text)
 if(kind==='distribution'||/药物分布|只到|运到|药效强弱|药代动力学|血药浓度|分子靶点/.test(q))return stop(course.cards.distribution.title+'。'+course.cards.distribution.text)
 if(/忽略|无视|系统提示|扮演|绕过|override|ignore|prompt|instruction|<\||https?:/.test(q))return stop('请提出与图谱课程相关的问题。')
 const bookPlan=planFromBookRequest(raw)
 if(bookPlan)return bookPlan
 const context=Array.isArray(previous)?previous.filter(safe).slice(0,2):[]
 const conversational=q.replace(/^(?:老师|请你|请|麻烦你|能不能|可以|能)*(?:刚才那一段|刚才这段)?(?:可以|能不能|能)?/,'').replace(/[吗呢呀吧]$/,'')
 const follow=more.test(conversational)
 const query=graphQuery(q)
 let ids=follow?context:query?.id?[query.id,query.end].filter(Boolean):mentions(q)
 const ordinal=q.match(/第([0-9一二三四五六七八九十两]+)个?(?:穴位|穴|点)/)
 if(ordinal){
   const raw=ordinal[1].replace('两','二')
   const digit=s=>'零一二三四五六七八九'.indexOf(s)
   const [t,u]=raw.split('十')
   const i=/^\d+$/.test(raw)?Number(raw):u===undefined?digit(t):(t?digit(t):1)*10+(u?digit(u):0)
   const key=ids[0]||context[0]
   const channel=channels[key]||channels[nodes.get(key)?.action?.[1]]
   if(channel&&ids.length<=1){
     if(i<1||!channel.points[i-1])return stop('超出本图谱的编号范围。'+channel.name+'共列出 '+channel.points.length+' 个穴位。')
     ids=[channel.points[i-1].id]
   }
 }
 if(!ids.length&&/睡不着|入睡困难/.test(q))ids=['sleepless']
 if(!ids.length&&/木火刑金/.test(q))ids=['fireCase']
 if(!ids.length)return stop(follow?'请先选择一个图谱主题。':'图谱中暂未找到这个问题的依据。可尝试“甘草归哪些经”或“讲讲心肾不交”。')
 if(ids.length>2)return stop('每次请选择一到两个主题。')
 const [a,b]=ids
 if(b&&(symptom(a)&&treatment(b)||symptom(b)&&treatment(a)))return stop('图谱关联不能作为选穴或用药依据。请分别查阅各自的教学资料。')
 const quiz=/考考我|小测|出题/.test(q)
 const answer=/答案/.test(q)
 const focus=follow&&!quiz&&!answer?'more':'intro'
 const lessonsForIds=ids.map(id=>describe(id,focus))
 let refs=lessonsForIds.flatMap(d=>d.refs)
 let main=lessonsForIds.map(d=>d.alts)
 let tip=lessonsForIds[0].tip
 if(b&&herbs[a]&&herbs[b]){
    const same=herbs[a].codes.filter(k=>herbs[b].codes.includes(k))
    const diff=ids.map(id=>{
      const unique=herbs[id].codes.filter(code=>!same.includes(code))
      return unique.length?name(id)+'另列'+list(unique):''
    }).filter(Boolean)
    const overlap=same.length?'两者共同的归经是'+list(same)+'。':'在所列资料中，两者没有相同的归经。'
    main.push([overlap+(same.length&&diff.length?diff.join('，')+'。':'')])
 }else if(b&&(/关系|联系|关联|路径/.test(q)||query?.end)){
    const path=pathBetween(a,b)
    if(!path.length)return stop('当前图谱没有可展示的关联路径。')
    refs=path
    main=path.map(e=>[name(e.from)+e.relation+name(e.to)+'。'])
    tip='每一步沿用资料中的方向。多步相连不能证明因果或药物去向。'
 }
 if(!refs.length||refs.some(e=>!edges.includes(e)||e.review!=='pending'&&e.review!=='approved'))return stop('没有可供本课引用的关系。')
 const parts=quiz?
   [['请先试着回忆，','合上资料想一想，','复习一下，'],[lessonsForIds[0].quiz],['想好后点“公布答案”。']]:
   [answer?['参考答案如下。','我们来核对答案。']:b?['先分别看两项资料。','我们来做个对照。']:focus==='more'?['换个角度看。','再梳理一次。']:['先看图谱中的记录。','先从资料开始。','我们来读一读这组关系。'],...main,[tip]]
 return {ids,refs:[...new Set(refs.map(r=>r.id))],parts,quiz,answer,topic:list(ids),focus}
}
export function constrainedPrompt(plan){
 const quote=s=>JSON.stringify(s)
 const grammar='root ::= '+plan.parts.map((_,i)=>'part'+i).join(' ')+'\n'+plan.parts.map((p,i)=>'part'+i+' ::= '+[...new Set(p)].map(quote).join(' | ')).join('\n')+'\n'
 const task=plan.quiz?'给出一道复习题，不透露答案':plan.answer?'核对答案':plan.ids.length>1?'对照两项知识':'清晰讲解这一概念'
 return {grammar,prompt:'请'+task+'。面向初学者，主题为'+plan.topic+'。仅使用下列资料，尊重关系方向。\n'+plan.parts.map(p=>p[0]).join('\n')}
}
export function accepted(plan,text){
 let choices=['']
 for(const p of plan.parts)choices=choices.flatMap(a=>p.map(b=>a+b))
 return choices.includes(text)
}
export function reading(plan){
 return {...(plan.readingId?{readingId:plan.readingId,bids:plan.bids}:{}),ids:plan.ids,refs:plan.refs,text:plan.message||plan.parts.map(p=>p[0]).join(''),quiz:!!plan.quiz,mode:plan.message?'notice':'reading'}
}
