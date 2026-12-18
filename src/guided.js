import {edges,nodes,sources} from './graph.js'

const indexed=new Map(edges.map(e=>[e.id,e]))
const start=['先读箭头上的字，再看两端的名称。','试着把图中的每一条连线读成一句话。','先辨认两个名称，再看资料怎样把它们联系起来。']
const end='这组图谱关系待专业复核，只用于理解资料，不能用于判断个人病情或选择用药。'
function row(id){
 const edge=indexed.get(id)
 if(!edge||edge.review==='rejected'||!sources[edge.source]?.locator)throw Error('unknown evidence')
 const {from,to,relation:r}=edge
 const a=nodes.get(from).name,b=nodes.get(to).name
 const phrasing={
   归属:()=>a+'是'+b+'的穴位。',
   表里:()=>a+'与'+b+'在传统理论中互为表里。',
   归经:()=>'传统归经资料把'+a+'与'+b+'联系起来。',
   组成含:()=>a+'的组成中列有'+b+'。',
   支脉分出于:()=>a+'的支脉从'+b+'分出。',
   支脉到达:()=>a+'的支脉走向'+b+'。',
   主线止于:()=>a+'的主线止于'+b+'。',
   体表始于:()=>'图中的'+a+'体表段从'+b+'开始。',
   体内起于:()=>'按传统循行记载，'+a+'在体内起于'+b+'。'
 }
 const sentence=Object.hasOwn(phrasing,r)?phrasing[r]():'图中从'+a+'到'+b+'，标注的关系是“'+r+'”。'
 return {edge,a,b,r,lines:[sentence,
   '从“'+a+'”出发，沿着“'+r+'”这条线，找到“'+b+'”。',
   '“'+a+'”与“'+b+'”怎样相连？请从'+a+'读向'+b+'，注意连线上的“'+r+'”。']}
}
function choices(refs){
 if(!Array.isArray(refs)||!refs.length||refs.length>5||new Set(refs).size!==refs.length)throw Error('invalid references')
 return refs.map(row)
}
export function guideSpec(refs){
 const rows=choices(refs)
 const select=count=>({type:'integer',enum:Array.from({length:count},(_,i)=>i)})
 const properties={intro:select(3),focus:select(rows.length),ask:select(2)}
 rows.forEach((_,i)=>properties['line'+i]=select(3))
 const format={type:'object',properties,required:Object.keys(properties),additionalProperties:false}
 // Send only authored triples. IDs, sources, user text and history stay here.
 const triples=rows.map(({a,r,b})=>[a,r,b])
 const messages=[
   {role:'system',content:'为待审图谱编排通俗导读。只输出符合格式的 JSON 整数选项。intro 为开头，0 先读关系、1 读成句子、2 比较名称。每条 line 选 0 陈述、1 沿箭头读、2 对比提问，连续多条可交替。focus 选适合回顾的一条，按零起编号。ask 选 0 复习关系或 1 复习终点。不得生成新句子。'},
   {role:'user',content:JSON.stringify({triples,format})}
 ]
 return {messages,format,triples}
}
// This second validation is also applied locally in the browser. The server
// can send only bounded indices. It never supplies prose, HTML or links.
export function guideText(refs,picks){
 const rows=choices(refs)
 const {format}=guideSpec(refs)
 if(!picks||typeof picks!=='object'||Array.isArray(picks)||Object.keys(picks).length!==format.required.length)throw Error('invalid guide')
 for(const [k,rule] of Object.entries(format.properties)){
   if(!Object.hasOwn(picks,k)||!rule.enum.includes(picks[k]))throw Error('invalid option')
 }
 const lines=rows.map(({edge,lines},i)=>({id:edge.id,edge,text:lines[picks['line'+i]]}))
 const {a,r,b,edge}=rows[picks.focus]
 const question=picks.ask?'从'+a+'沿“'+r+'”读过去，另一端是哪一个名称？':'从'+a+'到'+b+'的连线上标了什么？'
 return {intro:start[picks.intro],lines,question,answer:picks.ask?b:r,ref:edge.id,end,
   speech:[start[picks.intro],...lines.map(l=>l.text),end,'请回想一下。'+question].join('')}
}
