import {trailPage,updateTrail} from './trail.js'
import {clockPage,clockView} from './hours.js'
import {landscape} from './landscape.js'
import {lessons} from './cases.js'
import {createReader,readingList} from './readings.js'
const $=id=>document.getElementById(id)
export {classics} from './readings.js'
export function journeys({dialog,go,showPoint,stars,explore,openConcept,openLab,inside,illustrate,clip}){
 const mountain=landscape()
 const tabs={classic:'古籍对读',lab:'病机沙盘',clock:'十二时辰',land:'内经图',trail:'探索地图',inside:'人体内部',illustrate:'阴阳气血五行'}
 function show(key='classic'){
   const menu=Object.entries(tabs).map(([id,title])=>`<button data-journey="${id}" aria-pressed="${id===key}">${title}</button>`).join('')
   let html=''
   if(key==='classic')html=readingList()
   if(key==='lab'){
     html='<h3>同一进度，对照两条解释</h3><p>选一条主线，再选一条对照线。拖动推演进度，看经审核前的教学图如何分步表达传统理论。推演不计算病情或疗效。</p>'+
       '<div id="verses">'+Object.entries(lessons).map(([id,l])=>'<button data-lab="'+id+'"><small>'+l.steps[0][0]+'</small><b>'+l.title+'</b></button>').join('')+'</div>'
   }
   if(key==='clock')html=clockPage()
   if(key==='trail')html=trailPage(stars())
   dialog('主题漫游','<div id="journeyTabs">'+menu+'</div>'+html)
   $('detail').onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const d=b.dataset
     if(d.journey==='illustrate'){$('dialog').close();illustrate();return}
     if(d.journey==='inside'){$('dialog').close();inside();return}
     if(d.journey==='land'){$('dialog').close();mountain.open();return}
     if(d.journey)show(d.journey)
     if(d.verse!==undefined)reader.select(+d.verse)
     if(d.noteIndex!==undefined)reader.select(+d.noteIndex)
     if(d.lab)openLab(d.lab)
     if(d.hour!==undefined)clock.select(+d.hour)
     if(b.id==='nowClock')clock.now()
     if(key==='trail')updateTrail(b,show,explore,openConcept)
   }
 }
 const reader=createReader({show,go,showPoint,clip})
 const clock=clockView(go,show)
 $('journeys').onclick=()=>show()
 return {reader,get active(){return mountain.active},leave(){clock.leave();reader.leave()}}
}
