import {word as w,hourWords,readingWords,scienceWords} from './timeWords.js'
// Reading order only. These topics have no time, channel, diagnostic score or peak.
const sleep={name:'NHLBI · 睡眠与生物钟',url:'https://www.nhlbi.nih.gov/health/sleep-deprivation/body-clock'}
const rhythm={name:'NIGMS · 昼夜节律',url:'https://nigms.nih.gov/education/Pages/Circadian-Rhythms'}
export const circadian=[
 ['一天有多长','许多身心活动会以大约一天为周期重复。研究者把这种接近 24 小时的变化称为昼夜节律。',rhythm],
 ['光是怎样的信号','眼睛接收环境光，向脑内传递昼夜信息。外界的明暗变化能帮助体内的钟与环境对时。',sleep],
 ['醒来前的准备','以白天活动、夜间睡眠的作息为例，清晨皮质醇的变化与身体为清醒做准备有关。每个人的时间会不同。',sleep],
 ['体温也有节奏','体温也会随着昼夜发生变化。观察这种节律需要一段时间的记录，单次读数无法画出全天变化。',rhythm],
 ['困意还与什么有关','除了生物钟，连续清醒的时长也会影响困意。醒得越久，睡眠压力通常越大，睡眠会让它减轻。',sleep],
 ['醒着时的积累','腺苷是参与睡眠压力的一种物质。人在清醒时，脑内腺苷会逐渐积累。',sleep],
 ['时区改变之后','跨越多个时区后，当地的昼夜与原先的作息可能暂时错开。这有助于理解为什么有人会经历时差反应。',rhythm],
 ['生活在不同班次','夜班可能让工作时间与原本的睡眠节奏错开。即使读到同一个钟点，不同人的清醒状态也可能不同。',rhythm],
 ['入夜的信号','在通常的明暗周期里，天色转暗有助于褪黑素的分泌。这个信号参与身体为睡眠做准备的过程。',sleep],
 ['灯光与夜晚','夜间明亮的人造光可能干扰褪黑素的分泌节奏。仅凭当地钟点，无法判断一个人实际接触了多少光。',sleep],
 ['睡眠并非只有一只钟','入睡时间同时受睡眠压力和生物钟影响。即使都是午夜，刚睡醒和已清醒很久的人也会有不同体验。',sleep],
 ['年龄与睡眠时间','许多青少年的褪黑素节律比儿童更晚，入睡和起床的偏好也可能随之推迟。个体之间存在差异。',sleep]
].map(([title,text,source])=>({title,text,source}))

// Change the reading without moving the 3D scene behind the dialog. Only the
// explicit return action navigates. Closing the dialog preserves the old time.
export function compareClocks({dialog,hours,minute,moment,reading,source,open}){
 const $=id=>document.getElementById(id)
 dialog(w('时辰与昼夜节律','Hours and circadian rhythms'),`<section id="timeCompare">
  <div class="periodBar" aria-label="${w('选择时辰','Period')}">${hours.map((h,i)=>`<button data-compare-hour="${i}">${hourWords(h).label}</button>`).join('')}</div>
  <p class="separation">${w("每个时辰配一则节律科普，仅作阅读顺序。两栏没有一一对应关系。","Each hour opens a separate science note for reading. The two columns do not describe matching events.")}</p>
  <div id="dualColumns" aria-live="polite"></div>
  <button id="goCompare" class="almanacAction"></button>
  <small>${w("内容待复核 · 不能据此推断健康状况、器官活动高峰或用药时间。","Pending review. Do not infer health status, organ activity peaks or medicine schedules.")}</small>
 </section>`)
 const initial=moment(minute)
 function select(i){
   const item=hourWords(hours[i]),entry=readingWords(reading(item.id)),card=scienceWords(circadian[i],i)
   for(const b of $('timeCompare').querySelectorAll('[data-compare-hour]'))b.setAttribute('aria-pressed',+b.dataset.compareHour===i)
   $('dualColumns').innerHTML=`<section class="traditional">
    <small>${w("传统文化 · 时辰配属","Traditional hour assignment")}</small>
    <h3>${item.label} · ${item.name}</h3>
    <b>${item.span}</b>
    <blockquote lang="zh-Hant">${entry.line}</blockquote>
    <p>${entry.plain}</p>
    <footer><a href="${entry.url}" target="_blank" rel="noreferrer">${w("《灵枢》循行摘句 ↗","Lingshu passage ↗")}</a>
    <a href="${source}" target="_blank" rel="noreferrer">${w("时辰配属出处 ↗","Hour source ↗")}</a></footer>
   </section>
   <section class="modern">
    <small>${w("现代科学 · 昼夜节律","Science · Circadian rhythms")}</small>
    <h3>${card.title}</h3>
    <p>${card.text}</p>
    <footer><a href="${card.source.url}" target="_blank" rel="noreferrer">${card.source.name} ↗</a></footer>
   </section>`
   $('goCompare').textContent=w('在图谱查看','View ')+item.label+' · '+item.name
   $('goCompare').onclick=()=>open(i===initial.index?initial.minute:item.start)
 }
 for(const b of $('timeCompare').querySelectorAll('[data-compare-hour]'))b.onclick=()=>select(+b.dataset.compareHour)
 select(initial.index)
}
