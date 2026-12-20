export function setupSheet(){
 const body=document.body,grip=document.getElementById('sheetGrip'),panel=grip.parentElement
 const touch=matchMedia('(any-pointer:coarse) and (max-width:1024px)')
 const wide=matchMedia('(orientation: landscape) and (min-width: 560px) and (max-height: 490px)')
 const enabled=()=>touch.matches&&!wide.matches&&!body.matches('.home,.focusViewer,.teaching')
 let drag,level=1
 const stops=()=>[48,Math.max(135,innerHeight-document.getElementById('viewer').getBoundingClientRect().bottom),innerHeight*.81]
 function snap(i){
  level=i
  panel.style.setProperty('--sheet',stops()[i]+'px')
  panel.dataset.level=String(i)
  grip.firstElementChild.textContent=['展开知识','上拉查看知识','下拉查看人体'][i]
  grip.setAttribute('aria-expanded',String(i>0))
  panel.scrollTop=0
 }
 function sync(){
  body.classList.toggle('hasSheet',enabled())
  if(enabled())snap(1)
 }
 // The AI dialogue changes the portrait viewer's height without changing
 // the window. Keep the middle stop beneath the model after it closes.
 const resize=new ResizeObserver(()=>{
   if(enabled()&&level===1&&!drag)panel.style.setProperty('--sheet',stops()[level]+'px')
 })
 resize.observe(document.getElementById('viewer'))
 const watch=new MutationObserver(()=>{if(enabled()!==body.classList.contains('hasSheet'))sync()})
 watch.observe(body,{attributes:true,attributeFilter:['class']})
 touch.addEventListener('change',sync)
 wide.addEventListener('change',sync)
 window.addEventListener('resize',()=>{if(enabled()&&!drag)snap(level)})
 grip.onpointerdown=e=>{
  if(!e.isPrimary)return
  drag={y:e.clientY,h:panel.offsetHeight}
  grip.setPointerCapture(e.pointerId)
  panel.classList.add('dragging')
 }
 grip.onpointermove=e=>{
  if(!drag)return
  const h=Math.min(stops()[2],Math.max(48,drag.h+drag.y-e.clientY))
  panel.style.setProperty('--sheet',h+'px')
 }
 grip.onpointerup=e=>{
  if(!drag)return
  const delta=drag.y-e.clientY
  drag=null
  panel.classList.remove('dragging')
  snap(Math.abs(delta)<8?(level===2?1:2):Math.max(0,Math.min(2,level+Math.sign(delta))))
 }
 grip.onpointercancel=()=>{drag=null;panel.classList.remove('dragging');snap(level)}
 // A touch already moves the sheet on pointerup. Its follow-up mouse click
 // can hit a different control at the old coordinates, especially with no motion.
 grip.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 grip.onclick=e=>{if(!e.detail&&!e.pointerType)snap(level===2?1:2)}
 panel.addEventListener('focusin',e=>{if(enabled()&&e.target.matches('input[type=search]'))snap(2)})
 sync()
 return {open(){if(enabled()){sync();snap(2)}},reset(){if(enabled())sync()}}
}
