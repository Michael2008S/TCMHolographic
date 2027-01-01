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
import {shelves,shelfNames,topicBook} from './timeAtlasLibrary.js'
import {materialIndex} from './timeAtlasStudyContext.js'
import {reviewSession} from './timeAtlasReviewLog.js'
import {pick,row,group} from './timeAtlasStudyKit.js'
import {compareReadings} from './timeAtlasCardPractices.js'

export const lessons=[zang,material,water,mind,fuLesson,network,rivers,elements,yinYang,constitution,reasoning,materiaMedica]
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
 return topicBook(word)
}
export function setupStudy($,render,studySource){
 const screen=$('screen'),sections=['studyMenu','studyPlot','studyPanel']
 const memory=new Map(),trail=[],catalogue=[...lessons,...shelves]
 const kit={...materialIndex,reviews:reviewSession(version=>expanded?.get(version))}
 let lesson=lessons[0],state={...lesson.initial},answer,expanded,loading,failed=false,active=false
 const title=l=>'V5.'+l.version+' · '+l.name
 const options=list=>list.map(l=>`<option value="${l.version}">${title(l)}</option>`).join('')
 $('studyChoose').innerHTML='<optgroup label="基础十二课">'+options(lessons)+'</optgroup>'+shelfNames.map((name,i)=>
  '<optgroup label="两册 · '+name+'">'+options(shelves.slice(i*6,i*6+6))+'</optgroup>').join('')
 $('studyChoose').onchange=e=>{select(+e.target.value);render()}
 // SVG serialization changes empty tags. Compare the supplied plot instead,
 // so pausing an opt-in animation keeps the actual frame and keyboard focus.
 let currentPlot,currentRelated,tabAnswers={},paths,returnRow,contextEntry
 const goDeeper=(version,s)=>paths?.(shelves,version,s)||[]
 function fill(id,markup){
   if(id==='studyGraphic'){
     if(currentPlot===markup)return
     currentPlot=markup
   }else if(id==='studyRelated'){
     // Opening a native details element changes its serialized HTML.
     // Keep it and the focused control when only the quiz is redrawn.
     if(currentRelated===markup)return
     currentRelated=markup
   }
   const el=$(id)
   if(el.innerHTML!==markup)el.innerHTML=markup
 }
 function load(){
   if(loading)return
   failed=false
   loading=import('./timeAtlasSeminars.js').then(({seminars,seminarLinks,sixOutlines})=>{
     const lessonsById=new Map(seminars.map(l=>[l.version,l]))
     if(!seminarLinks||shelves.some(s=>!lessonsById.has(s.version)))throw Error('课件版本不一致')
     expanded=lessonsById
     paths=seminarLinks
     contextEntry=sixOutlines?.contextEntry
     if(lesson.version>24){lesson=resolve(lesson.version);state={...lesson.initial,...state}}
   }).catch(()=>{expanded=undefined;failed=true}).finally(()=>{
     loading=null
     if(active&&screen.open)render()
   })
 }
 function resolve(v){
   const entry=catalogue.find(l=>l.version===v)
   return expanded?.has(v)?{...entry,...expanded.get(v)}:entry
 }
 function select(v,patch,linked=false,fromDesk,returning=false){
   const target=resolve(v)
   if(!target)return
   if(!linked)trail.length=0
   // Local callback only. Never mixed into lesson state, search or sharing.
   returnRow=fromDesk
   currentRelated=undefined
   // Opening a blank example from the recap and backing out must not
   // overwrite the learner's earlier work at that lesson's menu entry.
   const preview=returning&&[222,256,257,258].includes(v)&&lesson.version!==v&&lesson.practice&&
     !state.checked&&memory.has(lesson.version)
   if(lesson.render&&!preview)memory.set(lesson.version,{...state})
   lesson=target
   tabAnswers={}
   state={...lesson.initial,...(patch??memory.get(v))}
   // The first visit to a base lesson also loads its cross-links. Return
   // that promise so a reader marks the destination after the final render.
   if(!lesson.render||!expanded&&!failed)load()
   answer=undefined
   $('left').scrollTop=$('right').scrollTop=screen.scrollTop=0
   $('center').click()
   return loading
 }
 function menu(){
   const v=lesson.version
   const batch=v<25?0:1+Math.floor((v-25)/6)
   const list=batch?shelves.slice((batch-1)*6,batch*6):lessons
   const groups=['基础十二课',...shelfNames.slice(0,Math.ceil(shelves.length/6))]
   fill('studyShelves',groups.map((label,i)=>pick('shelf',i,i?'两册 · '+label:label,i===batch)).join(''))
   fill('studyList',list.map(l=>pick('lesson',l.version,l.name,v===l.version)).join(''))
   $('studyChoose').value=String(v)
   $('studyPrevious').disabled=v===(batch?25:13)
   $('studyNext').disabled=v===(batch?shelves.at(-1).version:24)
   $('studyVersion').textContent=title(lesson)
   const prev=trail.at(-1)
   $('studyTrail').hidden=!prev&&!returnRow
   const revisit=returnRow?pick('returnRow',0,returnRow.drawing?'返回原图':returnRow.desk?'返回选课问题':'返回选读行'):''
   // A source title or its link label can contain the solution.
   if(prev&&lesson.practice&&!state.checked)fill('studyTrail',pick('back',0,lesson.version===258?'‹ 返回':'‹ 返回 V5.'+prev.version)+'<span>已保留上一步的选择</span>'+revisit)
   else if(prev)fill('studyTrail',pick('back',0,'‹ 返回 '+prev.title)+'<span>'+prev.why+'</span>'+revisit)
   else fill('studyTrail',revisit)
 }
 function keysEntry(){
   const {tab,layer,mech}=state
   const v=lesson.version
   const mode=v===23&&tab===2?0:(v===40&&tab===2||v===118&&tab===1)?1:v===83&&tab===2?2:null
   if(mode==null)return ''
   const scope=!mode&&layer===3&&mech<=2?2-mech:0
   return `<button class="phOpen" data-six-keys="" data-keys-mode="${mode}" data-keys-scope="${scope}" aria-haspopup="dialog">${mode===2?'十九病机选例':'病机关键条件'}</button>`
 }
 function update(on,clock,clocks){
  active=on;kit.clock=clock;kit.clocks=clocks
  screen.toggleAttribute('data-study-active',active)
  for(const id of sections)$(id).hidden=!active
  if(!active){screen.removeAttribute('data-study-board');return}
  // 基础图先画。跨课关系随课件加载，只给当前课补入口，保留作答和焦点。
  if(!expanded&&!failed)load()
  menu()
  if([222,257].includes(lesson.version)&&lesson.render)kit.reviews.visit(state)
  const view=lesson.render?.(state,kit)
  screen.toggleAttribute('data-reading-play',!!view?.play)
  const scene=view?.scene
  const noBody=!scene
  screen.toggleAttribute('data-study-board',noBody)
  $('summary').replaceChildren()
  screen.style.setProperty('--tide',scene?.lights?.[0]?.[1]||'#94e4cc')
  $('seasonName').textContent='医理研习'
  const region=lesson.version>=25&&(scene?.spot?.[2]||scene?.lights?.[0]?.[2])
  $('termName').textContent=view?.subject||region||lesson.name
  $('termPoem').textContent=noBody?'':'空间参照'
  $('legend').textContent=scene?.legend||'只标位置 · 不表示功能强弱'
  $('studySource').hidden=!view||!!view.waiting
  if(!view){
    $('studyHeading').textContent=failed?'联读课件暂不可用':'正在展开两册联读…'
    $('studyHeading').title=''
    $('studyCaption').textContent=failed?'联网重试或完成离线安装，仍可直接学习基础十二课。':'首次打开时载入本版课件'
    for(const id of ['studyGraphic','studyText','studyRefs','studyRelated','studyQuiz','studyFeedback'])fill(id,'')
    fill('studyOptions',failed?pick('retry',0,'重新加载课件'):'')
    return {lights:[],routes:[]}
  }
  const {controls,plot,caption,bodyText,contrast,refs,quiz}=view
  $('studyHeading').textContent=view.title
  $('studyHeading').title=view.title
  const links=goDeeper(lesson.version,state)
  const follow=practice=>links.map((o,i)=>!!o.practice===practice?pick('deeper',i,o.label+' ↗'):'').join('')
  const practice=view.waiting?'':follow(true)
  const sixLinks=view.waiting?'':keysEntry()+(contextEntry?.(lesson.version,state)||'')
  fill('studyOptions',(practice?'<div class="practiceEntry">'+practice+'</div>':'')+controls+sixLinks)
  fill('studyGraphic',plot)
  $('studyCaption').textContent=caption
  fill('studyText',`<p>${bodyText}</p><p class="studyThink">${contrast}</p>`)
  $('studyRefs').textContent=view.waiting?'':refs
  if(view.waiting){
    fill('studyRelated','')
    fill('studyQuiz',pick('jump','studyGraphic','回图作答'))
    $('studyFeedback').textContent=''
    return {lights:[],routes:[],...scene}
  }
  const more=follow(false)
  const next=more?group('两册联读',more):failed?pick('retry',0,'重新加载两册联读'):''
  const extra=studySource&&view.teachers?.length?group('教师研读 · 看依据',view.teachers.map(({id,label},n)=>pick('teacher',n,label||kit.bookLessons.get(id).title)).join('')):''
  const transfer=view.moves?.length?group('把这个问题带去换图',view.moves.map((item,i)=>pick('changeChart',i,item.label+' ↗')).join('')):''
  fill('studyRelated',transfer+(view.related||'')+next+extra)
  const [question,choices,correct,detail]=quiz
  fill('studyQuiz',`<h3>${question}</h3>`+row('试着判断','answer',choices,answer,choices.length>3?2:choices.length))
  $('studyFeedback').textContent=answer==null?'':answer===correct?'答对了。'+detail:'再想一步。'+(view.wrong?.[answer]||detail)
  return {lights:[],routes:[],...scene}
 }
 function followFrom(view,item,parent,selector,resume){
   if(!item||!resolve(item.version))return false
   if(trail.length>=24)trail.shift()
   trail.push({version:lesson.version,state:{...state},title:view.title,answer,tabAnswers,returnRow,resume,
     prepOpen:!!$('studyOptions').querySelector('[data-before-reading][open]'),
     evidenceOpen:!!$('studyRelated').querySelector('details[open]'),
     why:item.why||item.label||'换课对读',selector,parent,scroll:[$('left').scrollTop,$('right').scrollTop,screen.scrollTop]})
   select(item.version,item.selection,true,item.returnRow)
   return true
 }
 function act(b){
   const {study:key,value}=b.dataset,n=+value
   if(key==='jump'){
     const el=$(value)
     el.scrollIntoView({block:'start'})
     el.focus({preventScroll:true})
     return
   }
   const target=key==='lesson'?n:key==='step'?lesson.version+n:key==='shelf'?n?25+6*(n-1):13:null
   const parent=b.parentElement.closest('[id]')?.id
   const selector=`[data-study="${key}"][data-value="${value}"]`
   if(key==='back'){
     const prev=trail.pop()
     if(!prev)return
     select(prev.version,prev.state,true,prev.returnRow,true)
     answer=prev.answer
     tabAnswers=prev.tabAnswers
     render()
     if(prev.prepOpen)$('studyOptions').querySelector('[data-before-reading]')?.setAttribute('open','')
     if(prev.evidenceOpen)$('studyRelated').querySelector('details')?.setAttribute('open','')
     ;($(prev.parent)?.querySelector(prev.selector)||$('studyHeading')).focus({preventScroll:true})
     ;[$('left').scrollTop,$('right').scrollTop,screen.scrollTop]=prev.scroll
     if(prev.resume)openSource(prev.resume)
     return
   }
   const follow=(view,item)=>followFrom(view,item,parent,selector)
   if(key==='returnRow'){
     const view=lesson.render?.(state,kit)
     if(view&&returnRow)returnRow(item=>{
       if(!follow(view,item))return
       render()
       $('studyHeading').focus({preventScroll:true})
     })
     return
   }
   if(target)select(target)
   else if(key==='retry')load()
   else if(!lesson.render)return
   else if(key==='teacher'){
     const view=lesson.render(state,kit),record=view.teachers?.[n]
     // A reading desk can open over an existing classroom, even over
     // another example of the same lesson. Keep its answer on the trail.
     if(record)studySource(null,null,{...record,follow:item=>{
       if(!follow(view,{...item,label:'从教师行 · '+item.name}))return
       render()
       $('studyHeading').focus({preventScroll:true})
     }})
     return
   }else if(key==='changeChart'){
     const view=lesson.render(state,kit)
     if(view.waiting||!follow(view,view.moves?.[n]))return
   }else if(key==='related'||key==='deeper'){
     const view=lesson.render(state,kit)
     const item=(key==='related'?view.links:goDeeper(lesson.version,state))?.[n]
     if(!follow(view,item))return
   }else if(key==='answer')answer=n
   else{
     const restoreTab=key==='tab'&&lesson.independentTabs
     if(restoreTab)tabAnswers[state.tab]=answer
     const graded=state.checked
     if(lesson.change)lesson.change(state,key,n,kit)
     else state[key]=n
     if(key==='grade'&&!graded&&state.checked)kit.reviews.remember(lesson.version,state)
     if(key==='clearReview'&&[222,257].includes(lesson.version)||key==='clearBlind'&&lesson.version===258){
       const cleared=key==='clearBlind'?[258]:[222,257,258]
       for(const v of cleared)memory.delete(v)
       // A back link must not resurrect a cleared review. Other lessons
       // keep their own independent practice answers.
       for(let j=trail.length-1;j>=0;j--)if(cleared.includes(trail[j].version))trail.splice(j,1)
     }
     // A practice keeps its extra question while the same solution is open.
     if(!lesson.practice||!state.checked||['revisit','switchQuestion','replay'].includes(key))answer=restoreTab?tabAnswers[n]:undefined
     $('right').scrollTop=0
   }
   render()
   if(lesson.version===258&&state.run&&['startBlind','nextBlind','switchQuestion','retryBlind'].includes(key)){
     const board=$('studyGraphic')
     board.scrollIntoView({block:'start'})
     board.focus({preventScroll:true})
     return
   }
   const next=['related','deeper','shelf','changeChart'].includes(key)?$('studyHeading'):b.isConnected&&!b.disabled?b:$(parent)?.querySelector(selector+':not(:disabled)')
   // A toggle may change its data-value. Keep keyboard focus on the same control.
   ;(next||$(parent)?.querySelector('[data-study="'+key+'"]:not(:disabled)')||$('studyHeading')).focus({preventScroll:true})
 }
 function openSource(resume){
   const v=lesson.render?.(state,kit)
   if(v&&!v.waiting)studySource(v.title,v.refs,v.bids?{bids:v.bids,cards:v.cards,compare:v.compareBids,
     version:lesson.version,basis:v.basis,locator:v.locator,resume,
     // Save only the selected alias and position. The desk resolves the
     // current availability of local cards again on every return.
     follow:(item,cursor)=>{
       if(!followFrom(v,item,'studySource','button',cursor))return
       render()
       $('studyHeading').focus({preventScroll:true})
     },
     comparisons:compareReadings(lesson.version,state)}:undefined)
 }
 return {act,select,update,openSource}
}
