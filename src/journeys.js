import {themePage,themes} from './themes.js'
import {createAlmanac,solarPage,seasonPage} from './almanac.js'
import {word} from './timeWords.js'
import {lifePage} from './lifeStages.js'
import {trailPage,updateTrail} from './trail.js'
import {clockPage,clockView} from './hours.js'
import {landscape} from './landscape.js'
import {lessons} from './cases.js'
import {createReader,readingList} from './readings.js'
const $=id=>document.getElementById(id)
export {classics} from './readings.js'
export function journeys({openTimeAtlas,flight,creator,packs,dialog,go,openAnatomy,showPoint,openLinks,stars,explore,openConcept,openLab,inside,illustrate,clip,scroll,showVisits,playTheme}){
 const mountain=landscape(scroll)
 const tabs={classic:'古籍对读',flight:'沉浸漫游',create:'科普创作',plugins:'扩展管理',collection:'分镜专题',lab:'病机沙盘',timeAtlas:'天人时序',clock:'十二时辰',terms:'二十四节气',seasons:'四季',life:'人生阶段',land:'内经图',trail:'探索地图',inside:'人体内部',illustrate:'阴阳气血五行'}
 function show(key='classic'){
   if(key==='timeAtlas'){$('dialog').close();openTimeAtlas();return}
   if(key==='illustrate'){$('dialog').close();illustrate();return}
   if(key==='create')return creator()
   if(key==='plugins')return packs()
   if(key==='flight'){$('dialog').close();flight();return}
   if(key==='inside'){$('dialog').close();inside();return}
   if(key==='land'){$('dialog').close();mountain.open();return}
   const menu=Object.entries(tabs).map(([id,title])=>`<button data-journey="${id}" aria-pressed="${id===key}">${id==='life'?word(title,'Life stages'):title}</button>`).join('')
   let html=''
   if(key==='classic')html=readingList()
   if(key==='collection')html=themePage()
   if(key==='lab'){
     html='<h3>同一进度，对照两条解释</h3><p>选择主线，左右两个模型会同时出现。转动人体或拖动进度，比较传统理论中不同的联系。示意待复核，不能推断病情或疗效。</p>'+
       '<div id="verses">'+Object.entries(lessons).map(([id,l])=>'<button data-lab="'+id+'"><small>'+l.steps[0][0]+'</small><b>'+l.title+'</b></button>').join('')+'</div>'
   }
   if(key==='clock')html=clockPage()
   if(key==='terms')html=solarPage()
   if(key==='seasons')html=seasonPage()
   if(key==='life')html=lifePage()
   if(key==='trail')html='<section class="visitLog" data-map></section>'+trailPage(stars())
   dialog('主题漫游','<div id="journeyTabs">'+menu+'</div>'+html)
   if(key==='trail')showVisits($('detail').querySelector('.visitLog'))
   $('detail').onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const d=b.dataset
     if(d.theme){
       const selected=themes.find(t=>t.id===d.theme)
       if(selected){$('dialog').close();playTheme(selected.steps,'audio' in d)}
       return
     }
     if(d.journey)return show(d.journey)
     if(d.verse!==undefined)reader.select(+d.verse)
     if(d.noteIndex!==undefined)reader.select(+d.noteIndex)
     if(d.lab)openLab(d.lab)
     if(d.hour!==undefined)clock.select(+d.hour)
     if(d.term!==undefined)almanac.term(+d.term)
     if(d.tour!==undefined)almanac.tour(+d.tour)
     if(d.life!==undefined)almanac.life(+d.life)
     if(b.id==='nowClock')clock.now()
     if(b.id==='compareFromList')clock.compare()
     if(key==='trail')updateTrail(b,show,explore,openConcept)
   }
 }
 const almanac=createAlmanac({openAnatomy,show,creator})
 const reader=createReader({show,go,showPoint,clip,openLinks})
 const clock=clockView(go,show,clip,reader,dialog)
 $('journeys').onclick=()=>show()
 return {show,reader,clock,almanac,mountain,get active(){return mountain.active},leave(){almanac.leave();if(!clock.changing){clock.leave();reader.leave()}}}
}
