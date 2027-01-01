// Prompt: prompts/six-levels.prompt.md

import {modes,names,exercises,levelsReading} from './timeAtlasSixLevels.js'
import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {levelsStyle} from './timeAtlasSixLevelsStyle.js'

const {button,value,choices}=controls('lv')
const book=`<svg viewBox="0 0 24 21" aria-hidden="true"><path d="M12 6Q9 2 6 2H1v15h5q3 0 6 3 3-3 6-3h5V2h-5q-3 0-6 4v14"/></svg>`

function words(s,{broad,group,item,tip}){
 const word=(i,key,label)=>button('Word'+i,value(key,label),s.word===i)
 return {body:`${choices('Name','选择经名',names,names.indexOf(s.name))}
  <section class="wmCard lvSheet">
   <div class="wmBar">
    <b>${book}${value('Source',s.extra?'并读另段':'只读提纲')}</b>
    <small>${group?'同说“证”，指一组还是一项？':'点选一个词，辨认层次'}</small>
    ${button('Extra',s.extra?'撤去另段':'补入另段')}
   </div>
   <div class="lvWords${group?' lvJoined':''}" role="group" aria-label="选词辨层次">
    ${word(0,'Broad',broad)}
    ${group?word(1,'Group',group):value('Gap','本段未列分证')}
    ${word(2,'Item',item)}
   </div>
   ${tip?'<p>'+value('Tip',tip)+'</p>':''}
  </section>`}
}

function compare(s,{before,a,b}){
 return {body:`<p class="wmNote">教学例记 · 经名和时辰只供回查。比较两人的记录，病名与分证另需依据。</p>
  <section class="wmCard">
   <div class="wmPair">
    ${button('Cause',before?'撤前情':'补前情')}
    ${button('Other',b?'撤乙记':'补乙记')}
    ${b?button('Swap','改写乙记',s.same):''}
   </div>
   <div class="lvPair">
    ${before?value('Before',before):''}
    ${before?`<svg aria-hidden="true" viewBox="0 0 100 16" preserveAspectRatio="none">
     <path d="M50 0V7H25V16"/>${b?'<path d="M50 7H75V16"/>':''}</svg>`:''}
    <div>${value('CaseA',a)}</div>
    ${b?`<div>${value('CaseB',b)}${s.same?value('Rewrite','课堂改写'):''}</div>`:''}
   </div>
  </section>`,ask:choices('Ask','选择比较范围',['带上前情','只比所记'],s.ask)}
}

function twoPages(s,{record,extent,grade}){
 return {body:`<p class="wmNote">教学例记 · 经名和时辰只供回查。保留渴感这一页，另页换个写法再问。</p>
  <div class="wmRow wmN2 lvPages">
   <section class="wmCard">
    <b>渴感记录</b>
    ${choices('Note','选择渴感记录',['未记','未察','否认','微渴','甚渴'],s.note)}
    <p>${value('Record',record)}${extent?value('Extent',extent):''}</p>
   </section>
   <section class="wmCard">
    <b>另页 · 病情</b>
    ${choices('Degree','选择另页记载',['未给','较轻','较重'],s.degree)}
    <p>${grade?value('Grade',grade):'<small>此页留空</small>'}</p>
   </section>
  </div>`,ask:choices('Probe','选择要查的记录',['问渴感','问病情'],s.probe)}
}

export function levelsHtml(s,c,back,preview){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:levelsStyle,lab:false,
   notice:'只读传统文献和课堂例记，不作个人诊断、病情评估或用药建议。',
   reading:()=>{
     const data=levelsReading(s)
     return {...[words,compare,twoPages][s.mode](s,data),quiz:data.quiz}
   }
 })
}

const fields=[
 ['Source','Broad','Group','Gap','Item','Tip'],
 ['Before','CaseA','CaseB','Rewrite'],
 ['Record','Extent','Grade']
]
export function levelsFeedback($,s,id){
 recheckFeedback($,s,id,modes,fields,{Grade:'另页'})
}
