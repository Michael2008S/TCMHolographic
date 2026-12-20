import {channels,routeSide} from './routes.js'
import {edges,nodes,sources} from './graph.js'

// Resolve by an exact directed edge and by the route's own marker list.
// The text and IDs are never supplied by a prompt or extension author.
export const pointLessons=new Map()
const membership=new Map()
const limit='归属只说明经穴的目录分类。模型位置待复核，仅供观察。'
for(const edge of edges){
 const {id,from,to}=edge
 if(edge.relation!=='归属'||edge.domain!=='tcm'||edge.source!=='STD'||!sources.STD?.url||!sources.STD.locator)continue
 const marker=nodes.get(from),channel=nodes.get(to)
 const r=channels[to],index=marker?.action?.[2]
 if(marker?.action?.[0]!=='point'||marker.action[1]!==to||channel?.action?.[0]!=='channel'||channel.action[1]!==to||
   !r||r.points[index]?.id!==from||r.points[index].name!==marker.name||r.name!==channel.name)continue
 if(membership.has(from)||pointLessons.has(id))throw Error('归属关系重复 '+id)
 const title=marker.name+' '+from+' → '+r.name
 const context=marker.name+'的编号是 '+from+'，归属'+r.name+'。在本图谱中，'+to+' 是这条经脉的代号。'
 const item={id,from,to,edges:[edge],index,point:from,channel:to,title,context,limit,
   path:'经穴归属 · 模型位置待复核',cues:[[0,context],[.56,limit]]}
 membership.set(from,item)
 pointLessons.set(id,item)
}
export function pointPath(from,to){
 const item=membership.get(from)||membership.get(to)
 return item&&(item.from===from&&item.to===to||item.from===to&&item.to===from)?item:undefined
}
export function pointCourse({text,linked,specific},find){
 if(specific)return
 // Try the complete catalogue name first. 气穴 ends in 穴, and 耳和髎
 // contains 和. Neither character is necessarily a delimiter.
 const lookup=t=>find(t)||(t.endsWith('穴')?find(t.slice(0,-1)):undefined)
 if(linked){
   for(const {index} of text.matchAll(/[与和及跟→]/g)){
     const a=lookup(text.slice(0,index)),b=lookup(text.slice(index+1))
     const point=a?.kind==='point'?a:b,route=point===a?b:a
     if(point?.kind!=='point'||route?.kind!=='route')continue
     const item=pointPath(point.id,route.id)
     if(!item)continue
     const side=point.side||routeSide(channels[route.id],route.side,null,item.index)
     if(route.side&&side&&routeSide(channels[route.id],side,item.index)!==route.side)return
     return {item,first:a.id,side}
   }
   return
 }
 const m=text.match(/^(.+?)(?:的)?(?:归属|经脉归属|归哪条经(?:脉)?|属于哪条经(?:脉)?|所属经脉)$/)
 if(!m)return
 const p=lookup(m[1]),item=p?.kind==='point'&&membership.get(p.id)
 if(item)return {item,first:p.id,side:p.side}
}
// The selected side refers to the point. On LI20 that is the opposite
// side of the route's origin. A midline marker never inherits a side.
export function pointPlan(item,first=item?.from,side,n=6){
 if(!item||pointLessons.get(item.id)!==item||![item.from,item.to].includes(first)||![4,5,6].includes(n))return []
 const {point,channel,index}=item,r=channels[channel]
 if(!r.midline&&side!=null&&!['L','R'].includes(side))return []
 side=r.midline?'M':side||'L'
 const place=i=>({kind:'point',id:r.points[i].id,side:routeSide(r,side,index,i)})
 const route={kind:'route',id:channel,side:routeSide(r,side,index)}
 const opening=first===point?[place(index),route]:[route,place(index)]
 const neighbors=[index-1,index+1,index-2,index+2,index+3,index-3].filter(i=>r.points[i]).slice(0,n-3).sort((a,b)=>a-b)
 return [...opening,...neighbors.map(place),{kind:'belongs',id:item.id,side}]
}
