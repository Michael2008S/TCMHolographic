const $=id=>document.getElementById(id)
export const regions=[
 ['face','头面','眼眶与颅骨',5,[.055,.708,.09],false,'M9 21v-3H6v-4H3l3-5a7 7 0 1 1 12 6v6M9 9h2M17 7c-3-4-7-2-7-2'],
 ['chest','胸腔','肺与气道',4,[-.091,.432,.105],true,'M11 3v6L7 13m6-10v6l4 4M9 7C6 7 2 14 2 19c0 3 8 0 8-2v-5m5-5c3 0 7 7 7 12 0 3-8 0-8-2v-5'],
 ['abdomen','腹部','肝胆与消化器官',10,[.06,.222,.112],false,'M6 4Q2 12 6 20H18Q22 12 18 4M9 10H15M10 14H14'],
 ['hand','手部','手骨与肌肉',7,[.55,.027,.035],false,'M6 12V6a1.4 1.4 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7c0 9-9 8-11 5l-5-6q0-3 4 0Z'],
 ['foot','足部','足骨与肌肉',8,[-.193,-.737,.035],true,'M11 2c1 6 0 10-6 13l-2 1c-2 2-1 4 2 4h4l5-2c3-1 8 2 7-3S17 9 18 2M16 13l1 1']
]
// Each introduction opens the same underlying model and evidence as its topic.
export const stories=[
 ['lu','肺经一路经过哪里？','先看胸前，再顺着手臂找到拇指。点击下方播放键，跟着亮点看肺经的体表路线。','LU'],
 ['hands','手指是怎样连到手腕的？','放大手部，试着单独显示手骨，从指尖往回看掌骨和腕骨。','hand'],
 ['routes','人体上的彩线代表什么？','每种颜色代表一条传统经脉。可以挑一条单看，也可以依次播放十二条路线。彩线是传统理论示意。','all'],
 ['breath','气道和两侧的肺怎么相连？','顺着气道向下，看它怎样分向左右两侧。这里的肺轮廓是估算示意。','chest'],
 ['feet','脚趾和脚跟之间有什么？','切换足骨和足内肌，旋转到脚底，观察两层结构如何重叠。','foot'],
 ['middle','任脉和督脉有什么区别？','模型把任脉画在身体前方正中，把督脉画在背面正中。转到背面，比较两条线。','central'],
 ['eyes','眼睛周围有哪些结构？','试着切换眼外肌群、眶周神经和颅面骨，看看它们和眼球的相对位置。','face'],
 ['heart','心脏和肺离得近吗？','心脏在两侧肺之间。旋转胸部，同时观察三者的位置。',['lungs','heart','airway']],
 ['arm','哪条经脉从小指走向头面？','跟随手太阳小肠经的体表路线，从小指沿手臂走到肩部，再到头面。','SI'],
 ['qi','中医说的「宣发」怎么理解？','可以先把它想象成向外舒展。动画表达的是中医对肺功能的描述，箭头没有对应的实体管道。','spread']
]
export function exploration({go,dissect,selected,icon,refresh}){
 const nav=$('nav'),trigger=$('topics'),panel=$('discover')
 function menu(show){
   nav.hidden=!show
   trigger.setAttribute('aria-expanded',String(show))
 }
 trigger.onclick=()=>menu(nav.hidden)
 document.addEventListener('click',e=>{if(!trigger.contains(e.target))menu(false)})
 document.addEventListener('keydown',e=>{
   if(!nav.hidden&&e.key==='Escape'){menu(false);trigger.focus()}
 })
 nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))menu(false)})
 $('pins').innerHTML=regions.map(([id,name,,,pos,west])=>
   `<button data-region="${id}" data-xyz="${pos}" data-west="${west}" aria-label="观察${name}"><span>${name}</span></button>`).join('')
 panel.innerHTML=`<div class="welcome"><small>观络　/　身体地图</small><button id="resumeVisit" hidden></button><h2>从一束光，<br>读懂身体。</h2>
 <p>点选发光的部位，旋转、放大，看一看身体里面。</p>
 <button id="handPreview" aria-haspopup="dialog"><span>${icon('play',17)} 一条肺经，为何画到两指？</span><small>30 秒</small></button>
 <button id="tourHome">${icon('play',17)} 跟着光点走遍十二经脉</button>
 <button id="beginWalk" hidden>跟我试一次 ${icon('right',14)}</button>
 <details id="regionList"><summary>按部位查找</summary>
 <div class="regions">${regions.map(([id,name,sub,,,,path])=>`<button data-region="${id}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg><span>${name}<small>${sub}</small></span></button>`).join('')}</div>
 </details></div>
 <div class="curious"><div class="sectionHead"><h2>好奇一问</h2><button id="shuffle">${icon('rotate',16)} 换一组</button></div><div id="stories"></div></div>`
 let offset=0
 function list(){
   $('stories').innerHTML=[0,1,2].map(n=>{
     const [id,title]=stories[(offset+n)%stories.length]
     return `<button data-story="${id}">${title}${icon('right',15)}</button>`
   }).join('')
 }
 list()
 $('shuffle').onclick=()=>{offset=(offset+3)%stories.length;list()}
 $('tourHome').onclick=()=>{go('all');$('tour').click()}
 function visit(target){
   const region=regions.find(r=>r[0]===target)
   if(region)dissect(selected(region[3]),region[0])
   else if(Array.isArray(target))dissect(target)
   else go(target)
 }
 function story(id){
   const item=stories.find(s=>s[0]===id)
   if(!item)return
   visit(item[3])
   $('insight').innerHTML=`<strong>${item[1]}</strong><p>${item[2]}</p>`
   $('insight').hidden=false
   $('insight').dispatchEvent(new CustomEvent('visit',{detail:id}))
 }
 document.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(b?.dataset.region)visit(b.dataset.region)
   if(b?.dataset.story)story(b.dataset.story)
 })
 function leave(){
   document.body.classList.remove('home')
   $('home').removeAttribute('aria-current')
   $('insight').hidden=true
 }
 function home(){
   go('all')
   $('regionList').open=false
   $('info').scrollTop=0
   document.body.classList.add('home')
   $('home').setAttribute('aria-current','page')
   $('headline').textContent='身体探索'
   $('eyebrow').textContent='BODY ATLAS'
   $('subline').innerHTML='<i></i>肺经体表段 · 传统示意'
   refresh()
 }
 $('home').onclick=$('brand').onclick=home
 return {home,leave,story}
}
