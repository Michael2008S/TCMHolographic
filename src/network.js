import {nodes,adj,opposite,pathBetween} from './graph.js'
import {graphEvidence} from './graphPanel.js'

// Show every direct neighbour via paging. Second-hop samples must also
// pass the graph's path policy for the original pair.
export function neighborhood(root,type='',page=0){
 const links=adj.get(root)
 const kind=e=>nodes.get(opposite(e,root)).type
 const options=[...new Set(links.map(kind))]
 const degree=e=>adj.get(opposite(e,root)).length
 const list=links.filter(e=>!type||kind(e)===type).sort((a,b)=>degree(b)-degree(a))
 const branches=list.slice(page*5,page*5+5).map(edge=>{
  const id=opposite(edge,root),children=[]
  for(const e of adj.get(id)){
   const target=opposite(e,id)
   if(target===root||children.some(c=>c.id===target))continue
   const path=pathBetween(root,target)
   if(path.length===2&&path[0]===edge&&path[1]===e)children.push({id:target,edge:e})
   if(children.length===2)break
  }
  return {edge,id,children}
 })
 return {options,branches,total:list.length}
}
export function network(start,open){
 const modal=document.getElementById('network')
 const $=id=>modal.querySelector('#'+id)
 let root=start,type='',page=0,scale=1,back=[]
 function render(){
  const {branches,options,total}=neighborhood(root,type,page)
  const surface=$('netSurface'),links=[]
  const height=Math.max(280,branches.reduce((h,b)=>h+Math.max(1,b.children.length)*84,20))
  let html='',paths=''
  function node(id,x,y,cls){
   const n=nodes.get(id)
   html+='<button class="netNode '+cls+'" data-center="'+id+'" style="left:'+x+'px;top:'+y+'px"><small>'+n.type+'</small><b>'+n.name+'</b></button>'
  }
  function connect(edge,parent,x,y,to){
   const a=x+64,b=x+186,m=x+125
   const forward=edge.from===parent
   const path='M'+a+' '+y+' C'+m+' '+y+' '+m+' '+to+' '+b+' '+to
   paths+='<path d="'+path+'"/>'
   html+='<button class="netEdge" data-net-edge="'+links.length+'" style="left:'+m+'px;top:'+to+'px">'+(forward?'':'← ')+edge.relation+(forward?' →':'')+'</button>'
   links.push(edge)
  }
  node(root,78,height/2,'core')
  let top=10
  for(const b of branches){
   const size=Math.max(1,b.children.length)*84,cy=top+size/2
   node(b.id,328,cy,'direct')
   connect(b.edge,root,78,height/2,cy)
   b.children.forEach((c,i)=>{
    const y=top+42+i*84
    node(c.id,578,y,'second')
    connect(c.edge,b.id,328,cy,y)
   })
   top+=size
  }
  $('netFilter').innerHTML='<option value="">全部类型</option>'+options.map(t=>'<option>'+t+'</option>').join('')
  $('netFilter').value=type
  $('netName').textContent=nodes.get(root).name+' · '+total+' 条直接关系'
  $('netPrev').disabled=!page;$('netNext').disabled=(page+1)*5>=total
  $('netBack').disabled=!back.length
  $('netPage').textContent=(page+1)+' / '+Math.max(1,Math.ceil(total/5))
  $('netDetail').textContent='点节点展开，点连线文字查看出处。第二层每支最多展示两条关联，箭头表示资料方向。'
  surface.innerHTML='<svg width="656" height="'+height+'" aria-hidden="true">'+paths+'</svg>'+html
  surface.style.height=height+'px'
  surface.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.netEdge!==undefined){
    $('netDetail').innerHTML=graphEvidence([links[Number(b.dataset.netEdge)]])
    $('netDetail').scrollTop=0
    return
   }
   if(b.dataset.center===root){modal.close();open(root);return}
   back.push({root,type,page})
   root=b.dataset.center;type='';page=0;render()
  }
  zoom(0)
  $('netScroll').scrollTo(0,Math.max(0,(height*scale-$('netScroll').clientHeight)/2))
 }
 function zoom(by){
  scale=Math.min(1.6,Math.max(.55,scale+by))
  const surface=$('netSurface')
  surface.style.transform='scale('+scale+')'
  surface.parentElement.style.width=656*scale+'px'
  surface.parentElement.style.height=surface.offsetHeight*scale+'px'
 }
 $('netFilter').onchange=e=>{type=e.target.value;page=0;render()}
 $('netBack').onclick=()=>{({root,type,page}=back.pop());render()}
 $('netPrev').onclick=()=>{page--;render()}
 $('netNext').onclick=()=>{page++;render()}
 $('netPlus').onclick=()=>zoom(.15)
 $('netMinus').onclick=()=>zoom(-.15)
 $('netClose').onclick=()=>modal.close()
 modal.showModal()
 scale=Math.max(.76,Math.min(1,$('netScroll').clientWidth/656))
 render()
}
