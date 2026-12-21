import {deckShare} from './deckShare.js'
import {allViews} from './deckLink.js'
import {viewGuide} from './viewGuide.js'
import {addPlanes,planeSamples} from './viewPlanes.js'
import {viewCreator} from './viewCreator.js'
import {studyView} from './studyViews.js'
import {studyText} from './studyLanguages.js'
import {makerText as say} from './creatorLanguages.js'

const $=id=>document.getElementById(id)
function element(parent,tag,text){
 const el=document.createElement(tag)
 el.textContent=text
 parent.append(el)
 return el
}
export function viewTitle(label){
 return label.split(' · ').map(part=>part==='单看'?say('单看','Isolated'):studyText(part)).join(' · ')
}
export function viewSources(host,view){
 const {part,phase,sources}=view
 const details=element(host,'details','')
 details.className='compareRefs'
 element(details,'summary',say('来源与模型编号','Sources and model IDs')+' · '+sources.length)
 for(const {label,url} of sources){
   const a=element(details,'a',label+' ↗')
   a.href=url;a.rel='noopener noreferrer';a.target='_blank'
 }
 for(const item of part.items)element(details,'small',[item.source,item.fma,item.name].filter(Boolean).join(' · '))
 element(details,'small',phase?say('阶段与幅度为教学示意，部件配准待复核。','Illustrative phase and motion. Registration pending review.'):
   say('模型配准待复核。单看会隐藏周围结构。','Registration pending review. Isolating the part hides surrounding structures.'))
}
export function studyCompare({dialog,display,switchPhase,meshes,pictures}){
 const bar=$('studyCompareBar')
 let active
 const creator=viewCreator({dialog,show,viewTitle,viewSources,publish:(deck,options)=>publish(deck,options)})
 const publish=deckShare({dialog,show,stop,edit:creator.open,viewTitle,viewSources,pictures})
 function stop(){active=null;bar.hidden=true}
 function render(index,previous){
   const {views}=active
   const {scene:s,label,phase}=views[index]
   active.index=index
   const last=previous?.scene
   // Preserve the rotation when the only changed condition is the phase.
   if(phase&&last?.frame&&last.id===s.id&&last.side===s.side&&last.focus===s.focus&&last.solo===s.solo)switchPhase(phase)
   else display(s,true)
   $('compareBack').textContent=(index+1)+' / '+views.length+'　'+viewTitle(label)
   $('compareBack').title=say('返回对照与来源','Back to comparison')
   bar.hidden=false
 }
 function show(views,index,back,deck){
   if(!views[index])return
   $('dialog').close()
   active={views,index,back,deck:deck||{format:'guanluo-views/1',origin:views[0].hash,views:views.map(v=>v.hash)}}
   render(index)
 }
 function advance(n){
   if(!active)return
   const {views,index}=active
   render((index+n+views.length)%views.length,views[index])
 }
 $('comparePrev').onclick=()=>advance(-1)
 $('compareNext').onclick=()=>advance(1)
 $('compareEnd').onclick=stop
 $('compareBack').onclick=()=>{
   const prior=active
   stop()
   if(prior)prior.back(prior.index)
 }
 // A manual navigation, component pick or a new shared address ends the
 // comparison. Camera rotation and pinch zoom stay available.
 document.addEventListener('click',event=>{
   if(active&&!bar.contains(event.target)&&!event.target.closest('#atlas,#shareScene,#shareLayer,#sceneShare,#layerBtn,#layers'))stop()
 },true)
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape')stop()})
 window.addEventListener('hashchange',stop)
 function open(hash,selection){
   const main=studyView(hash)
   if(!main)return
   stop()
   const views=[main,...main.comparisons.map(c=>studyView(c.hash))]
   dialog(say('原画面对照','Compare views'),`<section id="compareStudyPage">
     <strong id="compareTitle"></strong><p id="compareIntro"></p>
     <div id="compareOptions"></div>
     <button id="compareAll" class="atlasLink"></button><div id="compareSources"></div><button id="compareEdit" class="atlasLink"></button>
   </section>`)
   $('compareTitle').textContent=viewTitle(main.label)
   $('compareIntro').textContent=say('每次只改变一个条件。用左右按钮切换，点击中间的名称回到这里。','Change one setting at a time. Use the arrows to switch, or the name to return here.')
   const host=$('compareOptions')
   for(const [i,view] of views.entries()){
     const b=element(host,'button','')
     b.dataset.view=i
     const caption=view.scene.side!==main.scene.side?say('对侧','Opposite side'):
       view.scene.solo!==main.scene.solo?(view.scene.solo?say('单看部件','Isolate'):say('恢复背景','Show context')):say('同一部件 · 切换阶段','Same part · Change phase')
     element(b,'small',i?caption:say('原画面','Original'))
     element(b,'span',viewTitle(view.label))
     // Compare each alternative with the original, never two alternatives
     // that could differ in both isolation and phase.
     const pair=[main,views[i||1]]
     b.onclick=()=>show(pair,i?1:0,n=>open(pair[n].hash,pair))
   }
   $('compareAll').textContent=say('分享全部对照','Share all views')+' · '+views.length
   $('compareAll').onclick=()=>publish(allViews(hash))
   viewSources($('compareSources'),main)
   addPlanes($('compareSources'),main,scene=>planeSamples(scene,meshes()))
   $('compareEdit').textContent=say('编排对照','Arrange views')
   $('compareEdit').onclick=()=>selection?creator.open(selection[0].hash,selection[1].hash):creator.open(hash)
 }
 return {open,show,stop,edit:creator.open,receive:deck=>publish(deck,{received:true}),
   current:()=>active?.deck,publish:()=>{if(active)publish(active.deck)}}
}
