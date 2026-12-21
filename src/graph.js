import {normalize,parseQuery} from './knowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {sidedTarget,pointCodeQuery} from './navigation.js'
import {nodes} from './graphData.js'
import {anchorOf,sideAt,sideForNetwork} from './graphSide.js'
export * from './graphData.js'

export function findNodes(raw){
 const q=normalize(raw)
 if(!q)return []
 const entries=Array.from(nodes.values())
 const exact=entries.find(n=>n.id.toLowerCase()===q||n.name===q)
 if(exact)return [exact]
 return entries.filter(n=>n.name.includes(q)||n.id.toLowerCase().startsWith(q)||(n.type==='经脉'&&n.name.endsWith(q)))
}
const organAliases=new Map([
 ['心脏','心'],['肺部','肺'],['肺轮廓','肺'],['肝脏','肝'],['脾脏','脾'],
 ['双肾','肾'],['肾脏','肾'],['胆囊','胆'],['胃部','胃']
])
const alias=s=>organAliases.get(s)||s
// Search fields may resolve a familiar anatomical label. Leave free-form
// teacher queries and the medical safety checks on the original wording.
export function networkMatches(input){
 const q=normalize(input)
 if(q.endsWith('穴')){
   const name=q.slice(0,-1)
   const list=findNodes(name).filter(n=>n.type==='经穴'&&(n.name===name||n.id.toLowerCase()===name))
   if(list.length)return list
 }
 return findNodes(alias(q))
}
// Match a full catalogue name before interpreting any character as a
// connector or particle. In particular 和, 会 and 穴 can all be in names.
const known=new Map()
for(const node of nodes.values()){
 for(const text of [node.name,node.id])known.set(normalize(text),node)
 if(node.type==='经脉'&&node.name.length>3)known.set(node.name.slice(3),node)
}
export function exactTerm(token){
 const named=known.get(alias(token))
 if(named)return {id:named.id}
 const point=token.endsWith('穴')&&known.get(token.slice(0,-1))
 if(point?.type==='经穴')return {id:point.id}
 const target=sidedTarget(token)
 if(target)return {id:target.id,side:target.side}
}
const prior=/^(?:它|这个|这条经|这个穴位|前者|后者|第一个|第二个|上一个|这里|当前画面|选中的结构|这一幕)$/
const complete=token=>exactTerm(token)||prior.test(token)
const suffix=/^(?:之间)?(?:为什么|为何|怎么|如何|是怎么)?(?:在中医(?:理论)?(?:里面|里|中))?(?:会|是)?(?:有|有什么|有哪些|有何|的)?(?:关系|关联|联系|相关联|相联系|有关系|有关)(?:的|起来的|呢|吗)?$/
function splitPair(q,question){
 if(q.length>96)return
 for(const {index} of q.matchAll(/[和与及跟→到]/g)){
   const left=q.slice(0,index)
   if(!complete(left))continue
   const rest=q.slice(index+1)
   if(!question&&complete(rest))return [left,rest]
   if(question){
     for(let n=Math.min(rest.length-1,24);n>0;n--){
       if(suffix.test(rest.slice(n))&&complete(rest.slice(0,n)))return [left,rest.slice(0,n)]
     }
   }
 }
}
export function relationTokens(clean){
 if(complete(clean))return [clean]
 return splitPair(clean,false)||clean.split(/[和与及跟到→]/)
}
export function relationPhrase(text){
 const q=normalize(simplifiedCommand(text))
 const plain=q.replace(/^(?:老师|请问|能否解释一下|请解释一下|请讲讲|我想知道)?(?:在中医(?:理论)?(?:里面|里|中))?(?:为什么|为何)?/,'')
 const pair=splitPair(plain,true)
 if(!pair)return q
 return alias(pair[0])+plain[pair[0].length]+alias(pair[1])+'的关系'
}
// Return only catalogue identities and a checked side. The caller still
// checks graph reachability and the safety of the original request.
export function namedPair(parts){
 if(parts.length!==2)return
 const terms=parts.map(exactTerm)
 const [id,end]=terms.map(t=>t?.id)
 if(!id||!end||id===end)return
 const targets=terms.filter(t=>t.side)
 if(!targets.length)return {id,end}
 const side=sideForNetwork(targets[0],id,end)
 const anchor={id:anchorOf(id,end),side}
 if(targets.some(t=>sideAt(anchor,t.id)!==t.side))return
 return {id,end,side}
}
export function graphQuery(q){
 q=pointCodeQuery(q)
 if(['safety','distribution'].includes(parseQuery(q).key))return
 const explicit=/图谱|图谱中|关系链|关联路径|知识网络/.test(q)
 const phrase=relationPhrase(q)
 const clean=phrase.replace(/查看|显示|查询|知识图谱|图谱中|图谱|关系链|关联路径|知识网络|之间|有什么|有何|的关系|联系|关联|关系|是什么/g,'')
 const tokens=relationTokens(clean.replace(/的$/,'')).map(s=>s.replace(/的$/,''))
 if(tokens.length===2&&(explicit||/关系|关联|联系/.test(phrase))){
   return namedPair(tokens)||{unmatched:true}
 }
 if(explicit){
   if(!clean)return {id:'heartCase'}
   const choices=findNodes(clean.replace(/的$/,''))
   const id=choices.length===1?choices[0].id:undefined
   return id?{id}:{unmatched:true}
 }
 if(/^(嗳气|脘腹冷痛|胃失和降|温煦不足|失眠|心悸|腹泻|腹痛|逍遥散|逍遥散组成|逍遥散有哪些组成|肝失疏泄|脾失健运|肾水不足|宣肃失常)$/.test(clean))return {id:findNodes(clean.startsWith('逍遥散')?'逍遥散':clean)[0].id}
}
export const graphTopics={
 stomachCase:['胃的气往上冲','胃的和降功能失常'],
 yangCase:['脾和肾温煦不够','脾肾阳气不足'],
 fireCase:['肝火向上影响到肺','肝火引起的咳嗽'],
 sleepless:['睡不着觉','夜间很难入睡','入睡困难的相关知识','难以入眠'],
 palpitation:['心里慌张心跳不安','心跳慌乱的表现','心慌的知识'],
 liverCase:['肝和脾之间失去协调','肝脾关系失调时的表现','肝气郁结和脾虚有什么联系'],
 heartCase:['心和肾之间失去协调','心火和肾水失去平衡','心和肾无法相互协调'],
 reverse:['肺里的气往上冲','肺的气机往上逆行','肺不能向下通降'],
 loose:['腹泻的相关知识','拉肚子的相关知识'],
 xys:['逍遥古方由哪些药材组成','逍遥散里面有什么药材']
}
