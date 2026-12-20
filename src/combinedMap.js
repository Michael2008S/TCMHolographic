import {nodes,pathBetween,opposite,sources,remedy,condition} from './graph.js'
import {cleanPaths} from './networkPaths.js'
import {nodeColor} from './networkModel.js'

export const mapLimit='箭头沿用原资料的方向。连在一起只代表共有概念，不能推断病因、疗效或用药。'
export const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export const titleOf=id=>nodes.get(id).name
export function routeName(p){return titleOf(p.from)+' ↔ '+titleOf(p.to)}

// Split disconnected islands. Keep formula/herb bookmarks separate whenever
// conditions also occur, even if two paths share an organ.
function components(paths,title){
 const links=new Map(),adj=new Map()
 for(const {edges,index} of paths)for(const edge of edges){
   if(!links.has(edge.id)){
     const ref=sources[edge.source]
     if(!ref?.locator||!ref.url?.startsWith('https://'))throw Error('缺少关系出处')
     const link={edge,ref,paths:[]}
     links.set(edge.id,link)
     for(const id of [edge.from,edge.to]){
       if(!adj.has(id))adj.set(id,[])
       adj.get(id).push(link)
     }
   }
   links.get(edge.id).paths.push(index)
 }
 const left=new Set(adj.keys()),groups=[]
 while(left.size){
   const root=[...left].sort((a,b)=>adj.get(b).length-adj.get(a).length)[0]
   const queue=[root],depth=new Map([[root,0]]),cols=[],used=new Set()
   left.delete(root)
   for(const id of queue){
     const d=depth.get(id)
     cols[d]??=[]
     cols[d].push(id)
     for(const link of adj.get(id)){
       used.add(link)
       const next=opposite(link.edge,id)
       if(left.delete(next)){depth.set(next,d+1);queue.push(next)}
     }
   }
   groups.push({title,cols,links:[...used]})
 }
 return groups
}
export function combinePaths(value){
 const paths=cleanPaths(value).map((p,index)=>{
   const edges=pathBetween(p.from,p.to),ids=[p.from]
   for(const edge of edges)ids.push(opposite(edge,ids.at(-1)))
   return {...p,index,edges,ids}
 })
 const has=(p,check)=>p.ids.some(id=>check(nodes.get(id).type))
 const split=paths.some(p=>has(p,remedy))&&paths.some(p=>has(p,condition))
 const groups=split?[...components(paths.filter(p=>!has(p,remedy)),'概念与教材'),...components(paths.filter(p=>has(p,remedy)),'方药资料 · 单独阅读')]:components(paths,'知识关系')
 const links=groups.flatMap(g=>g.links)
 links.forEach((link,i)=>link.number=i+1)
 const count=new Set(paths.flatMap(p=>p.ids)).size
 return {paths,groups,links,count,split}
}

function label(id){
 const n=nodes.get(id)
 return n.type+(n.type==='经穴'?' · '+id:'')
}
export function mapDrawing(model){
 const positions=[],lines=[],captions=[],frames=[]
 let width=640,top=4
 for(const [i,g] of model.groups.entries()){
   const height=80+Math.max(...g.cols.map(c=>c.length))*112
   const points=new Map()
   g.cols.forEach((col,k)=>col.forEach((id,j)=>{
     const p={x:112+k*320,y:top+52+(j+.5)*(height-72)/col.length,id}
     points.set(id,p)
     positions.push(p)
   }))
   width=Math.max(width,320*g.cols.length+25)
   frames.push({y:top,height:height-8,text:(i+1)+'　'+g.title+'　·　'+g.links.length+' 条关系'})
   // Distinct ports keep incoming arrows separate at a shared concept.
   function port(edge,id){
     const center=points.get(id),other=e=>points.get(opposite(e,id))
     const adjacent=g.links.map(l=>l.edge).filter(e=>(e.from===id||e.to===id)&&
       (other(e).x<center.x)===(other(edge).x<center.x)).sort((a,b)=>other(a).y-other(b).y)
     const y=center.y+(adjacent.indexOf(edge)-(adjacent.length-1)/2)*Math.min(19,48/Math.max(1,adjacent.length-1))
     return {x:center.x,y}
   }
   const slots=[]
   for(const {edge,number} of g.links){
     const a=port(edge,edge.from),b=port(edge,edge.to)
     const dx=b.x>=a.x?1:-1,same=a.x===b.x
     const x=a.x+86*dx,u=same?b.x+86:b.x-86*dx
     const k=same?x+108:(x+u)/2
     const path='M'+x+' '+a.y+' C'+k+' '+a.y+' '+k+' '+b.y+' '+u+' '+b.y
     const mid=same?x+81:k
     let y=(a.y+b.y)/2
     const collision=v=>slots.some(p=>Math.abs(mid-p.x)<102&&Math.abs(v-p.y)<30)
     const shifted=[0,31,-31,62,-62,93,-93].map(d=>d+y).find(v=>v>=top+47&&v<top+height-24&&!collision(v))
     const mark=shifted??y
     slots.push({x:mid,y:mark})
     const color=edge.domain==='medicine'?'#92c8ff':'#f5ca85'
     lines.push('<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="2" marker-end="url(#routeTip)"/>')
     if(mark!==y)lines.push('<path d="M'+mid+' '+y+'V'+mark+'" stroke="'+color+'" stroke-dasharray="3 3"/>')
     captions.push('<g><rect x="'+(mid-57)+'" y="'+(mark-14)+'" width="114" height="28" rx="11" fill="#233b42"/><text x="'+mid+'" y="'+(mark+5)+'" fill="'+color+'" font-size="14">'+number+' · '+esc(edge.relation)+'</text></g>')
   }
   top+=height
 }
 const frame=frames.map(f=>'<rect x="2" y="'+f.y+'" width="'+(width-4)+'" height="'+f.height+'" rx="15" fill="#0b212b"/><text x="25" y="'+(f.y+31)+'" fill="#adc8ce" font-size="15">'+esc(f.text)+'</text>').join('')
 const spots=positions.map(({id,x,y})=>{
   const n=nodes.get(id),tint=nodeColor(n.type)
   return '<g transform="translate('+x+' '+y+')"><rect x="-85" y="-35" width="170" height="70" rx="16" fill="#12333b" stroke="'+tint+'"/><text y="-3" fill="'+tint+'" font-size="18" font-weight="600">'+esc(n.name)+'</text><text y="20" font-size="13" fill="#c1d1d5">'+esc(label(id))+'</text></g>'
 }).join('')
 const content='<defs><marker id="routeTip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f5e6c5"/></marker></defs>'+frame+'<g text-anchor="middle">'+lines.join('')+captions.join('')+spots+'</g>'
 return {width,height:top,content}
}
