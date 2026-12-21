import {studyText} from './studyLanguages.js'
import {enabledPacks,packageKey} from './extensionPacks.js'
import {translationBase,easyEnglish,lockedPhrases} from './phrases.js'
import {traditional,easyTraditional,guideText} from './guideLanguages.js'
const $=id=>document.getElementById(id)
const languageKey='guanluo.language.v1'
const keys=new Map(Object.entries(translationBase).map(([k,[s]])=>[s,k]))
const fixed=new Set(lockedPhrases)
const studyFields='#bodyRelation,#sheetGrip span,.studyTabs b,.studyTabs button,.studyPanel :is(h3,h4,button,summary,.note,.phaseMenu a,.phaseMenu .sliceBox b,.partIds p):not(#valveExplanation),#studyQuick button:not([data-for=studySolo]),#headline,#subline,#sectionName'
const visibleFields=[
 studyFields,'#guideVoice','#closeViews button',
 '.brand span','#shuffle','.curious .sectionHead h2','#stories button','#models','#openPocket','#teacherBtn','#examples','#shareScene span','#layerBtn','#rhythmFocus span','.safety','.headTools .stamp','#todayTopic small','#hint','#hint span','#pins [data-region] span',
 '#home','#topics','#journeys','#saved','#terms','#openEasy','#openCreator','#startAsk','#beginWalk','#tourHome','#handPreview',
 '#findAtlas span','#myAtlas','#regionList summary','#regionList button span','#expertTopics button','.homeChoices [data-mode]',
 '#nav button','#journeyTabs button','#dialogTitle','#easyView button','.skyTitle b','.atlasMeters span','#atlasProgress h3',
 '#source','#playPlan','#planCard button','#flyVoice','#flyStops button','#flyToggle','#flyExit','#flyFar','#flyEvidence','#flySave','#flyReset','#flyShare',
 '#creatorPage :is(button,label,legend,summary,.makerTools small,.makerTabs strong)','#creatorPage>p:not(#workCompatibility)','#packsPage :is(button,label)','#projectPause','#projectSound','#saveScene',
 '.welcome>small','#beginWalk span','#resumeVisit','#compareVisit','.observationEntry button','#walkPanel button','#walkStatus','#projectPrev','#projectNext','#projectStop',
 '#pocket .dialogHead :is(h2,button)','#pocket .pocketControls button','#pocketForm button',
 '#turnAsk','#turnMic','#turnEvidence summary','#turnForm button','#sceneHeading','.shareControls button','#importScene summary','#openScene button',
 '#saveMedia','#mediaProof summary','#seriesOptions summary','#seriesOptions>p'
].join(',')
let current='zh-CN',extra={},observer
const originals=new WeakMap()
export const currentLanguage=()=>current
export function phrase(key){
 const words=translationBase[key]
 if(!words)return ''
 if(current==='en')return words[1]
 return !fixed.has(key)&&Object.hasOwn(extra,key)&&extra[key]||(current==='zh-Hant'&&traditional[key])||words[0]
}
export function easyCaption(s,i){
 const row=(current==='en'?easyEnglish:current==='zh-Hant'?easyTraditional:null)?.[i]
 if(!row)return s
 const [title,text]=row
 return {...s,title,text}
}
function remember(element,text,translated){
 if(element.textContent!==translated)element.textContent=translated
 originals.set(element,{text,translated})
}
const attrs=new WeakMap()
function translateAttrs(el,localize=studyText){
 for(const name of ['aria-label','title']){
   if(!el.hasAttribute(name))continue
   const fields=attrs.get(el)||{}
   const previous=fields[name],text=el.getAttribute(name)
   const raw=previous?.shown===text?previous.raw:text
   const shown=localize(raw,current)
   if(text!==shown)el.setAttribute(name,shown)
   fields[name]={raw,shown}
   attrs.set(el,fields)
 }
}
function translate(el){
 const study=el.matches(studyFields)&&(!['headline','subline','sectionName'].includes(el.id)||!!document.querySelector('.studyPanel'))
 if(study)translateAttrs(el)
 for(const text of el.childNodes){
   if(text.nodeType!==Node.TEXT_NODE)continue
   const memo=originals.get(text)
   const before=memo?.translated===text.data?memo.text:text.data
   const key=keys.get(before.trim())
   if(!key&&!memo&&current==='zh-CN')continue
   const value=study?studyText(before.trim(),current):key?phrase(key):guideText(before.trim(),current)
   if(value!==before.trim()||memo)remember(text,before,before.replace(before.trim(),()=>value))
 }
}
export const label=text=>guideText(text,current)
const ariaOriginal=new WeakMap()
export function translateObservation(panel){
 // No observation values, user-entered text or confirmation dialogs are in this list.
 for(const el of panel.querySelectorAll(':scope>h2,:scope>p,:scope>small,:scope>header button,:scope>nav button[data-do],#quiz summary')){
   for(const text of el.childNodes){
     if(text.nodeType!==Node.TEXT_NODE)continue
     const memo=originals.get(text)
     const raw=memo?.translated===text.data?memo.text:text.data
     remember(text,raw,label(raw))
   }
 }
}
function welcomeText(){
 const desc=document.querySelector('.welcome>p')
 if(!desc)return
 const basic=$('expertTopics').hidden
 const html=current==='en'?(basic?'Read a line from the Lingshu. Turn the model and trace two paths in four steps.':'Explore structures and connections. Pending professional review.'):
 current==='zh-Hant'?(basic?'跟著《靈樞》讀一句，轉動人體看兩條線。<br>第一次來，試試四步漫遊。':'按結構、關係或推演路徑瀏覽。<br>科普內容待專業複核。'):
 basic?'跟着《灵枢》读一句，转动人体看两条线。<br>第一次来，试试四步漫游。':'按结构、关系或推演路径浏览。<br>科普内容待专业复核。'
 if(desc.innerHTML!==html)desc.innerHTML=html
}
function update(){
 observer?.disconnect()
 document.documentElement.lang=current
 for(const el of document.querySelectorAll(visibleFields))translate(el)
 for(const el of document.querySelectorAll('#studyQuick,.studyTabs,.studyPanel .tissues[aria-label]'))translateAttrs(el)
 const en=current==='en',hant=current==='zh-Hant'
 const caption=document.querySelector('.welcome h2')
 if(caption)caption.innerHTML=en?'Chinese medicine<br> and its culture':hant?'觀察中醫的<br>文化脈絡':'观察中医的<br>文化脉络'
 welcomeText()
 for(const el of document.querySelectorAll('#rhythmFocus,#airToggle,#beatToggle,#slowPulse'))translateAttrs(el,guideText)
 for(const el of document.querySelectorAll('#query,#inkToggle,#findAtlas,#closeViews,#closeShare,#sceneURL,#shareQR,#saveScene,#projectSeek,#walkPanel,#easyView,.homeChoices [role=group],.observationEntry')){
   const raw=ariaOriginal.get(el)||el.getAttribute('aria-label')
   if(raw){ariaOriginal.set(el,raw);el.setAttribute('aria-label',label(raw))}
 }
 $('projectTitle').title=label('逐镜讲稿与出处')
 $('query').placeholder=en?'Enter a name or a scene command…':hant?'輸入穴名或提問…':'输入穴名或提问…'
 $('localeSwitch').textContent=en?'EN / 中文':hant?'繁體 / EN':current==='zh-CN'?'中文 / EN':current+' / 中文'
 document.dispatchEvent(new Event('guanluo:language'))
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
     if(changes.some(c=>c.target.id==='content')){
       for(const el of document.querySelectorAll('.studyTabs,.studyPanel .tissues[aria-label]'))translateAttrs(el)
     }
     if(changes.some(c=>c.target.matches?.('.welcome>p')))welcomeText()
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
 current=language||['en','zh-Hant'].includes(choice)?choice:'zh-CN'
 update()
}
export function setupLanguages(dialog){
 $('localeSwitch').onclick=()=>{
   dialog('界面语言 · Language',`<section id="languagePage">
    <p>简体、繁体和英文均可离线使用。涵盖主要入口、四步漫游、八站极简导览、五组精细观察、部分分享操作、常用画面指令、分镜字幕与讲稿。听写需对应的本机语言包。没有本机音色时显示字幕。保留原始出处和部件编号，译文待复核。</p>
    <p lang="en">English covers navigation, the four-step tour, all eight Simple stops and some observation and sharing controls. Detail views, scene commands, catalogue captions and transcripts are translated. Dictation requires a matching on-device language pack. Playback uses local voices only, with captions as a fallback. Source titles and quotations stay in the original language. For education only. Pending review.</p>
    <div class="links"></div><p role="status"></p></section>`)
   const list=$('languagePage').querySelector('.links')
   const choices=new Map([['zh-CN','简体中文'],['zh-Hant','繁體中文'],['en','English']])
   for(const p of enabledPacks().filter(p=>p.kind==='locale')){
     const code=p.data.language
     choices.set(code,(code==='zh-Hant'?'繁體中文':code)+' · '+p.title)
   }
   for(const [id,label] of choices){
     const b=document.createElement('button')
     b.textContent=label;b.lang=id;b.dataset.locale=id;b.setAttribute('aria-pressed',String(id===current))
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
