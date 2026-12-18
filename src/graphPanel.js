import {nodes,edges,sources,adj,opposite,pathBetween} from './graph.js'
import {channels} from './routes.js'

export function graphView({id,end,page=0}){
 const related=adj.get(id),path=end?pathBetween(id,end):[]
 const list=end?path:related.slice(page*6,page*6+6)
 return {list,total:related.length,pages:Math.ceil(related.length/6),offset:page*6}
}
function note(n){
 return n.type==='经穴'?n.type+' · '+n.id:n.type
}
function color(n){
 if(['脏腑','经脉'].includes(n.type))return '#78e2ca'
 if(['证候','病机','气机'].includes(n.type))return '#ffc78a'
 if(n.type==='症状')return '#ff9991'
 if(['古方','中药材'].includes(n.type))return '#bedc93'
 return '#92ccff'
}
function target(id){
 const n=nodes.get(id)
 return '<button data-graph="'+id+'" style="--inkNode:'+color(n)+'"><small>'+note(n)+'</small><b>'+n.name+'</b></button>'
}
export function graphMap(state){
 const {id,end}=state,{list,pages}=graphView(state)
 const hub=nodes.get(id)
 if(end){
   let current=id
   const chain=list.map(e=>{
     const forward=e.from===current
     current=opposite(e,current)
     return '<div class="graphStep"><span>'+(forward?'↓':'↑')+'　'+e.relation+'</span>'+target(current)+'</div>'
   }).join('')
   return '<div class="graphPath">'+target(id)+(chain||'<p>当前资料未提供可展示的关联路径。</p>'+target(end))+'</div>'
 }
 const center='<button class="hub" data-open="'+id+'" style="--inkNode:'+color(hub)+'"><small>'+note(hub)+'</small><b>'+hub.name+'</b><small>'+(hub.action?'进入课程 ↗':'查阅出处 ↗')+'</small></button>'
 let lines='',html=''
 list.forEach((e,i)=>{
   const left=i%2===0,dir=left?-1:1,offset=Math.floor(i/2)-(Math.ceil((list.length-(left?0:1))/2)-1)/2
   const y=50+offset*34,x=left?17:83,other=opposite(e,id),n=nodes.get(other)
   const outgoing=e.from===id
   const a=[50,50],b=[50+dir*16,50+offset*14],c=[x,y]
   const points=(outgoing?[a,b,c]:[c,b,a]).map(v=>v.join(',')).join(' ')
   lines+='<polyline points="'+points+'" marker-mid="url(#arrowhead)"/>'
   html+='<button class="neighbor" data-graph="'+other+'" style="--inkNode:'+color(n)+';left:'+x+'%;top:'+y+'%"><small>'+note(n)+'</small><b>'+n.name+'</b><span>'+e.relation+'</span></button>'
 })
 return '<div class="graphMap"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><defs><marker id="arrowhead" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 2 L4 3 L1 4 Z" fill="#94dbcc"/></marker></defs>'+lines+'</svg>'+center+html+'</div>'+
 (pages>1?'<div class="gPages"><button data-page="-1" '+(!state.page?'disabled':'')+'>上一组</button><span>'+(state.page+1)+' / '+pages+'</span><button data-page="1" '+(state.page===pages-1?'disabled':'')+'>下一组</button></div>':'')
}
export function graphPanel(state){
 const {id,end,semantic}=state,n=nodes.get(id),{list,total}=graphView(state)
 const title=n.name+(end?' ↔ '+nodes.get(end).name:'')
 const action=n.action?.[0]
 const cta={formula:'查看组方配伍',pathways:'比较病机路径',herb:'播放归经演示',case:'播放病机推演',channel:'查看'+channels[n.action?.[1]]?.name,point:'定位三维穴位',go:'打开专题课程'}
 const menu='<div class="graphSearch"><input id="gQuery" aria-label="搜索图谱节点" placeholder="搜索穴名、经脉、症状或方剂…" autocomplete="off" maxlength="48"><div id="gResults" hidden></div></div>'
 const explanation=end?'按原资料方向逐条阅读。相邻只表示资料关联，不能据此推断病因、疗效或选穴。':'点击外圈节点继续探索。箭头按资料原意显示。'
 const summary=semantic?'本机语义匹配':end?'资料路径 · '+list.length+' 条关系':note(n)+' · '+total+' 条关系'
 return menu+'<div class="gTop"><small>'+summary+'</small><h3>'+title+'</h3></div>'+
 (action&&!end?'<button class="atlasLink related" data-open="'+id+'">'+cta[action]+' →</button>':'')+
 '<p class="note">'+explanation+'</p><div class="facts">'+list.map(e=>'<article><button data-graph="'+e.from+'">'+nodes.get(e.from).name+'</button><span>'+e.relation+' →</span><button data-graph="'+e.to+'">'+nodes.get(e.to).name+'</button><button class="cite" data-edge="'+e.id+'">依据 ↗</button></article>').join('')+'</div>'+
 (end&&!list.length?'<p class="note">没有可展示的路径。当前只检索五步以内的已有关系，并排除症状、证候到方药的推荐式串联。</p>':'')+
 '<div class="routeBar bottom"><button data-graph="heartCase">心肾不交</button><button data-graph="jgt">桔梗汤</button><button data-graph="ST36">足三里</button></div>'
}
export function graphEvidence(list){
 return '<p>逐条列出当前关系的出处与语境。所有条目仍待专业复核。传统归经不能解释药物在人体内的实际分布。</p>'+list.map(e=>{
   const source=sources[e.source]
   return '<article><h3>'+nodes.get(e.from).name+' · '+e.relation+' → '+nodes.get(e.to).name+'</h3><p>'+e.id+'　'+(e.domain==='medicine'?'现代医学资料':'中医教学资料')+'　'+e.context+'</p><a href="'+source.url+'" rel="noreferrer" target="_blank">'+source.locator+' ↗</a></article>'
 }).join('')
}
export const counts=nodes.size+' 个节点　·　'+edges.length+' 条关系'
