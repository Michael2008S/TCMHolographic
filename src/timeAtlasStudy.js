import {materiaMedica} from './timeAtlasStudyMateriaMedica.js'
import {reasoning} from './timeAtlasStudyReasoning.js'
import {constitution} from './timeAtlasStudyConstitution.js'
import {yinYang} from './timeAtlasStudyYinYang.js'
import {elements} from './timeAtlasStudyElements.js'
import {rivers} from './timeAtlasStudyRivers.js'
import {network} from './timeAtlasStudyNetwork.js'
import {fuLesson} from './timeAtlasStudyFu.js'
import {mind} from './timeAtlasStudyMind.js'
import {water} from './timeAtlasStudyWater.js'
import {material} from './timeAtlasStudyMaterial.js'
import {zang} from './timeAtlasStudyZang.js'
import {pick,row} from './timeAtlasStudyKit.js'

export const lessons=[zang,material,water,mind,fuLesson,network,rivers,elements,yinYang,constitution,reasoning,materiaMedica]
const find=v=>lessons.find(l=>l.version===v)
// Exact local terms only. Unrecognised questions, private information and
// individual requests stay with the existing safety and conversation paths.
export function studyTopic(question){
 const word=question.trim().replace(/\s+/g,'').replace(/[？?。！!]$/,'')
   .replace(/^(?:请|请问|帮我)?(?:讲讲|介绍一下|打开|什么是|看一看|看看)/,'').replace(/(?:是什么|是什么意思|怎么理解)$/,'')
 if(word==='脾升胃降')return {mode:3}
 if(word==='五运六气')return {mode:0}
 for(const {name,version,words} of lessons){
  if(word===name)return {mode:7,version,selection:{}}
  if(Object.hasOwn(words,word))return {mode:7,version,selection:words[word]}
 }
}
export function setupStudy($,render){
 const screen=$('screen'),sections=['studyMenu','studyPlot','studyPanel']
 const memory=new Map()
 let lesson=lessons[0],state={...lesson.initial},answer
 const title=l=>'V5.'+l.version+' · '+l.name
 $('studyList').innerHTML=lessons.map(l=>pick('lesson',l.version,l.name,false)).join('')
 $('studyChoose').innerHTML=lessons.map(l=>`<option value="${l.version}">${title(l)}</option>`).join('')
 $('studyChoose').onchange=e=>{select(+e.target.value);render()}
 function select(v,patch){
   const target=find(v)
   if(!target)return
   memory.set(lesson.version,state)
   lesson=target
   state=patch?{...lesson.initial,...patch}:memory.get(v)||{...lesson.initial}
   answer=undefined
   $('left').scrollTop=$('right').scrollTop=screen.scrollTop=0
   $('center').click()
 }
 function fill(id,markup){
  const el=$(id)
  if(el.innerHTML!==markup)el.innerHTML=markup
 }
 function update(active){
  screen.toggleAttribute('data-study-active',active)
  for(const id of sections)$(id).hidden=!active
  if(!active){screen.removeAttribute('data-study-board');return}
  const view=lesson.render(state)
  const {controls,plot,caption,subject,scene,bodyText,contrast,refs,quiz}=view
  const noBody=!scene
  screen.toggleAttribute('data-study-board',noBody)
  $('studyList').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.value===lesson.version)))
  $('studyChoose').value=String(lesson.version)
  $('studyPrevious').disabled=lesson===lessons[0]
  $('studyNext').disabled=lesson===lessons.at(-1)
  $('studyVersion').textContent=title(lesson)
  $('studyHeading').textContent=view.title
  $('studyHeading').title=view.title
  fill('studyOptions',controls)
  fill('studyGraphic',plot)
  $('studyCaption').textContent=caption
  fill('studyText',`<p>${bodyText}</p><p class="studyThink">${contrast}</p>`)
  $('studyRefs').textContent=refs
  fill('studyRelated',view.related||'')
  const [question,choices,correct,detail]=quiz
  fill('studyQuiz',`<h3>${question}</h3>`+row('试着判断','answer',choices,answer,choices.length>3?2:choices.length))
  $('studyFeedback').textContent=answer==null?'':(answer===correct?'答对了。':'再想一步。')+detail
  $('summary').replaceChildren()
  screen.style.setProperty('--tide',scene?.lights?.[0]?.[1]||'#94e4cc')
  $('seasonName').textContent='医理研习'
  $('termName').textContent=subject||lesson.name
  $('termPoem').textContent=noBody?'':'空间参照'
  $('legend').textContent=scene?.legend||'只标位置 · 不表示功能强弱'
  return {lights:[],routes:[],...scene}
 }
 function act(b){
   const {study:key,value}=b.dataset,n=+value
   if(key==='jump'){
     const el=$(value)
     el.scrollIntoView({block:'start'})
     el.focus({preventScroll:true})
     return
   }
   const target=key==='lesson'?n:key==='step'?lesson.version+n:null
   const parent=b.parentElement.closest('[id]')?.id
   if(target)select(target)
   else if(key==='related'){
     const item=lesson.render(state).links?.[n]
     if(!item)return
     select(item.version,item.selection)
   }else if(key==='answer')answer=n
   else{
     answer=undefined
     if(lesson.change)lesson.change(state,key,n)
     else state[key]=n
     $('right').scrollTop=0
   }
   render()
   const selector=`[data-study="${key}"][data-value="${value}"]`
   const next=key==='related'?$('studyHeading'):b.isConnected&&!b.disabled?b:$(parent)?.querySelector(selector+':not(:disabled)')
   ;(next||$('studyChoose')).focus({preventScroll:true})
 }
 return {act,select,update}
}
