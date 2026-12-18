import {themes} from './themes.js'
import {turnAnswer} from './interlude.js'
import {channels} from './routes.js'

const $=id=>document.getElementById(id)
const theme=themes.find(t=>t.id==='lung-two-fingers')
const wrist=channels.LU.points.findIndex(p=>p.id==='LU7')

export const walkGuide=theme?.steps.map(s=>s.kind+':'+s.id).join(',')==='point:LU1,route:LU,fork:LU'&&theme.note?.kind==='fork'&&wrist>=0?[
 ['从胸前的一点出发','看金色的中府标记。试着拖动人体，换个角度看这条线。经脉是传统图解。','沿金线到手腕 →'],
 ['先停在手腕附近','沿金线找到手腕。你可以在演示中随时停下来，问一问眼前这段。','问「为什么分开」'],
 ['这里为什么分开？',turnAnswer('这里为什么分开',theme.steps[2]).text,'叠加手骨'],
 ['换个角度看手骨','手骨已叠加。拖动手部，对照金色主线和青色支脉。可把这个画面保存在本机。','保存画面']
]:[]

// Stay on the actual, paused projector. Saving produces an ordinary bookmark
// that can be resumed without replaying the introduction or asking for audio.
export function firstWalk({player,stage,scene,start,home,read,save}){
 const bar=$('projection'),panel=$('walkPanel'),advance=$('walkAdvance'),begin=$('beginWalk')
 let step=0,saved=false
 const ready=walkGuide.length===4
 function close(){
   panel.hidden=true
   bar.classList.remove('firstWalk')
 }
 function exit(){
   player.stop()
   home()
   begin.focus({preventScroll:true})
 }
 function explain(next,initial=false){
   step=next
   saved=false
   $('walkBack').hidden=!step
   $('walkRead').hidden=step<2
   $('walkStatus').hidden=true
   $('walkCount').textContent='初次探索　'+(step+1)+' / 4'
   const [title,text,label]=walkGuide[step]
   $('walkTitle').textContent=title
   $('walkText').textContent=text
   advance.textContent=label
   bar.scrollTop=0
   if(step===0&&!initial)player.jump(0)
   if(step===1){
     player.jump(1,scene().progress[wrist])
     scene().focusPoint(wrist,'L')
   }
   if(step===2)player.jump(2,.84)
   if(step===3)stage(turnAnswer('叠加手骨',theme.steps[2]).ids)
   advance.focus({preventScroll:true})
 }
 begin.onclick=()=>{
   if(!ready||!scene())return
   panel.hidden=false
   bar.classList.add('firstWalk')
   start(theme.steps)
   explain(0,true)
 }
 $('walkFree').onclick=()=>{
   close()
   if(step>=2)scene().wrist()
   $('projectPause').focus({preventScroll:true})
 }
 $('walkExit').onclick=exit
 $('walkBack').onclick=()=>explain(Math.max(0,step-1))
 $('walkRead').onclick=()=>{player.stop();read(theme.note.index)}
 advance.onclick=()=>{
   if(step<3)return explain(step+1)
   if(saved)return exit()
   const status=$('walkStatus')
   status.hidden=false
   if(save(status)){
     saved=true
     advance.textContent='回首页'
   }else advance.textContent='重试保存'
 }
 return {
   enable(){begin.hidden=!ready},close,exit,
   get active(){return !panel.hidden}
 }
}
