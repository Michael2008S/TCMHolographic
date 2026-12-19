import {nodes} from './graph.js'

// The scrollable 2D view is also usable if there is no second WebGL context.
export function flatNetwork(surface,model,root,onNode,onEdge,initial){
 const scroll=surface.parentElement.parentElement
 const {branches}=model,links=[]
 const {ids,path}=model
 // Keep both meridian citations on screen in the fallback too. Their
 // order follows the displayed organs, even on a reverse lookup.
 const related=id=>model.links.find(({edge,level})=>level===2&&edge.to===id)?.edge
 const before=path?.length===1&&related(ids[0]),after=path?.length===1&&related(ids[1])
 const paired=!!(before&&after)
 surface.classList.toggle('netPaired',paired)
 let html='',paths=''
 const height=paired?244:path?ids.length*112+24:Math.max(280,branches.reduce((h,b)=>h+Math.max(1,b.children.length)*84,20))
 const width=paired?368:path?320:656
 function node(id,x,y,cls){
   const n=nodes.get(id)
   html+='<button class="netNode '+cls+'" data-center="'+id+'" style="left:'+x+'px;top:'+y+'px"><small>'+n.type+'</small><b>'+n.name+'</b></button>'
 }
 function connector(edge,parent,x,y,vertical=false){
   const forward=edge.from===parent
   const arrow=vertical?(forward?' ↓':' ↑'):(forward?' →':' ←')
   html+='<button class="netEdge" data-net-edge="'+links.length+'" style="left:'+x+'px;top:'+y+'px">'+edge.relation+arrow+'</button>'
   links.push(edge)
 }
 function connect(edge,parent,x,y,to){
   const a=x+64,b=x+186,m=x+125
   paths+='<path d="M'+a+' '+y+' C'+m+' '+y+' '+m+' '+to+' '+b+' '+to+'"/>'
   connector(edge,parent,m,to)
 }
 if(paired){
   // Compact two-column layout keeps all four concepts above the fold.
   paths='<path d="M72 57 H296 M72 57 V187 M296 57 V187"/>'
   node(before.from,72,187,'second')
   node(ids[0],72,57,'core')
   node(ids[1],296,57,'direct')
   node(after.from,296,187,'second')
   connector(before,ids[0],72,122,true)
   connector(path[0],ids[0],184,57)
   connector(after,ids[1],296,122,true)
 }else if(path){
   ids.forEach((id,i)=>{
     node(id,160,50+112*i,id===root?'core':'direct')
     if(path[i])connector(path[i],id,160,106+112*i,true)
   })
 }else{
   node(root,78,height/2,'core')
   let top=10
   for(const b of branches){
     const size=Math.max(1,b.children.length)*84,cy=top+size/2
     node(b.id,328,cy,'direct')
     connect(b.edge,root,78,height/2,cy)
     b.children.forEach((c,i)=>{
       const y=top+42+i*84
       node(c.id,578,y,'second');connect(c.edge,b.id,328,cy,y)
     })
     top+=size
   }
 }
 surface.innerHTML='<svg width="'+width+'" height="'+height+'" aria-hidden="true">'+paths+'</svg>'+html
 surface.style.width=width+'px';surface.style.height=height+'px'
 surface.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.netEdge!==undefined)onEdge(links[+b.dataset.netEdge].id)
   else onNode(b.dataset.center)
 }
 let scale=initial?.scale||Math.max(.76,Math.min(1,scroll.clientWidth/width))
 function zoom(factor){
   scale=Math.min(1.6,Math.max(.55,scale*factor))
   surface.style.transform='scale('+scale+')'
   surface.parentElement.style.width=width*scale+'px'
   surface.parentElement.style.height=height*scale+'px'
 }
 function reset(){
   scale=Math.max(.76,Math.min(1,scroll.clientWidth/width))
   zoom(1);scroll.scrollTo(0,path?0:Math.max(0,(height*scale-scroll.clientHeight)/2))
 }
 if(initial?.scale){zoom(1);scroll.scrollTo(initial.x,initial.y)}
 else reset()
 function highlight(focus){
   const selected=links.find(e=>e.id===focus.edge)
   for(const b of surface.querySelectorAll('.netNode')){
     const id=b.dataset.center
     b.setAttribute('aria-pressed',String(id===focus.node||id===selected?.from||id===selected?.to))
   }
   for(const b of surface.querySelectorAll('.netEdge')){
     const edge=links[+b.dataset.netEdge]
     b.setAttribute('aria-pressed',String(selected===edge))
     b.setAttribute('aria-label',nodes.get(edge.from).name+' '+edge.relation+' '+nodes.get(edge.to).name+'，查阅依据')
   }
 }
 return {zoom,reset,highlight,pose:()=>({scale,x:scroll.scrollLeft,y:scroll.scrollTop})}
}
