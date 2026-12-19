import {nodes,adj,opposite,pathBetween,permittedEdge} from './graph.js'

// Preserve the original edge direction even when exploring in reverse.
// Expand only two-hop trails that pass the same policy as a path query.
export function neighborhood(root,type='',page=0){
 const links=adj.get(root).filter(permittedEdge)
 const kind=e=>nodes.get(opposite(e,root)).type
 const options=[...new Set(links.map(kind))]
 const degree=e=>adj.get(opposite(e,root)).filter(permittedEdge).length
 const rank=e=>e.relation==='表里'?2:e.relation==='属'?1:0
 const list=links.filter(e=>!type||kind(e)===type).sort((a,b)=>rank(b)-rank(a)||degree(b)-degree(a))
 const seen=new Set([root,...list.map(e=>opposite(e,root))])
 const branches=list.slice(page*5,page*5+5).map(edge=>{
   const id=opposite(edge,root),children=[]
   for(const e of adj.get(id)){
     const target=opposite(e,id)
     if(seen.has(target))continue
     const path=pathBetween(root,target)
     if(path.length===2&&path[0]===edge&&path[1]===e){
       children.push({id:target,edge:e})
       seen.add(target)
     }
     if(children.length===2)break
   }
   return {edge,id,children}
 })
 return {options,branches,total:list.length}
}

export function networkModel({root,type='',page=0,end}){
 if(!nodes.has(root))throw Error('缺少知识网络中心')
 const items=[],links=[]
 function add(id,level,x,y,z){
   items.push({id,level,xyz:[x,y,z]})
 }
 function link(edge,level=1){links.push({edge,level})}
 if(end){
   if(!nodes.has(end)||end===root)throw Error('无效的路径终点')
   const path=pathBetween(root,end)
   const ids=[root]
   for(const edge of path)ids.push(opposite(edge,ids.at(-1)))
   if(!path.length){
     add(root,0,0,0,0)
     return {items,links,options:[],total:0,path,ids}
   }
   const paired=path.length===1&&path[0].relation==='表里'
   ids.forEach((id,i)=>{
     const t=i/(ids.length-1)
     const x=(2*t-1)*(ids.length===2?1.47:2.26)
     const y=paired?.80:ids.length===2?0:Math.sin(i*Math.PI/2+.6)*(ids.length>4?1.15:.94)
     add(id,i===0?0:1,x,y,Math.cos(t*Math.PI)*.65)
   })
   for(const e of path)link(e)
   // The two meridians are context for a paired-organ edge. They do
   // not count toward the requested path and have their own citations.
   if(paired)ids.forEach((id,i)=>{
     const e=adj.get(id).find(e=>e.relation==='属'&&e.to===id&&nodes.get(e.from)?.type==='经脉')
     if(!e)return
     add(e.from,2,i?1.6:-1.6,-1.06,i?.62:-.62)
     link(e,2)
   })
   return {items,links,options:[],total:path.length,path,ids}
 }
 const neighborhoodData=neighborhood(root,type,page)
 const {branches}=neighborhoodData,count=branches.length
 if(count===1){
   const [{id,edge,children}]=branches
   add(root,0,-1.86,0,.2)
   add(id,1,children.length?0:1.63,.3,-.5)
   link(edge)
   children.forEach(({id,edge},i)=>{
     add(id,2,1.9,children.length===1?0:i?-1:1,i?.46:.67)
     link(edge,2)
   })
 }else{
   add(root,0,0,0,.6)
   const orbit=(id,level,a,r,z)=>add(id,level,r*Math.cos(a),r*.82*Math.sin(a),z)
   branches.forEach(({id,edge,children},i)=>{
     const a=(count===2?.2:Math.PI/2)-i*2*Math.PI/count
     orbit(id,1,a,1.66,i%2?.72:-.56)
     link(edge)
     children.forEach(({id,edge},j)=>{
       orbit(id,2,a+(children.length===1?0:j?.29:-.29),2.94,j?.64:-.94)
       link(edge,2)
     })
   })
 }
 return {...neighborhoodData,items,links}
}
export function nodeColor(type){
 if(type==='脏腑')return '#69edd2'
 if(type==='经脉')return '#ffca77'
 if(type==='经穴')return '#a5d0ff'
 if(['古方','中药材'].includes(type))return '#b7dc8b'
 if(['症状','疾病','病理现象'].includes(type))return '#fc9f9c'
 return '#c8b1ff'
}
