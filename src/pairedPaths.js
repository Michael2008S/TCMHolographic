import {channelLessons} from './channelLessons.js'
import {pointLessons} from './pointLessons.js'
import {relationShots} from './relationShots.js'
import {channels,routeSide} from './routes.js'
import {nodes} from './graph.js'

// Extend the six curated lessons by joining their *original* PAIR entries
// to a single STD entry. A point is never related to another point here.
// In particular, this cannot open any same-channel trial readings.
const byChannel=new Map()
for(const pair of channelLessons.values()){
 if(pair.index==null)continue
 const [left,edge,right]=pair.edges
 if(edge.relation!=='表里'||edge.from!==left.to||edge.to!==right.to)continue
 for(const [owner,peer] of [[left,right],[right,left]]){
   if(channels[owner.from]?.partner?.id!==peer.from||!channelLessons.get(owner.id)?.channel)continue
   byChannel.set(owner.from,{owner,edge,peer})
 }
}
export function partnerOf(id){
 const node=nodes.get(id)
 if(['经穴','经脉','脏腑'].includes(node?.type))return byChannel.get(node.action?.[1])
}
export function pairedPath({from,to,edges}){
 if(edges.length<2||edges.length>4)return
 for(const reverse of [false,true]){
   const [start,end]=reverse?[to,from]:[from,to]
   const links=reverse?edges.slice().reverse():edges
   const member=pointLessons.get(links[0].id)
   if(member&&member.point!==start)continue
   const pair=byChannel.get(member?.channel||start)
   if(!pair)continue
   const {owner,edge,peer}=pair
   const toRoute=!!member&&end===peer.from
   if(end!==peer.to&&!toRoute)continue
   const expected=[...(member?member.edges:[]),owner,edge,...(toRoute?[peer]:[])]
   if(links.length!==expected.length||!expected.every((e,i)=>e===links[i]))continue
   return {kind:'bridge',member,owner,edge,peer,toRoute,reverse}
 }
}
export function pairedSteps(path,side,n){
 const {member,owner,edge,peer,toRoute,reverse}=path
 const channel=channels[owner.from],other=channels[peer.from]
 const origin=routeSide(channel,side,member?.index)
 const route={kind:'route',id:owner.from,side:origin}
 const related={kind:'route',id:peer.from,side}
 const mapped=relationShots.has(edge.id)
 const organ=id=>({kind:'organ',id,view:'front'})
 const steps=[{kind:'chain',id:owner.id,side:origin},{kind:mapped?'relation':'chain',id:edge.id}]
 if(toRoute)steps.push({kind:'chain',id:peer.id,side})
 if(member){
   steps.unshift({kind:'belongs',id:member.id,side})
   if(n>=5)steps.unshift({kind:'point',id:member.point,side})
   if(!toRoute&&n===6)steps.splice(2,0,route)
   if(steps.length<n)steps.push(!toRoute&&mapped?organ(other.organ):related)
 }else{
   steps.unshift(route)
   if(n>=5)steps.splice(2,0,mapped?organ(channel.organ):{kind:'point',id:channel.points[0].id,side:origin})
   steps.push(mapped?organ(other.organ):related)
   // A quiz belongs at the end even when the learner starts at the opposite concept.
   if(n===6&&mapped)return [...(reverse?steps.reverse():steps),{kind:'recap',id:edge.id}]
   if(n===6)steps.push({kind:'point',id:other.points[0].id,side})
 }
 return reverse?steps.reverse():steps
}
