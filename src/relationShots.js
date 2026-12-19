import {edges,nodes,sources} from './graph.js'
import {pairReference,topicForKey} from './bodyLinks.js'

// Only direct, catalogued relations with two anatomy references can be
// projected. Preserve the published edge direction even in reversed queries.
export const relationShots=new Map()
for(const edge of edges){
 if(!['表里','相生','相克'].includes(edge.relation)||edge.domain!=='tcm')continue
 const ref=pairReference(edge.id)
 if(!ref||!sources[edge.source]?.url)continue
 const {from,to,relation}=edge
 const context=relation==='表里'
   ?'在传统脏腑配对中，'+from+'与'+to+'互为表里。'
   :'在五行配属中，图谱把'+from+'到'+to+'标为“'+relation+'”。请留意箭头方向。'
 const limit='人体只作位置参照。这条传统关系不表示解剖连接，也不能用来判断个人病情。'
 relationShots.set(edge.id,{edge,ref,context,limit})
}
export function relationFor(step){
 return ['relation','recap'].includes(step?.kind)?relationShots.get(step.id):null
}
export function pairScript(items,n,requested){
 if(!items.every(s=>s.kind==='organ')||items.length!==2)return []
 const topics=items.map(s=>topicForKey(s.id))
 const found=[...relationShots.values()].find(({edge:e})=>topics.includes(e.from)&&topics.includes(e.to)&&(!requested||e.relation===requested))
 if(!found)return []
 const id=found.edge.id
 const [a,b]=items.map(s=>({kind:'organ',id:s.id,view:'front'}))
 const routes=topics.map(topic=>({kind:'route',id:nodes.get(topic).action[1]}))
 const relation={kind:'relation',id},recap={kind:'recap',id}
 if(n===4)return [a,b,relation,recap]
 if(n===5)return [a,b,relation,...routes]
 return [a,b,relation,...routes,recap]
}
export function relationCues(step){
 const {edge,context,limit}=relationFor(step)
 if(step.kind==='recap')return [[0,'回想一下，刚才这条线表示身体里有一条管道吗？'],[.48,'它表示传统理论中的“'+edge.relation+'”。可以点镜头标题，查看关系编号和资料。']]
 return [[0,context],[.46,limit]]
}
