import {channels} from '../src/routes.js'
import {sources,nodes} from '../src/graph.js'
import {describeShare} from '../src/shareLink.js'
import {trialPath} from '../src/trialPath.js'
import {routeName} from '../src/networkPaths.js'
import {neighborSides} from '../src/relationPath.js'

// One ordinal per unordered pair, independent of the reading direction.
// Five participants, one preferred pair each, yield at most two repeats.
export const courseCandidates=[]
for(const channel of Object.values(channels)){
 for(const [i,a] of channel.points.entries())for(const gap of [2,3]){
   const b=channel.points[i+gap]
   if(!b)continue
   const path=trialPath(a.id,b.id)
   if(!path||!trialPath(b.id,a.id))continue
   const code=(root,end,side)=>describeShare({kind:'network',root,end,side,mode:'2d'}).hash
   const {from,to,edges,middle}=path
   const name=[a.name,a.id,'与',b.name,b.id].join(' ')
   const [first,last]=neighborSides(path,'L')
   const comparisons=[{label:'倒读 · '+routeName({from:to,to:from,side:last==='M'?'L':last}),hash:code(to,from,last==='M'?'L':last)}]
   if(first!=='M')comparisons.push({label:'换侧 · '+routeName({from,to,side:'R'}),hash:code(from,to,'R')})
   const refs=edges.map(e=>({label:e.id+' · '+nodes.get(e.from).name+' → '+nodes.get(e.to).name+' · '+sources[e.source].locator,url:sources[e.source].url}))
   const reviews=edges.map(e=>['归属资料 '+e.id,'graph/'+e.id])
   for(const id of [from,...middle,to])reviews.push(['目录位置 '+id,'shot/point/'+id])
   courseCandidates.push({name,hash:code(from,to,'L'),comparisons,reviews,sources:refs,
     middle:middle.map(id=>nodes.get(id).name+' '+id).join('、')})
 }
}
