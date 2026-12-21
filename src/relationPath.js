import {channels,routeSide} from './routes.js'
import {nodes,pathBetween,sources,permittedEdge,exactTerm,relationTokens} from './graph.js'
import {channelLessons,channelPath,channelPlan} from './channelLessons.js'
import {pointLessons,pointPlan} from './pointLessons.js'
import {relationShots,pairScript} from './relationShots.js'
import {sidedTarget} from './navigation.js'
import {pairedPath,pairedSteps} from './pairedPaths.js'
import {wristPlan} from './wristShot.js'

// Pin both original membership records and the intervening catalogue entry.
// This is a reading list, not an additional edge in the graph.
const readings=[
 ['LU7','G78','LU8','G80','LU9'],
 ['LI18','G100','LI19','G102','LI20'],
 ['GV20','G424','GV21','G426','GV22'],
 ['CV12','G392','CV13','G394','CV14']
]
export function spacedExamples(){
 return readings.map(([from,,,,to])=>[from,to]).filter(([a,b])=>readingPath(a,b)?.kind==='spaced')
}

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
 if(edges.length===2){
   const [a,b]=edges.map(e=>pointLessons.get(e.id))
   if(a?.point===from&&b?.point===to&&a.channel===b.channel){
     const gap=Math.abs(a.index-b.index)
     if(gap===1)return {...path,kind:'neighbors',pair:[a,b]}
     if(gap!==2)return
     const [first,last]=a.index<b.index?[a,b]:[b,a]
     const between=channels[a.channel].points[first.index+1]?.id
     if(readings.some(([p,x,mid,y,q])=>p===first.point&&x===first.id&&mid===between&&y===last.id&&q===last.point))
       return {...path,kind:'spaced',pair:[a,b],between}
   }
 }
 const bridge=pairedPath(path)
 if(bridge)return {...path,...bridge}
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

export function neighborSides(path,side){
 if(!path?.pair)return
 const [a,b]=path.pair,r=channels[a.channel]
 return [routeSide(r,side,a.index,a.index),routeSide(r,side,a.index,b.index)]
}
function neighborSteps(path,side,n){
 const [a,b]=path.pair,r=channels[a.channel]
 const [first,last]=neighborSides(path,side)
 const course={kind:'route',id:a.channel,side:routeSide(r,first,a.index)}
 const list=[{kind:'point',id:a.point,side:first},{kind:'belongs',id:a.id,side:first}]
 if(n>=5)list.push(course)
 list.push({kind:'belongs',id:b.id,side:last},{kind:'point',id:b.point,side:last})
 if(n===6)list.push({...course})
 return list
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
 if(path.pair)return neighborSteps(path,side,n)
 if(kind==='bridge')return pairedSteps(path,side,n)
 if(kind==='member')return pointPlan(member,from,side,n)
 if(kind==='two')return twoSteps(path,side,n)
 if(kind==='wrist')return wristPlan(side,n,true)
 if(kind==='concepts'){
   const items=[from,to].map(id=>({kind:'organ',id:channels[nodes.get(id).action[1]].organ}))
   return pairScript(items,n,edges[0].relation)
 }
 if(!course)return []
 const start=course.to===from||nodes.get(from).action?.[1]===course.to?course.to:course.from
 const plan=channelPlan(course,start,side)
 return kind==='paired'&&n===4?plan.slice(1,5):plan.slice(0,n)
}

// A pair of exact names may introduce a two-link lesson. Do not connect
// arbitrary concepts through the shortest path picked by graph search.
export function pointConnection({text,subject,linked,specific},find,n){
 if(specific)return
 const via=subject.match(/^从(.+?)到(.+?)(?:的)?(?:关系链|关联路径|两步对读)$/)
 // Adding a duration to a two-point query must not turn it into two
 // independent tours. Leave explicit comparison and organ requests alone.
 const bare=!via&&!linked&&subject===text
 let terms=[]
 if(bare){
   if(!/[与和及跟→到]/.test(text))return
   const pair=relationTokens(text)
   if(pair.length!==2)return
   const [a,b]=pair.map(exactTerm)
   if(nodes.get(a?.id)?.type!=='经穴'||nodes.get(b?.id)?.type!=='经穴')return
   if(a.id===b.id)return a.side&&b.side&&a.side!==b.side?undefined:[]
   terms=[pair]
 }else if(via)terms=[via.slice(1)]
 else if(linked)terms=Array.from(text.matchAll(/[与和及跟→]/g),m=>[text.slice(0,m.index),text.slice(m.index+1)])
 for(const pair of terms){
   const [a,b]=pair.map(t=>find(t)||(t.endsWith('穴')?find(t.slice(0,-1)):undefined))
   if(a?.kind==='point'&&b?.kind==='point'){
     const path=readingPath(a.id,b.id)
     // A path without a course may still offer its source records.
     if(!path?.pair){
       if(bare)return []
       continue
     }
     const [start,end]=path.pair
     const r=channels[start.channel]
     const [first,last]=pair.map(t=>sidedTarget(t)?.side)
     const fromLast=routeSide(r,last,end.index,start.index)
     if(first&&last&&first!==fromLast)return []
     const side=first||fromLast||a.side||'L'
     return readingPlan(path,side==='M'?'L':side,n)
   }
   if(a&&b&&[a,b].some(item=>item.kind==='point')&&[a,b].some(item=>item.kind==='route')){
     const path=readingPath(a.id,b.id)
     if(path?.kind!=='bridge')continue
     const [first,last]=pair.map(t=>sidedTarget(t)?.side)
     if(first&&last&&first!==last)return []
     const point=a.kind==='point'?a:b
     return readingPlan(path,first||last||point.side,n)
   }
   for(const pos of [0,1]){
     const token=pair[pos],other=pair[1-pos]
     if(nodes.get(other)?.type!=='脏腑')continue
     const p=find(token)||(token.endsWith('穴')?find(token.slice(0,-1)):undefined)
     if(!['point','route'].includes(p?.kind))continue
     const path=pos?readingPath(other,p.id):readingPath(p.id,other)
     if(['two','bridge'].includes(path?.kind))return readingPlan(path,p.side,n)
   }
 }
}
