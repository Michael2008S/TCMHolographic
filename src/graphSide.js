import {nodes} from './graphData.js'
import {channels,routeSide} from './routes.js'

// A network token stores the side of the first point in the requested
// direction (or the channel origin for a path with no point). M stays M
// in the anatomical view. Public network links use only L or R.
export function anchorOf(root,end){
 return [root,end].find(id=>nodes.get(id)?.type==='经穴')||
   [root,end].find(id=>nodes.get(id)?.type==='经脉')||root
}
export function pathAnchor(path){
 const channel=channels[path?.id]
 if(!channel)return
 const id=path.point==null?channel.id:channel.points[path.point]?.id
 if(id)return {id,side:path.side}
}
export function sideAt(anchor,id){
 const a=nodes.get(anchor?.id)?.action,b=nodes.get(id)?.action
 const side=anchor?.side==='R'?'R':'L'
 if(!['point','channel'].includes(b?.[0]))return side
 const route=channels[b[1]]
 if(route.midline)return 'M'
 if(!['point','channel'].includes(a?.[0])||a[1]!==route.id)return side
 return routeSide(route,side,a[2],b[2])
}
export function sideForNetwork(anchor,root,end){
 return sideAt(anchor,anchorOf(root,end))==='R'?'R':'L'
}
