import {activeLanguage} from './studyLanguages.js'
import {resultLabel,searchText} from './atlasNames.js'
import {findEntries,sections} from './atlasIndex.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const marks={人体:'layers',经脉:'meridian',穴位:'meridian',漫游:'play',方药:'leaf',知识:'sparkle'}
export function setupFinder({pause,openEntry}){
 const dialog=$('finder'),input=$('findInput'),list=$('findList'),tabs=$('findTabs')
 let index=-1,section='全部',matches=[]
 const clear=$('findClear')
 const choose=i=>{
   const entry=matches[i]
   if(!entry)return
   dialog.close()
   openEntry(entry)
 }
 function select(i,scroll=true){
   list.children[index]?.setAttribute('aria-selected','false')
   index=Math.min(matches.length-1,Math.max(0,i))
   const row=list.children[index]
   if(!row){input.removeAttribute('aria-activedescendant');return}
   row.setAttribute('aria-selected','true')
   input.setAttribute('aria-activedescendant',row.id)
   if(scroll)row.scrollIntoView({block:'nearest'})
 }
 function render(){
   const lang=activeLanguage(),label=s=>searchText(s,lang)
   input.placeholder=label('部位、编号或两项，如 LU7 LU8')
   dialog.lang=lang
   $('findTitle').textContent=label('搜索图谱')
   dialog.querySelector('.findFoot span').textContent=label('离线可用 · 搜索词不保存')
   dialog.querySelector('.findFoot span+span').textContent=label('↑ ↓ 选择　回车打开')
   $('closeFinder').textContent=label('关闭')
   for(const [el,name] of [[input,'搜索图谱'],[clear,'清空搜索'],[$('closeFinder'),'关闭搜索'],[tabs,'筛选内容'],[list,'搜索结果']])el.setAttribute('aria-label',label(name))
   const result=findEntries(input.value,section)
   clear.hidden=!input.value
   matches=result.matches
   const empty=!input.value.trim()&&section==='全部'
   for(const b of tabs.children){
     b.setAttribute('aria-pressed',String(b.dataset.section===section))
     b.textContent=label(b.dataset.section)
   }
   const message=empty?'可以从这里开始':matches.length?section+' · '+matches.length+' 项':
     result.blocked?'这里只查科普内容，不提供诊断、取穴或用药建议。':
     result.issue?result.issue:section!=='全部'?'本类未找到，试试切回「全部」。':'未找到。试试“心跳”“手腕”或“LU7”。'
   $('findCount').textContent=!empty&&matches.length&&lang==='en'?label(section)+' · '+matches.length+' results':label(message)
   list.replaceChildren(...matches.map((entry,i)=>{
     const [title,detail]=resultLabel(entry,lang),{section}=entry
     const row=document.createElement('div')
     row.id='findOption'+i
     row.dataset.result=i
     row.dataset.kind=entry.kind
     row.setAttribute('role','option')
     row.setAttribute('aria-selected','false')
     row.innerHTML='<i>'+icon(marks[section],18)+'</i><span><strong></strong><small></small></span><em></em>'+icon('right',14)
     row.querySelector('strong').textContent=title
     row.querySelector('small').textContent=detail
     row.querySelector('em').textContent=label(section)
     return row
   }))
   list.scrollTop=0
   if(matches.length>1&&matches[0].choose){
     index=-1
     input.removeAttribute('aria-activedescendant')
     $('findCount').textContent+=lang==='en'?' · Choose a result':lang==='zh-Hant'?' · 請選擇一項':' · 请选择一项'
   }else select(0,false)
 }
 for(const title of sections){
   const b=document.createElement('button')
   b.dataset.section=title
   b.textContent=title
   b.onclick=()=>{section=title;render()}
   tabs.append(b)
 }
 list.onclick=e=>{
   const option=e.target.closest('[data-result]')
   if(option)choose(+option.dataset.result)
 }
 input.oninput=render
 input.onkeydown=e=>{
   if(e.isComposing||e.keyCode===229)return
   if(e.key==='Enter'){e.preventDefault();choose(index);return}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault()
     select(index+(e.key==='ArrowDown'?1:-1))
   }
 }
 clear.onclick=()=>{input.value='';render();input.focus()}
 $('closeFinder').onclick=()=>dialog.close()
 dialog.onclick=e=>{
   if(e.target!==dialog)return
   const box=dialog.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
 }
 dialog.onclose=()=>{
   if(dialog.open)return
   input.value='';matches=[];list.replaceChildren()
   window.visualViewport?.removeEventListener('resize',fit)
   window.visualViewport?.removeEventListener('scroll',fit)
 }
 function fit(){
   // The soft keyboard can obscure a centered dialog on mobile Safari.
   const viewport=window.visualViewport
   if(!viewport)return
   dialog.classList.toggle('compact',viewport.height<325)
   dialog.classList.toggle('shortest',viewport.height<172)
   dialog.style.setProperty('--visible-height',viewport.height+'px')
   dialog.style.setProperty('--screen-top',viewport.offsetTop+'px')
 }
 function open(){
   if(document.querySelector('dialog[open]')||!$('proposeBar').hidden||document.body.matches('.projecting,.focusViewer'))return
   pause()
   section='全部';input.value=''
   render();fit()
   window.visualViewport?.addEventListener('resize',fit)
   window.visualViewport?.addEventListener('scroll',fit)
   dialog.showModal()
   input.focus({preventScroll:true})
 }
 document.addEventListener('guanluo:language',()=>{if(dialog.open)render()})
 $('findAtlas').onclick=open
 document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.shiftKey||
     e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return
   const mod=e.ctrlKey||e.metaKey
   if((mod&&e.key.toLowerCase()==='k')||(!mod&&e.key==='/')){
     if(!$('findAtlas').getClientRects().length)return
     e.preventDefault();open()
   }
 })
}
