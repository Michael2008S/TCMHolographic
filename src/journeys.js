import {trailPage,updateTrail} from './trail.js'
import {clockPage,clockView} from './hours.js'
import {landscape} from './landscape.js'
import {lessons} from './cases.js'
import {channels} from './routes.js'
const $=id=>document.getElementById(id)
// Short excerpts, not reconstructions of the missing deep meridian paths.
export const classics=[
 ['LU','循魚際，出大指之端','看掌侧，再沿主线找到拇指。',9],
 ['LI','出合谷兩骨之間','放大手背，对照图谱中的合谷。',3],
 ['ST','下循鼻外','从面部观察鼻旁的体表段。',2],
 ['SP','起於大指之端','从足部观察大趾一端。',0],
 ['HT','下出腋下','看腋下附近的体表段。',0],
 ['SI','起於小指之端','从手的小指看起。',0],
 ['BL','起於目內眥','观察眼角这一端。',0],
 ['KI','斜走足心','转到脚底，对照足心附近。',0],
 ['PC','入肘中','在肘部观察这段走向。',2],
 ['TE','上出兩指之間','在手背观察指间的走向。',1],
 ['GB','起於目銳眥','对照外眼角附近。',0],
 ['LR','上循足跗上廉','沿足背往上看。',2]
]
const ref='https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/'
export function journeys({dialog,go,showPoint,stars,explore,openConcept,openLab,inside,illustrate}){
 const panel=$('reading'),mountain=landscape()
 const tabs={classic:'古籍对读',lab:'病机沙盘',clock:'十二时辰',land:'内经图',trail:'探索地图',inside:'人体内部',illustrate:'阴阳气血五行'}
 function show(key='classic'){
   const menu=Object.entries(tabs).map(([id,title])=>`<button data-journey="${id}" aria-pressed="${id===key}">${title}</button>`).join('')
   let html=''
   if(key==='classic'){
     html=`<h3>《灵枢》经脉第十</h3><p>选一句，看它提到的身体部位。镜头采用附近的体表标注作参照，古籍原文与现代穴位编号不逐字对应。</p>
     <div id="verses">${classics.map(([code,line],i)=>`<button data-verse="${i}"><small>${channels[code].name}</small><b>${line}</b></button>`).join('')}</div>
     <p>节选据<a href="${ref}" target="_blank" rel="noreferrer">《灵枢·经脉》原文</a>，保留繁体，标点随整理本。模型及对读文字待复核。</p>`
   }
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
     if(d.verse!==undefined)read(+d.verse)
     if(d.lab)openLab(d.lab)
     if(d.hour!==undefined)clock.select(+d.hour)
     if(b.id==='nowClock')clock.now()
     if(key==='trail')updateTrail(b,show,explore,openConcept)
   }
 }
 function read(i){
   const [id,line,hint,n]=classics[i]
   showPoint(id,n)
   panel.hidden=false
   panel.innerHTML=`<small>灵枢 · 经脉第十　${i+1} / 12</small><h3>${line}</h3><p>${hint} 体表点位仅供对读。</p><div>
   <button id="allVerses">原文目录</button><button id="nextVerse">下一句 →</button><button id="endReading">收起</button></div>`
   $('nextVerse').onclick=()=>read((i+1)%classics.length)
   $('allVerses').onclick=()=>show()
   $('endReading').onclick=()=>{panel.hidden=true}
 }
 const clock=clockView(go,show)
 $('journeys').onclick=()=>show()
 return {get active(){return mountain.active},leave(){clock.leave();panel.hidden=true}}
}
