import {wristQuiz} from './wristQuiz.js'
import {currentLanguage,label} from './languages.js'
import {guidedWalk} from './guideLanguages.js'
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
 ['腕后两条线','金色主线到拇指，青色支脉从腕后走向食指。转动手骨再看一遍。经脉为传统图解。','保存画面']
]:[]

// Stay on the actual, paused projector. Saving produces an ordinary bookmark
// that can be resumed without replaying the introduction or asking for audio.
export function firstWalk({player,stage,scene,start,home,read,pair,save,share,nextStudy,dialog}){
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
 function caption(){
   $('walkCount').textContent=label('初次探索')+'　'+(step+1)+' / 4'
   const [title,text,action]=(guidedWalk[currentLanguage()]||walkGuide)[step]
   const lang=currentLanguage()
   $('walkRead').textContent=step===3?(lang==='en'?'Compare':lang==='zh-Hant'?'對讀兩句':'对读两句'):label('读原文')
   $('walkTitle').textContent=title
   $('walkText').textContent=text
   if(!saved&&$('walkStatus').hidden)advance.textContent=action
 }
 document.addEventListener('guanluo:language',()=>{if(!panel.hidden)caption()})
 function explain(next,initial=false){
   step=next
   panel.dataset.step=String(step+1)
   saved=false
   $('walkBack').hidden=!step
   $('walkRead').hidden=step<2
   $('walkLook').hidden=step<2
   $('walkShare').hidden=$('walkNext').hidden=step!==3
   $('walkStatus').hidden=true
   caption()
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
 $('walkLook').onclick=()=>{
   const en=currentLanguage()==='en',tw=currentLanguage()==='zh-Hant'
   dialog(en?'Read the diagram':tw?'讀圖練習':'读图练习','<section id="walkQuiz" class="wristQuiz"></section>')
   wristQuiz($('walkQuiz'),currentLanguage(),()=>$('dialog').close())
 }
 $('walkShare').onclick=()=>share()
 $('walkNext').onclick=()=>{player.stop();nextStudy()}
 $('walkBack').onclick=()=>explain(Math.max(0,step-1))
 $('walkRead').onclick=()=>{
   player.stop()
   if(step===3)pair()
   else read(theme.note.index)
 }
 advance.onclick=()=>{
   if(step<3)return explain(step+1)
   if(saved)return exit()
   const status=$('walkStatus')
   status.hidden=false
   if(save(status)){
     saved=true
     const hint={en:' Resume from Home. Ask a friend to trace both lines.', 'zh-Hant':' 下次從首頁續看，可請同伴指出兩條線。'}
     status.append(hint[currentLanguage()]||' 下次从首页续看，可请同伴指出两条线。')
     advance.textContent='回首页'
   }else advance.textContent='重试保存'
 }
 return {
   enable(){begin.hidden=!ready},close,exit,
   get active(){return !panel.hidden}
 }
}
