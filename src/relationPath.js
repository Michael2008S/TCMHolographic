import {channels,routeSide} from './routes.js'
import {nodes,pathBetween,sources,permittedEdge} from './graph.js'
import {channelLessons,channelPath,channelPlan} from './channelLessons.js'
import {pointLessons,pointPlan} from './pointLessons.js'
import {relationShots,pairScript} from './relationShots.js'
import {wristPlan} from './wristShot.js'

// Only named lesson patterns may turn a graph walk into a course. The path
// order can change with the starting node. Each cited arrow stays intact.
export function readingPath(from,to){
 if(!nodes.has(from)||!nodes.has(to)||from===to)return
 const edges=pathBetween(from,to)
 if(!edges.length||edges.some(e=>!permittedEdge(e)||!sources[e.source]?.url||!sources[e.source].locator))return
 const path={from,to,edges}
 if(edges.every(e=>['R03','R04','R05'].includes(e.id)))return {...path,kind:'wrist'}
 const course=channelPath(from,to)
 if(course&&course.edges.length===edges.length&&edges.every(e=>course.edges.includes(e)))return {...path,kind:course.channel?'channel':'paired',course}
 const member=pointLessons.get(edges.find(e=>e.relation==='归属')?.id)
 if(member){
   if(edges.length===1)return {...path,kind:'member',member}
   const owner=channelLessons.get(edges.find(e=>e.relation==='属')?.id)
   if(edges.length===2&&owner?.channel===member.to&&owner.edges[0].from===member.to)return {...path,kind:'two',member,owner}
   return
 }
 if(edges.length!==1)return
 const edge=edges[0]
 if(relationShots.has(edge.id))return {...path,kind:'concepts'}
 // The sixth pairing has no two anatomical meshes. Retain the conceptual
 // lesson with its own scope statement and both channel references.
 const pair=channelLessons.get(edge.id)
 if(pair?.index!=null)return {...path,kind:'paired',course:pair}
}

function twoSteps({member,owner,from},side,n){
 const {point,channel,index}=member
 const route=channels[channel]
 const origin=routeSide(route,side,index)
 const place={kind:'point',id:point,side}
 const belongs={kind:'belongs',id:member.id,side}
 const path={kind:'route',id:channel,side:origin}
 const link={kind:'chain',id:owner.id,side:origin}
 const list=[place,belongs,path,link]
 if(n>=5)list.push(route.organ?{kind:'organ',id:route.organ,view:'front'}:path)
 if(n===6)list.push(link)
 return from===member.from?list:list.reverse()
}
export function readingPlan(path,side='L',n=6){
 if(!path||!['R','L'].includes(side)||![4,5,6].includes(n))return []
 const {from,to,kind,course,member,edges}=path
 if(kind==='member')return pointPlan(member,from,side,n)
 if(kind==='two')return twoSteps(path,side,n)
 if(kind==='wrist')return wristPlan(side,n,true)
 if(kind==='concepts'){
   const items=[from,to].map(id=>({kind:'organ',id:channels[nodes.get(id).action[1]].organ}))
   return pairScript(items,n,edges[0].relation)
 }
 if(!course)return []
 const start=course.to===from||nodes.get(from).action?.[1]===course.to?course.to:course.from
 const plan=channelPlan(course,start,course.channel?side:undefined)
 return kind==='paired'&&n===4?plan.slice(1,5):plan.slice(0,n)
}

// A pair of exact names may introduce a two-link lesson. Do not connect
// arbitrary concepts through the shortest path picked by graph search.
export function pointConnection({text,subject,linked,specific},find,n){
 if(specific)return
 const via=subject.match(/^从(.+?)到(.+?)(?:的)?(?:关系链|关联路径|两步对读)$/)
 const terms=via?[via.slice(1)]:linked?Array.from(text.matchAll(/[与和及跟→]/g),m=>[text.slice(0,m.index),text.slice(m.index+1)]):[]
 for(const pair of terms){
   for(const pos of [0,1]){
     const token=pair[pos],other=pair[1-pos]
     if(nodes.get(other)?.type!=='脏腑')continue
     const p=find(token)||(token.endsWith('穴')?find(token.slice(0,-1)):undefined)
     if(p?.kind!=='point')continue
     const path=pos?readingPath(other,p.id):readingPath(p.id,other)
     if(path?.kind==='two')return readingPlan(path,p.side,n)
   }
 }
}
