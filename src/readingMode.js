import {channels,sourceLinks} from './routes.js'
import {readings,sourceCard} from './readings.js'
import {findEntries} from './atlasIndex.js'

const $=key=>document.getElementById(key)
export function setupReadingMode(pause){
 const issue=$('displayIssue'),reader=$('textAtlas'),list=$('textIndex')
 const summary=$('textArticle'),input=$('textSearch')
 function select(id,index){
  const route=channels[id]
  const title=document.createElement('h3')
  title.textContent=route.name
  const intro=document.createElement('p')
  intro.textContent=route.summary
  summary.replaceChildren(title,intro)
  const points=document.createElement('div')
  for(const [n,point] of route.points.entries()){
   const mark=document.createElement(n===index?'mark':'span')
   mark.textContent=point.name+' '+point.id
   points.append(mark)
  }
  summary.append(points)
  for(const line of readings.filter(r=>r.id===id)){
   const quote=document.createElement('blockquote')
   quote.textContent=line.line
   const plain=document.createElement('p')
   plain.textContent=line.plain
   summary.append(quote,plain)
   summary.insertAdjacentHTML('beforeend',sourceCard(line))
  }
  summary.insertAdjacentHTML('beforeend','<details><summary>图谱参考资料</summary>'+sourceLinks+'</details>')
  summary.scrollTop=0
  for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.id===id&&b.dataset.index===String(index)))
 }
 function render(){
  const query=input.value.trim()
  const channelResults=Object.values(channels).map(r=>({key:r.id,title:r.name}))
  const matches=query?findEntries(query).matches.filter(e=>e.kind==='point'||e.kind==='route'&&Object.hasOwn(channels,e.key)):channelResults
  list.replaceChildren()
  for(const entry of matches.slice(0,20)){
   const id=entry.route||entry.key
   if(!Object.hasOwn(channels,id))continue
   const button=document.createElement('button')
   button.textContent=entry.title
   button.dataset.id=id
   button.dataset.index=String(entry.index)
   button.onclick=()=>select(id,entry.index)
   list.append(button)
  }
  if(list.firstElementChild)list.firstElementChild.click()
  else summary.textContent='请搜索图谱中的经脉、穴名或编号，例如“肺经”或“LU7”。'
  list.scrollLeft=0;list.scrollTop=0
 }
 function open(){
  pause()
  input.value=''
  render()
  reader.showModal()
 }
 input.oninput=render
 reader.onkeydown=e=>{
  if(e.key!=='Escape'||e.isComposing)return
  e.preventDefault();e.stopPropagation();reader.close()
 }
 reader.onclose=()=>{input.value='';list.replaceChildren();summary.replaceChildren()}
 $('readOffline').onclick=open
 $('closeText').onclick=()=>reader.close()
 $('reloadAtlas').onclick=()=>location.reload()
 // Leave reading available after a lost context. Three.js recreates GPU resources
 // on restore. The main animation loop then paints the existing camera and layers.
 function report(temporary){
  pause()
  $('issueTitle').textContent=temporary?'三维画面暂时中断':'暂时无法打开三维人体'
  $('issueBody').textContent=temporary?'已暂停当前演示，等待浏览器恢复。你也可以先阅读文字图谱。':'请检查网络和离线资源，或使用开启了硬件加速、支持 WebGL 2 的浏览器。'
  if(!issue.open)issue.showModal()
 }
 issue.oncancel=e=>e.preventDefault()
 $('atlas').addEventListener('webglcontextlost',e=>{e.preventDefault();report(true)})
 $('atlas').addEventListener('webglcontextrestored',()=>issue.close())
 return {open,fail:()=>report(false),get blocked(){return issue.open||reader.open}}
}
