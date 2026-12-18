import {regions} from './explore.js'
import {readings} from './readings.js'
import {channels,codes} from './routes.js'
import {nodes} from './graph.js'
import {interests,pins,pinKey} from './trail.js'
import {pointIndex,tours} from './atlasProgress.js'

// Every destination comes from a built-in catalog. The daily card does not
// inspect questions, auto-tracked positions, searches or quiz results.
const topics=new Map()
const add=(key,title,hint='')=>{topics.set(key,{key,title,hint});return key}
const shared=[]
const byInterest=new Map()
for(const [id,name,detail] of regions){
 shared.push(add('area:'+id,'看'+name+'的层次','转动模型，对照'+detail+'。试着逐一开关选中的图层。'))
}
for(const [key,label] of tours)shared.push(add(key,label))
for(const [key,{name}] of pointIndex)add('point:'+key,name+' · '+key,'在列表里选一个相邻编号，观察两个标记在模型上的先后位置。标记不能用于针刺定位。')
for(const id of codes){
 const {name,points}=channels[id]
 const route=add('route:'+id,'沿'+name+'走一遍','从'+points[0].name+'到'+points.at(-1).name+'，按编号看看这条体表路线。光点表示传统图解的阅读顺序。')
 const items=[route,'point:'+points[0].id,'point:'+points.at(-1).id]
 const note=readings.find(r=>r.id===id&&r.kind==='surface')
 if(note)items.push(add('reading:'+note.key,'读一句'+name+'原文'))
 byInterest.set(id,items)
 shared.push(route)
}
for(const id of interests.filter(key=>!byInterest.has(key))){
 const group=nodes.get(id).action[0]==='formula'?'方剂配伍':'病机示例'
 byInterest.set(id,[add('graph:'+id,'查一条'+group+'关系'),add('concept:'+id,'看一段'+group+'图解')])
}
export const destination=key=>topics.get(key)
export function dailyTopic(date,selected=[]){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate()
 // Use the device's calendar date, independent of UTC offset or DST.
 const day=Date.UTC(y,m,d)/86400000
 const custom=[...new Set(selected)].filter(id=>byInterest.has(id))
 const pick=(list,n)=>list[(n%list.length+list.length)%list.length]
 const key=custom.length?pick(byInterest.get(pick(custom,day)),Math.floor(day/custom.length)):pick(shared,day)
 return {...destination(key),stamp:(m+1)+' 月 '+d+' 日',personal:!!custom.length}
}

const $=id=>document.getElementById(id)
export function setupDaily({show,open}){
 document.querySelector('.curious').insertAdjacentHTML('beforeend',`<div id="dayDiscovery">
   <button id="todayTopic"><small></small><strong></strong></button>
   <button id="myAtlas" aria-haspopup="dialog">探索地图<span aria-hidden="true">↗</span></button>
 </div>`)
 const button=$('todayTopic')
 let timer,today
 function refresh(){
   const now=new Date()
   today=dailyTopic(now,pins())
   button.querySelector('small').textContent='今日科普 · '+today.stamp
   button.querySelector('strong').textContent=today.title
   button.title=today.personal?'根据你自选的兴趣轮换，每天一题':'本机图谱每天一题'
   clearTimeout(timer)
   const tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
   timer=setTimeout(refresh,Math.max(500,tomorrow-now+250))
 }
 button.onclick=()=>{
   open(today.key)
   if(!today.hint)return
   const heading=document.createElement('strong'),note=document.createElement('p')
   heading.textContent='今日科普 · '+today.title
   note.textContent=today.hint
   $('insight').replaceChildren(heading,note)
   $('insight').hidden=false
 }
 $('myAtlas').onclick=show
 window.addEventListener('storage',e=>{if(e.key===null||e.key===pinKey)refresh()})
 window.addEventListener('guanluo:interests',refresh)
 window.addEventListener('pageshow',refresh)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 refresh()
}
