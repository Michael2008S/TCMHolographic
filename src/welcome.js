const $=id=>document.getElementById(id)
const preference='guanluo.viewMode.v1'
const topics=[['anatomy','人体解剖'],['graph','知识图谱'],['formula','方剂配伍'],['pathways','症状推演']]
const glossary=[
 ['经脉','传统理论中的循行路线。图中用彩线和光点标出阅读顺序，不代表可见的血管或神经。','all','看经脉路线'],
 ['穴位','图谱把传统穴名标在模型上。编号便于查找，位置待复核，不能用来指导针刺。','LU','看肺经上的穴名'],
 ['透视','调低体表的不透明度，就可以同时观察皮肤和内部结构。不同模型的相对位置是配准示意。','anatomy','看人体分层'],
 ['归经','这里记录中医文献怎样把药物与经脉联系起来。图中高亮只表示这一分类，不说明药物在人体内的去向。','herb','看归经示意'],
 ['病机','传统理论对现象之间联系的解释。图谱并列展示可能的推演路径，不能据此自行诊断。','pathways','看多条路径'],
 ['待审','条目、位置或演示尚未完成专业复核。进入专题可以查阅依据，原文、讲解和动画需分别理解。']
]
export function welcomePanel(regions,icon){
 return `<div class="welcome">
 <small>观络　/　身体地图</small>
 <h2>从一束光，<br>读懂身体。</h2>
 <p></p>
 <div class="entryActions">
   <details id="regionList"><summary>${icon('focus',18)}探索人体</summary>
   <div class="regions">${regions.map(([id,name,sub,,,,path])=>`<button data-region="${id}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${name}<small>${sub}</small></span></button>`).join('')}</div></details>
   <button id="beginWalk" hidden>${icon('meridian',18)}跟我漫游<span>初次探索 · 4 步 ${icon('arrow',16)}</span></button>
   <button id="startAsk" aria-haspopup="dialog" title="本机图谱问答，生成模型可选">${icon('sparkle',17)}问问 AI</button>
 </div>
 <button id="resumeVisit" hidden></button>
 <div id="expertTopics" hidden>${topics.map(([id,name])=>`<button data-topic="${id}">${name}${icon('right',14)}</button>`).join('')}</div>
 <div class="miniDemos"><button id="handPreview" aria-label="30 秒短片，肺经为什么画到两指" aria-haspopup="dialog">${icon('play',13)}手部特写 · 30 秒</button>
 <button id="tourHome">${icon('play',13)}十二经巡览</button></div>
 <div class="homeChoices"><div role="group" aria-label="首页视图"><button data-mode="public" aria-pressed="true">大众</button><button data-mode="expert" aria-pressed="false">专业</button></div>
 <button id="terms" aria-haspopup="dialog">${icon('book',16)}术语小辞典</button></div>
 </div>`
}

export function bindWelcome(){
 const list=$('regionList'),choices=document.querySelector('.homeChoices')
 $('startAsk').onclick=()=>$('openPocket').click()
 function mode(next){
   const expert=next==='expert'
   $('expertTopics').hidden=!expert
   for(const button of choices.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===(expert?'expert':'public')))
   document.querySelector('#discover .welcome>p').innerHTML=expert?'按结构、关系或推演路径浏览。<br>科普内容待专业复核。':'点亮一个部位，拖动人体换个角度。<br>第一次来，试试四步漫游。'
 }
 try{mode(localStorage.getItem(preference))}catch{mode('public')}
 for(const b of choices.querySelectorAll('[data-mode]'))b.onclick=()=>{
   mode(b.dataset.mode)
   try{localStorage.setItem(preference,b.dataset.mode)}catch{}
 }
 list.addEventListener('toggle',()=>{
   if(list.open&&!matchMedia('(min-width:1160px) and (min-height:695px)').matches){
     list.scrollIntoView({block:'nearest'})
   }
 })
 const dialog=$('glossary')
 dialog.querySelector('dl').innerHTML=glossary.map(([term,text,id,link])=>`<dt>${term}${id?`<button data-topic="${id}">${link} ↗</button>`:''}</dt><dd>${text}</dd>`).join('')
 $('terms').onclick=()=>{dialog.showModal();dialog.scrollTop=0}
 $('closeTerms').onclick=()=>dialog.close()
 for(const b of document.querySelectorAll('#expertTopics button,#glossary [data-topic]'))b.onclick=()=>{
   if(dialog.open)dialog.close()
   document.querySelector('#nav [data-go="'+b.dataset.topic+'"]')?.click()
 }
 document.addEventListener('click',e=>{if(list.open&&!list.contains(e.target))list.open=false})
 document.addEventListener('keydown',e=>{
   if(list.open&&e.key==='Escape'){
     list.open=false
     list.querySelector('summary').focus()
   }
 })
}
