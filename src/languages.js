import {enabledPacks,packageKey} from './extensionPacks.js'
import {translationBase,easyEnglish} from './phrases.js'
const $=id=>document.getElementById(id)
const languageKey='guanluo.language.v1'
const keys=new Map(Object.entries(translationBase).map(([k,[s]])=>[s,k]))
const fixed=new Set(['enable','disable','install','cancel','del','download','store','load','save','share','source','evidence','why'])
const visibleFields=[
 '.brand span','#shuffle','.curious .sectionHead h2','#stories button','#models','#openPocket','#teacherBtn','#examples','#shareScene span','#layerBtn','#rhythmFocus','#pins [data-region] span',
 '#home','#topics','#journeys','#saved','#terms','#openEasy','#openCreator','#startAsk','#beginWalk','#tourHome','#handPreview',
 '#findAtlas span','#myAtlas','#regionList summary','#regionList button span','#expertTopics button','.homeChoices [data-mode]',
 '#nav button','#journeyTabs button','#dialogTitle','#easyView button','.skyTitle b','.atlasMeters span','#atlasProgress h3',
 '#source','#playPlan','#planCard button','#flyVoice','#flyStops button','#flyToggle','#flyExit','#flyFar','#flyEvidence','#flySave','#flyReset','#flyShare',
 '#creatorPage :is(button,label,legend,summary)','#packsPage :is(button,label)','#projectPause','#projectSound','#saveScene'
].join(',')
let current='zh-CN',extra={},observer
const originals=new WeakMap()
export const currentLanguage=()=>current
export function phrase(key){
 const words=translationBase[key]
 if(!words)return ''
 if(current==='en')return words[1]
 return !fixed.has(key)&&extra[key]||words[0]
}
export function easyCaption(s,i){
 if(current!=='en')return s
 const [title,text]=easyEnglish[i]
 return {...s,title,text}
}
function remember(element,text,translated){
 if(element.textContent!==translated)element.textContent=translated
 originals.set(element,{text,translated})
}
function translate(el){
 for(const text of el.childNodes){
   if(text.nodeType!==Node.TEXT_NODE)continue
   const memo=originals.get(text)
   const before=memo?.translated===text.data?memo.text:text.data
   const key=keys.get(before.trim())
   if(!key)continue
   remember(text,before,before.replace(before.trim(),()=>phrase(key)))
 }
}
function update(){
 observer?.disconnect()
 document.documentElement.lang=current
 for(const el of document.querySelectorAll(visibleFields))translate(el)
 const en=current==='en'
 const caption=document.querySelector('.welcome h2')
 if(caption)caption.innerHTML=en?'Explore the <br>human body.':'从一束光，<br>读懂身体。'
 const desc=document.querySelector('.welcome>p')
 if(desc){
   if(en)desc.textContent='Drag to turn. Start with Simple for an eight-stop tour.'
   else if($('expertTopics').hidden)desc.innerHTML='点亮一个部位，拖动人体换个角度。<br>第一次来，试试四步漫游。'
   else desc.innerHTML='按结构、关系或推演路径浏览。<br>科普内容待专业复核。'
 }
 $('query').placeholder=en?'Enter a name or ask in Chinese…':'输入穴名或提问…'
 $('localeSwitch').textContent=en?'EN / 中文':current==='zh-CN'?'中文 / EN':current+' / 中文'
 if(current!=='zh-CN'){
   observer=new MutationObserver(changes=>{
     const touched=new Set()
     for(const change of changes){
       if(change.target.nodeType===1&&change.target.matches(visibleFields))touched.add(change.target)
       for(const el of change.addedNodes){
         if(el.nodeType!==1)continue
         if(el.matches(visibleFields))touched.add(el)
         if(el.childElementCount)for(const item of el.querySelectorAll(visibleFields))touched.add(item)
       }
     }
     for(const el of touched)translate(el)
     if(en&&changes.some(c=>c.target.matches?.('.welcome>p'))){
       const p=document.querySelector('.welcome>p'),msg='Drag to turn. Start with Simple for an eight-stop tour.'
       if(p&&p.textContent!==msg)p.textContent=msg
     }
   })
   observer.observe(document.body,{childList:true,subtree:true})
 }
}
export function refreshExtensions(){
 const packs=enabledPacks()
 const look=packs.filter(p=>p.kind==='palette').at(-1)
 const root=document.documentElement
 for(const [property,key] of [['--jade','accent'],['--amber','highlight']]){
   if(look&&root.dataset.art!=='ink')root.style.setProperty(property,look.data[key])
   else root.style.removeProperty(property)
 }
 let choice='zh-CN'
 try{choice=localStorage.getItem(languageKey)||choice}catch{}
 const language=packs.find(p=>p.kind==='locale'&&p.data.language===choice)
 extra=language?.data.strings||{}
 current=language?choice:choice==='en'?'en':'zh-CN'
 update()
}
export function setupLanguages(dialog){
 $('localeSwitch').onclick=()=>{
   dialog('界面语言 · Language',`<section id="languagePage">
    <p>英文覆盖主要入口、常用控件和八站极简导览。中文原典、详细课程、专业术语及朗读保留原文。扩展翻译中的空缺显示中文。</p>
    <p lang="en">English covers key controls and the eight-stop Simple tour. The detailed catalog, sources and audio remain in Chinese. This preview is pending review and is for education only.</p>
    <div class="links"></div><p role="status"></p></section>`)
   const list=$('languagePage').querySelector('.links')
   const choices=[['zh-CN','简体中文'],['en','English'],...enabledPacks().filter(p=>p.kind==='locale').map(p=>[p.data.language,p.title+' · '+p.data.language])]
   for(const [id,label] of choices){
     const b=document.createElement('button')
     b.textContent=label;b.dataset.locale=id;b.setAttribute('aria-pressed',String(id===current))
     b.onclick=()=>{
       try{localStorage.setItem(languageKey,id)}catch{$('languagePage').lastElementChild.textContent='浏览器禁用了本机偏好存储。';return}
       refreshExtensions();$('dialog').close()
     }
     list.append(b)
   }
 }
 new MutationObserver(refreshExtensions).observe(document.documentElement,{attributes:true,attributeFilter:['data-art']})
 window.addEventListener('storage',e=>{if(!e.key||[packageKey,languageKey].includes(e.key))refreshExtensions()})
 refreshExtensions()
}
