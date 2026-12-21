import {sidedTarget} from './navigation.js'
import {pointLessons} from './pointLessons.js'
import {channels,routeSide} from './routes.js'
import {nodes,pathBetween,sources} from './graph.js'
import {organs} from './relations.js'

// A course is whitelisted only when the graph still has exactly these
// directed, cited PAIR edges. Reverse traversal never reverses an arrow.
export const channelLessons=new Map()
const routes=new Map(),names=new Map()
const label=id=>nodes.get(id).name
const route=id=>({kind:'route',id})
const shot=id=>({kind:'chain',id})
const limit='这是传统理论中的配属。路线与人体位置仅供对照，不表示解剖连接。'
const pairOnly='此处仅演示概念配对及两条经脉。图谱没有心包、三焦的独立解剖模型。'
for(const [index,[a,,b,x,y]] of organs.entries()){
 const via=pathBetween(x,y)
 const spec=[[x,'属',a],[a,'表里',b],[y,'属',b]]
 if(via.length!==3||via.some((e,i)=>e.domain!=='tcm'||e.source!=='PAIR'||!sources[e.source]?.url||
   [e.from,e.relation,e.to].some((v,k)=>v!==spec[i][k])))continue
 const [left,pair,right]=via
 const boundary=channels[x].organ&&channels[y].organ?limit:pairOnly
 for(const [edge,other] of [[left,right],[right,left]]){
   const {id,from,to}=edge,name=label(from)
   const context='图谱将'+name+'与'+to+'用“属”相连。先看经名，再读它所对应的传统脏腑。'
   channelLessons.set(id,{id,from,to,edges:[edge],title:name+' · 属 → '+to,context,limit:boundary,
     cues:[[0,context],[.52,boundary]],channel:from})
   routes.set(from,{edge,other,pair})
   for(const key of [name,name.slice(3),from.toLowerCase()])names.set(key,from)
 }
 const context=label(x)+'属'+a+'，'+label(y)+'属'+b+'。中间一条表里关系连接'+a+'与'+b+'。'
 const path=label(x)+' → '+a+' → '+b+' ← '+label(y)+' · 待复核'
 channelLessons.set(pair.id,{id:pair.id,from:x,to:y,edges:via,index,title:a+'与'+b+' · 三步对读',path,context,limit:boundary,
   cues:[[0,context],[.54,boundary]]})
}
export const channelFor=s=>s?.kind==='chain'?channelLessons.get(s.id):s?.kind==='belongs'?pointLessons.get(s.id):undefined
export function channelPath(from,to){
 for(const entry of channelLessons.values()){
   if(entry.from===from&&entry.to===to||entry.from===to&&entry.to===from)return entry
 }
}
export function channelPlan(item,first=item?.from,side){
 if(!item||channelLessons.get(item.id)!==item||side!=null&&!['L','R'].includes(side))return []
 if(item.channel){
   const c=channels[item.channel]
   const path=side?{...route(c.id),side}:route(c.id)
   const link=side?{...shot(item.id),side}:shot(item.id)
   const markers=[0,c.points.length-1].map(i=>({kind:'point',id:c.points[i].id,...(side?{side:routeSide(c,side,null,i)}:{})}))
   return [path,link,...markers,c.organ?{kind:'organ',id:c.organ,view:'front'}:path,link]
 }
 const a=first===item.to?item.to:item.from
 const {edge,other}=routes.get(a)
 return [route(a),shot(edge.id),shot(item.id),shot(other.id),route(other.from),shot(item.id)]
   .map(s=>side&&s.id!==item.id?{...s,side}:s)
}
export function channelLesson(request){
 const {text,subject,linked,specific}=request
 if(specific&&specific!=='表里')return
 const single=subject.match(/^(.+?经)(?:的)?(?:归属|所属脏腑|与所属脏腑的关系|属哪个脏腑)$/)
 if(single){
   const item=channelLessons.get(routes.get(names.get(single[1]))?.edge.id)
   if(item)return {item,first:item.channel}
   return
 }
 const via=subject.match(/^(?:从)?(.+?经)(?:到|与|和|跟|→)(.+?经)(?:的)?(?:关系链|关联路径|三步对读|表里配对|表里)$/)
 if(!linked&&!via)return
 const words=via?via.slice(1):text.split(/与|和|及|跟|→/)
 if(words.length!==2)return
 const marked=words.map(sidedTarget)
 const [left,right]=words.map((v,i)=>names.get(v)||marked[i]?.id||v)
 const item=channelPath(left,right)
 if(!item)return
 if(item.channel)return specific?undefined:{item,first:item.channel,side:marked.find(m=>m?.id===item.channel)?.side}
 if(marked.some(Boolean))return
 if(specific==='表里'||via)return {item,first:left}
}
// A general question about two paired channels can mean a route
// comparison or a theoretical connection. Offer both before planning.
export function channelChoices(text){
 const [a,b,...rest]=text.split(/与|和|跟|及/).map(v=>names.get(v))
 const item=!rest.length&&channelPath(a,b)
 if(!item||item.channel)return
 return [['两经循行对照',label(a)+'和'+label(b)+'的区别'],['沿三条关系对读',label(a)+'和'+label(b)+'的表里关系']]
}
