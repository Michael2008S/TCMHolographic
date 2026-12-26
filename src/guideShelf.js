// Separate from creator works. Persist only locally verified catalogue codes,
// never raw tasks, answers, usage history, provider settings or generated HTML.
import {importGuide,prepareDelivery,deliveryPreview} from './guideDelivery.js'

export const guideShelfKey='guanluo.localGuides.v1'
const limit=30
function validTime(value){
 return Number.isSafeInteger(value)&&value>0&&value<8640000000000000
}
function read(storage){
 const raw=storage.getItem(guideShelfKey)
 if(raw===null)return []
 if(typeof raw!=='string'||raw.length>50000)throw Error('invalid')
 const items=JSON.parse(raw)
 if(!Array.isArray(items)||items.length>limit)throw Error('invalid')
 const ids=new Set()
 for(const item of items){
   if(!item||typeof item!=='object'||Object.keys(item).some(k=>!['id','code','parent','reviewed'].includes(k))||
      !validTime(item.id)||ids.has(item.id)||!item.code?.startsWith?.('#guide/')||
      item.parent!=null&&(!validTime(item.parent)||item.parent>=item.id)||
      item.reviewed!=null&&!validTime(item.reviewed))throw Error('invalid')
   ids.add(item.id)
   importGuide(item.code)
 }
 return items
}
export function guideShelf(storage,now=Date.now){
 const write=items=>storage.setItem(guideShelfKey,JSON.stringify(items))
 return {
   list:()=>read(storage),
   save(code,parent=null){
     if(!code?.startsWith('#guide/')||prepareDelivery(importGuide(code)).code!==code)throw Error('invalid')
     const items=read(storage)
     if(items.length>=limit)throw Error('full')
     if(parent!==null&&!items.some(r=>r.id===parent))throw Error('stale')
     const id=Math.max(now(),...items.map(r=>r.id+1))
     const item={id,code,parent,reviewed:null}
     write([item,...items])
     return item
   },
   update(item,action){
     const items=read(storage)
     const index=items.findIndex(r=>r.id===item.id&&r.code===item.code&&r.reviewed===item.reviewed)
     if(index<0)throw Error('stale')
     if(action==='remove')items.splice(index,1)
     else if(action==='review'||action==='revoke')items[index].reviewed=action==='review'?now():null
     else throw Error('invalid')
     write(items)
   }
 }
}

const labels={
 'zh-CN':['导览作品','保存当前版','打开','删除','确认删除','本机保存，最多 30 版。只保存核验过的导览编号。','还没有作品。先生成一份导览。','本机存储不可用或内容无效。原记录已保留。','已达 30 版，请先移除不再需要的版本。','已打开作品，分享前仍需确认。','记录已变更，请重新打开作品列表。'],
 'zh-Hant':['導覽作品','儲存當前版','開啟','刪除','確認刪除','本機儲存，最多 30 版。只儲存核驗過的導覽編號。','暫無作品。請先生成一份導覽。','本機儲存不可用或內容無效。已保留原記錄。','已達 30 版，請先移除不再需要的版本。','已開啟作品，分享前仍需確認。','記錄已變更，請重新開啟作品列表。'],
 en:['My tours','Save current','Open','Remove','Confirm removal','Up to 30 versions on this device. Only verified tour codes are saved.','Create a tour to save it here.','Storage unavailable or data invalid. Original records preserved.','Remove an older tour before saving more than 30 versions.','Tour opened. Sharing still needs approval.','Record changed. Reopen your tour library.']
}
export const shelfTitle=lang=>labels[lang][0]
export function showShelf({host,lang,bus,el,opened}){
 const c=labels[lang]
 const output=el('div',{className:'agentShelf'})
 const alert=el('small',{role:'status'})
 host.replaceChildren(output)
 let shelf
 function inform(error){
   alert.textContent=c[error.message==='full'?8:error.message==='stale'?10:7]
   output.prepend(alert)
 }
 function action(parent,label,work){
   const button=el('button',{type:'button'},label)
   button.onclick=async()=>{try{await work(button)}catch(error){inform(error)}}
   parent.append(button)
   return button
 }
 function render(){
   const items=shelf.list()
   const current=bus.currentGuideCode()
   output.replaceChildren(el('small',{},c[5]))
   if(current)action(output,c[1],()=>{shelf.save(current);render()}).id='agentSaveGuide'
   if(!items.length)output.append(el('p',{},c[6]))
   for(const item of items){
     const draft=importGuide(item.code)
     const card=el('article',{className:'agentEvidenceItem'})
     const date=new Date(item.id).toLocaleString(lang)
     card.append(el('strong',{},deliveryPreview(draft,lang).summary),el('small',{},date))
     const actions=el('div',{className:'agentAuditActions'})
     action(actions,c[2],()=>{bus.openLocalGuide(item.code);opened(c[9])}).dataset.openTour=''
     action(actions,c[3],button=>{
       if(button.dataset.confirm!=='yes'){
         button.dataset.confirm='yes'
         button.textContent=c[4]
         return
       }
       shelf.update(item,'remove')
       render()
     })
     card.append(actions)
     output.append(card)
   }
 }
 try{shelf=guideShelf(globalThis.localStorage);render()}catch(error){inform(error)}
}
