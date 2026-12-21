import {activeLanguage} from './studyLanguages.js'
import {readingLanguages,say} from './relationLanguage.js'
import {relationCard,cardPath} from './relationCard.js'
import {downloadText} from './storySheet.js'

// Preview and download use the same in-memory file. Closing the disclosure
// unloads its sandbox, stopping any timers. No iframe state enters the atlas.
export function setupRelationExport(policy){
 const $=id=>document.getElementById(id)
 const box=$('relationMaker'),save=$('relationFile'),note=$('relationHint')
 // Keep the idle atlas free of a blank frame. WebKit otherwise navigates
 // it to about:blank even when the entire share dialog is hidden.
 const view=$('relationTemplate').content.firstElementChild.cloneNode()
 let hash,lang,html,resolveTrial
 function reset(){
   view.remove()
   view.removeAttribute('srcdoc')
   html=null
   save.disabled=true
 }
 function close(){
   box.hidden=true;box.open=false
   hash=resolveTrial=null
   reset()
 }
 function refresh(){
   reset()
   if(!hash||!box.open)return
   try{
     html=relationCard(hash,lang,policy(),undefined,resolveTrial)
     view.srcdoc=html
     box.append(view)
     save.disabled=false
     note.textContent=say(lang,'文件含三种讲稿。默认语言为','All three languages are included. Starts in ')+readingLanguages.find(([id])=>id===lang)[1]+say(lang,'。只保存公开关系、资料与所选接收地址。',' · Public links, sources and the selected destination only.')
   }catch{
     note.textContent=say(lang,'图卡制作失败。仍可复制上方的图谱链接。','Card unavailable. You can still copy the atlas link.')
   }
 }
 box.ontoggle=()=>{
   refresh()
   // Marshal scrolling after attachment, once the disclosure has its final
   // height. A later animation frame can race a tap inside the new document.
   if(box.open&&hash)box.scrollIntoView({block:'start',behavior:'instant'})
 }
 save.onclick=()=>{if(html)downloadText(resolveTrial?'观络-本机试读-待复核.html':'观络-动态关系卡.html',html,'text/html')}
 function open(token,options){
   close()
   const path=cardPath(token,options?.resolveTrial)
   if(!path)return
   if(path.trial)resolveTrial=options.resolveTrial
   hash=token
   lang=options?.language||activeLanguage()
   if(!readingLanguages.some(([id])=>lang===id))lang='zh-CN'
   $('relationSummary').textContent=resolveTrial?say(lang,'本机试读卡 · 未公开','Local trial card · Unpublished'):
     say(lang,'动态关系卡 · 离线阅读','Interactive relationship card · Offline')
   save.textContent=say(lang,'保存 HTML 图卡','Save HTML card')
   view.title=say(lang,'动态关系卡预览','Interactive card preview')
   box.hidden=false
   if(options?.preview)box.open=true
 }
 return {open,close,refresh}
}
