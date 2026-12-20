import {channelNames,channelName} from './atlasNames.js'
import {nodes} from './graph.js'
import {channels} from './routes.js'
import {readingPath} from './relationPath.js'

// The English controls accept only listed point codes, channel names and
// traditional concepts. Unknown sentences stay in the ordinary question flow.
const terms=new Map()
for(const id of Object.keys(channels)){
 terms.set(channelName(id,'en').toLowerCase(),{id,text:channels[id].name})
}
for(const node of nodes.values())if(node.type==='脏腑'){
 const en=channelNames[node.action?.[1]]
 if(en)terms.set(en.toLowerCase(),{id:node.id,text:node.name})
}
function point(token){
 const m=token.match(/^(?:(left|right) )?([a-z]{2}\d{1,2}\+?)$/)
 if(!m)return
 const id=m[2].toUpperCase(),node=nodes.get(id)
 if(node?.type!=='经穴'||m[1]&&channels[node.action[1]].midline)return
 return {id,text:(m[1]?m[1]==='left'?'左侧':'右侧':'')+id}
}
export function englishRelation(subject){
 const single=subject.match(/^(?:which channel (.+?) belongs to|channel (?:of|for) (.+?)|(.+?) channel membership)$/)
 if(single){
   const p=point(single[1]||single[2]||single[3])
   if(p)return p.text+'的归属'
   return
 }
 const match=subject.match(/^(?:(generating|restraining|interior-exterior) )?(?:link|relationship|pairing) between (?:the )?(.+?) and (?:the )?(.+)$/)
 if(!match)return
 const [a,b]=match.slice(2).map(t=>terms.get(t)||point(t))
 if(!a||!b)return
 const path=readingPath(a.id,b.id)
 if(!path)return
 const requested=({generating:'相生',restraining:'相克','interior-exterior':'表里'})[match[1]]
 const first=path.edges[0]
 if(requested&&!(path.kind==='paired'&&requested==='表里')&&(first.relation!==requested||path.edges.length!==1))return
 if(subject.includes('pairing between')&&!path.edges.some(e=>e.relation==='表里'))return
 const detail=path.kind==='paired'?'表里':requested||''
 if(path.kind==='channel')return channels[path.course.channel].name+'的归属'
 if(path.kind==='paired'){
   const name=t=>channels[nodes.get(t.id).action[1]].name
   return name(a)+'和'+name(b)+'的表里关系'
 }
 return a.text+'和'+b.text+'的'+detail+'关系'
}
