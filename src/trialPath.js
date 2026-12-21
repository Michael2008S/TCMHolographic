import {parseScene} from './shareLink.js'
import {nodes,pathBetween,permittedEdge,sources} from './graph.js'
import {pointLessons} from './pointLessons.js'
import {channels} from './routes.js'
import {readingPath} from './relationPath.js'

// Candidate material only. This builder is separate from readingPath, so
// an address or a normal lookup can never activate a candidate lesson.
const byPoint=new Map([...pointLessons.values()].map(m=>[m.point,m]))
function valid(member,channel,index){
 const edge=member?.edges[0]
 const point=channels[channel]?.points[index]
 const ref=edge&&sources[edge.source]
 return !!point&&member?.point===point.id&&member.channel===channel&&member.index===index&&
   pointLessons.get(member.id)===member&&edge?.from===point.id&&edge.to===channel&&edge.relation==='归属'&&
   edge.id===member.id&&permittedEdge(edge)&&edge.source==='STD'&&ref?.locator&&ref.url?.startsWith('https://')&&
   nodes.get(point.id)?.name===point.name
}
export function trialPath(from,to){
 const a=byPoint.get(from),b=byPoint.get(to)
 if(!a||!b||a.channel!==b.channel||![2,3].includes(Math.abs(a.index-b.index))||readingPath(from,to))return
 const edges=pathBetween(from,to)
 if(edges.length!==2||edges[0]!==a.edges[0]||edges[1]!==b.edges[0])return
 const order=Math.sign(b.index-a.index)
 const middle=[]
 for(let i=a.index;;i+=order){
   const id=channels[a.channel].points[i]?.id
   if(!valid(byPoint.get(id),a.channel,i))return
   if(i===b.index)break
   if(i!==a.index)middle.push(id)
 }
 return {from,to,edges,pair:[a,b],kind:'spaced',trial:true,middle}
}

// Pass this resolver only to the network opened by the review panel.
// It cannot grant access to another pair, and no trial state goes into a URL.
export function trialScope(item){
 if(item?.kind!=='course'||item.stage!=='consider')return
 const scene=parseScene(item.hash)
 if(scene?.kind!=='net')return
 const {root,end}=scene
 if(!trialPath(root,end)||!trialPath(end,root))return
 return (a,b)=>{
   if(a===root&&b===end||a===end&&b===root)return trialPath(a,b)
 }
}
