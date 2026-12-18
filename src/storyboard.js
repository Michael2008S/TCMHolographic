import {channels} from './routes.js'
import {nodes} from './graph.js'
import {displayText,blockedDemo,routeIntent} from './navigation.js'

const routes=Object.values(channels)
const organs={肺:'lungs',心:'heart',肝:'liver',脾:'spleen',胃:'digestive',胆:'gall',小肠:'small',大肠:'colon',肾:'kidneys',膀胱:'bladder'}
const names={lungs:'肺轮廓与气道',heart:'心脏',liver:'肝脏',spleen:'脾脏',digestive:'食管与胃',gall:'胆囊',small:'小肠',colon:'大肠',kidneys:'双肾',bladder:'膀胱',chest:'心肺与膈肌'}
const byName=new Map()
for(const [name,id] of Object.entries(organs))byName.set(name,{kind:'organ',id})
for(const r of routes){
 const step={kind:'route',id:r.id}
 byName.set(r.name,step)
 if(!r.midline)byName.set(r.name.slice(3),step)
 for(const p of r.points)byName.set(p.name,{kind:'point',id:p.id})
}
for(const key of ['心肺','胸腔','呼吸','心跳'])byName.set(key,{kind:'organ',id:'chest'})
const tokens=new RegExp(['心包(?!经)','三焦(?!经)','剖面','剖开','切面',...[...byName.keys()].sort((a,b)=>b.length-a.length)].join('|'),'g')
export function conceptId(step){
 if(step.kind==='point'||step.kind==='route')return step.id
 return Object.keys(organs).find(key=>organs[key]===step.id)
}
export function title(step){
 const {kind,id}=step
 if(kind==='point')return '定位'+nodes.get(id).name
 if(kind==='route')return channels[id].name+(channels[id].organ?'联动':'循行')
 return (kind==='slice'?'剖面 · ':'观察 · ')+names[id]
}
export function storyboard(raw,context){
 const q=displayText(raw)
 if(!q||blockedDemo(raw))return []
 const explicit=/演示|展示|播放|看一看|看看|先看|查看|漫游|剖|切面|三维|动画|带我看|联动|怎么走/.test(q)
 const steps=[]
 let organ,cutNext=false
 function add(step){
   if(!step||steps.length>=6)return
   if(step.kind==='organ')organ=step.id
   if(step.kind==='route')organ=channels[step.id].organ
   if(steps.at(-1)?.kind!==step.kind||steps.at(-1)?.id!==step.id)steps.push({...step})
   if(cutNext&&organ){cutNext=false;add({kind:'slice',id:organ})}
 }
 function concept(id){
   const node=nodes.get(id)
   if(node)add(byName.get(node.name))
 }
 const request=routeIntent(raw)
 if(request?.play)add({kind:'route',id:request.route.id})
 else if(explicit){
   for(const word of q.match(tokens)||[]){
     if(/^(剖面|剖开|切面)$/.test(word)){
       if(organ)add({kind:'slice',id:organ})
       else cutNext=true
     }else add(byName.get(word))
   }
 }
 if(!steps.length&&context&&!context.notice){
   concept(context.id);concept(context.end)
 }
 if(!steps.length)return []
 if(steps.length===1){
   const s=steps[0]
   if(s.kind==='route'&&channels[s.id].organ)steps.unshift({kind:'organ',id:channels[s.id].organ})
   else if(s.kind==='organ')add({kind:'slice',id:s.id})
   else if(s.kind==='point')add({kind:'route',id:nodes.get(s.id).action[1]})
 }
 return steps
}

export function projector({enter,draw,leave,toggle}){
 const $=id=>document.getElementById(id)
 const bar=$('projection')
 let steps=[],i=0,elapsed=0,paused=false
 function stop(){
   if(!steps.length)return
   steps=[];bar.hidden=true
   document.body.classList.remove('projecting')
   leave()
 }
 function pause(value){
   paused=value
   $('projectPause').textContent=value?'继续':'暂停'
   toggle(value)
 }
 function jump(index){
   if(index>=steps.length)return stop()
   i=index;elapsed=0
   const s=steps[i]
   $('projectTitle').textContent=(i+1)+' / '+steps.length+'　'+title(s)
   $('projectNote').textContent=s.kind==='route'?'传统关联示意 · 不代表解剖通道':s.kind==='slice'?'金色为切缘 · 仅显示已建模的表面':'空间配准与节律均为示意'
   $('projectPrev').disabled=!i
   $('projectNext').textContent=i===steps.length-1?'完成':'下一步'
   enter(s)
   draw(s,0)
   pause(paused)
 }
 $('projectPrev').onclick=()=>jump(Math.max(i-1,0))
 $('projectNext').onclick=()=>jump(i+1)
 $('projectPause').onclick=()=>pause(!paused)
 $('projectStop').onclick=stop
 return {
   get active(){return steps.length>0},
   get paused(){return this.active&&paused},
   start(list){
     if(!list.length)return
     steps=list;bar.hidden=false
     document.body.classList.add('projecting')
     paused=matchMedia('(prefers-reduced-motion: reduce)').matches
     jump(0)
   },
   stop,
   tick(dt){
     if(!steps.length||paused||document.hidden)return
     const s=steps[i]
     elapsed+=dt
     const t=elapsed/(s.seconds??(s.kind==='route'?10:5))
     draw(s,Math.min(t,1))
     if(t>=1)jump(i+1)
   }
 }
}
