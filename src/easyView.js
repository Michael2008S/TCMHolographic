import {currentLanguage,easyCaption,label} from './languages.js'
// One object, one observation, one next action. Keep this script visible
// to the build-time review catalog, including the exact public wording.
export const easySteps=[
 ['一起看心肺','轻轻转动人体，找一找心脏、两侧肺轮廓和下方的膈肌。肺的外形为估算。','肺轮廓',['heart','lungs','diaphragm','airway']],
 ['看看气道','找到较粗的气道，顺着它往两侧看。换个角度，找一根分支。','气道',['airway','lungs']],
 ['骨头围成的空间','试着转到侧面，看看胸廓与颈胸椎的位置。','胸廓',['ribs','spine']],
 ['从小臂到指尖','跟着光点，从一只手的腕部看向拇指。这次看的是传统路线示意。','循行','LU'],
 ['掌心里有哪些层次','转到掌面，观察手骨和手内肌的相对位置。','手骨',['hands','palm']],
 ['换条路看手臂','从食指方向看向手臂。彩线表示传统经脉的阅读顺序。','经脉','LI'],
 ['眼睛与眼眶','从正面找出眼球，轻轻转到侧面，比较骨缘遮住了哪一部分。','巩膜',['skull','eyes','iris']],
 ['从脚跟到脚趾','把视角转到足底，比较骨骼与肌肉的轮廓。拖动或双指缩放都可以。','足骨',['feet','sole']]
].map(([title,text,term,subject])=>({title,text,term,subject}))

export function setupEasy({enter,reset,why,exit,speak,quiet}){
 const $=id=>document.getElementById(id)
 let index=0,active=false,reading=false,session=0
 function stop(){
   ++session
   if(reading)quiet()
   reading=false
   $('easyListen').textContent='听讲解'
   $('easyListen').setAttribute('aria-pressed','false')
 }
 function caption(){
   const n=index,s=easyCaption(easySteps[n],n)
   const en=currentLanguage()==='en'
   $('easyCard').querySelector('small').textContent=label('拖动旋转 · 模型与讲解待复核')
   $('easyCount').textContent=label('极简科普')+'　'+(n+1)+' / '+easySteps.length
   $('easyTitle').textContent=s.title
   $('easyText').textContent=s.text
   $('easyTerm').textContent=en?'Glossary':'查「'+s.term+'」'
 }
 document.addEventListener('guanluo:language',()=>{if(active)caption()})
 function show(n){
   stop()
   index=n
   caption()
   $('easyPrev').disabled=n===0
   $('easyNext').textContent=n===easySteps.length-1?'看完了':'下一站 →'
   $('easyCard').scrollTop=0
   enter(easySteps[n].subject)
 }
 function close(home=false){
   if(!active)return
   active=false;stop()
   document.body.classList.remove('easyView')
   $('easyView').hidden=true
   if(home){
     exit()
     $('openEasy').focus({preventScroll:true})
   }
 }
 $('openEasy').onclick=()=>{
   active=true
   document.body.classList.add('easyView')
   $('easyView').hidden=false
   show(0)
   $('easyExit').focus({preventScroll:true})
 }
 $('easyReset').onclick=reset
 $('easyExit').onclick=()=>close(true)
 $('easyPrev').onclick=()=>{if(index)show(index-1)}
 $('easyNext').onclick=()=>index+1<easySteps.length?show(index+1):close(true)
 $('easyTerm').onclick=()=>{
   stop()
   $('terms').click()
   $('termSearch').value=easySteps[index].term
   $('termSearch').dispatchEvent(new Event('input'))
 }
 $('easyWhy').onclick=()=>{stop();why()}
 $('easyListen').onclick=()=>{
   if(reading)return stop()
   const key=++session,s=easySteps[index]
   reading=true
   $('easyListen').setAttribute('aria-pressed','true')
   $('easyListen').textContent='停止朗读'
   speak(s.title+'。'+s.text,{caption:(_,i,silent)=>{
     if(session===key&&silent)$('easyListen').textContent='仅字幕'
   },done:()=>{if(key===session){reading=false;stop()}}})
 }
 document.addEventListener('keydown',e=>{
   if(!active||document.querySelector('dialog[open]')||e.defaultPrevented)return
   if(e.key==='Escape')close(true)
 })
 document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)stop()})
 return {close,get active(){return active},get index(){return active?index:null}}
}
