import {channels,routeSide} from './routes.js'
import {pathAnchor,sideAt} from './graphSide.js'
import {lessonRequest} from './lessonLanguage.js'
import {blockedDemo,spoken} from './navigation.js'
import {traditionalText} from './chineseScript.js'
import {exactTerm,namedPair,nodes,pathBetween,relationPhrase,relationTokens} from './graph.js'

// The point and the channel origin can be on opposite sides. Keep the
// actual reference for each, never a copy of the conversation transcript.
export function membershipSubjects(path){
 const r=channels[path?.id],p=r?.points[path?.point]
 if(!p||!(r.midline?path.side==='M':['L','R'].includes(path.side)))return
 const item=(id,side)=>({id,side})
 return [item(p.id,path.side),item(r.id,routeSide(r,path.side,path.point))]
}
// An explicit text lookup need not have moved the camera. Keep the
// matched point or channel, including its side, until the scene changes.
export function namedSubjects(reply){
 const node=nodes.get(reply?.id)
 if(reply?.matched||!['经穴','经脉'].includes(node?.type))return
 const ids=[node.id]
 if(reply.end!==node.id&&nodes.get(reply.end)?.type===node.type)ids.push(reply.end)
 return ids.map(id=>({id,side:sideAt(reply.anchor,id)}))
}
const location={R:'右侧',L:'左侧',M:'正中'}
function nameOf({id,side},label=false){
 return (side==='M'&&!label?'':location[side])+nodes.get(id).name
}

const pronoun=/^(它|这个|这个穴位|这条经|前者|后者|第一个|第二个)$/
const pointTest=/^(它|这个|这个穴位|前者|后者|第一个|第二个)(?:(?:的)?(?:对应|属于|关联|归属|归)(?:的)?(?:是)?哪(?:一)?条经(?:脉|络)?|是什么穴位)$/
const describe=/^(它|这个|这个穴位|这条经|前者|后者|第一个|第二个)是什么$/

// Use only complete catalogue expressions. A request explicitly referring
// to the screen still follows the live scene, not the last graph lookup.
export function focusQuestion(raw,focus,lang,path){
 if(!focus||typeof raw!=='string'||raw.length>120||/[<>\x00-\x1f]/.test(raw)||blockedDemo(raw))return
 raw=raw.replace(/^(?:带我看看|看看|讲)(它|前者|后者)$/,'讲解$1').replace(/^它在哪儿$/,'它是什么')
 const change=/^换(?:到|成)(左|右)边$/.exec(raw)
 if(focus.subjects.length===2&&(change||raw==='把这两个都讲一下')){
   const [first,last]=focus.subjects
   if(change&&first.side==='M')return {clarification:{text:'正中位置无需换侧。',choices:[]}}
   const a=change?{...first,side:change[1]==='左'?'L':'R'}:first
   const b=change?{...last,side:sideAt(a,last.id)}:last
   if(namedPair([nameOf(a),nameOf(b)]))return {reference:'讲解'+nameOf(a)+'和'+nameOf(b)+'的关系'}
 }
 const request=lessonRequest(raw)
 if(request?.specific)return
 const phrase=request?.text||relationPhrase(spoken(raw).replace(/^那/,''))
 const linked=request?request.linked:phrase.endsWith('的关系')
 const point=!request&&pointTest.exec(phrase)
 const single=request?phrase:(point||describe.exec(phrase))?.[1]
 const parts=linked?relationTokens(phrase.replace(/的关系$/,'')):[single]
 const index=parts.findIndex(t=>pronoun.test(t))
 if(index<0||parts.length!==(linked?2:1))return
 if(linked){
   const other=exactTerm(parts[1-index])
   if(!['经穴','经脉','脏腑'].includes(nodes.get(other?.id)?.type))return
 }
 const token=parts[index],subjects=focus.subjects
 const order=['前者','第一个'].includes(token)?0:['后者','第二个'].includes(token)?1:-1
 const forced=point?'经穴':({'这个穴位':'经穴','这条经':'经脉'})[token]
 const screen=pathAnchor(path)
 if(!linked&&!request&&order<0&&subjects.length===1&&screen?.id===subjects[0].id&&screen.side===subjects[0].side)return
 const choices=[]
 for(const [i,subject] of subjects.entries()){
   if(order>=0&&i!==order||forced&&nodes.get(subject.id).type!==forced)continue
   if(order<0&&!forced&&focus.selected&&subject.id!==focus.selected)continue
   const words=parts.slice()
   words[index]=nameOf(subject)
   if(linked){
     const pair=namedPair(words)
     if(!pair||!pathBetween(pair.id,pair.end).length)continue
   }
   const suffix=linked?'的关系':point&&!phrase.endsWith('是什么穴位')?'属于哪条经':''
   const query=(request?'用'+request.total+'秒讲解':'')+words.join('和')+suffix
   const label=nameOf(subject,true)
   choices.push({id:subject.id,label:lang==='zh-Hant'?traditionalText(label):label,query})
 }
 if(choices.length===1)return {reference:choices[0].query,...(order>=0?{selected:choices[0].id}:{})}
 const sameType=subjects.length===2&&nodes.get(subjects[0].id).type===nodes.get(subjects[1].id).type
 const text=choices.length?sameType?'刚才提到了两个对象。要继续看哪一个？':'这里的「它」指刚才的穴位，还是所属经脉？':'请核对刚才的对象、名称与侧别。'
 return {clarification:{text:lang==='zh-Hant'?traditionalText(text):text,choices}}
}
