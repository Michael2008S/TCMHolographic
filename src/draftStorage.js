import {draftKey} from './workArchive.js'
import {makerText as say} from './creatorLanguages.js'
import {parsePack,validatePack} from './extensionPacks.js'

// Cooperating tabs serialize the check and write. Some file viewers have
// no Web Locks, so always compare the exact bytes again at write time.
export function withDraftLock(fn,locks=globalThis.window?.navigator?.locks){
 return locks?.request?locks.request(draftKey,fn):fn()
}
export function draftStorage(){
 // A fresh editor has not opened any existing draft. Do not assume that
 // being able to see the shelf means the author wants to replace it.
 let seen=null
 function verify(store,expected=seen){
   const current=store.getItem(draftKey)
   if(current!==expected||seen!==expected){
     throw Error(current==null
       ?say('草稿已移除。可另存当前讲解，或确认后新建草稿。','Draft removed. Save a copy or confirm a new draft.')
       :say('本机有尚未打开或已更新的草稿。请先另存当前讲解，或打开最新草稿。','An unopened or updated draft is on this device. Save a copy or open the latest draft.'))
   }
 }
 function open(store){
   const raw=store.getItem(draftKey)
   if(raw===null)throw Error(say('尚无本机草稿。','No draft saved on this device.'))
   const pack=parsePack(raw)
   if(pack.kind!=='story')throw Error(say('草稿类型不符。','This is not a tour draft.'))
   seen=raw
   return pack
 }
 function write(store,item,create=false){
   const raw=item===null?null:JSON.stringify(validatePack(item))
   const expected=seen
   return withDraftLock(()=>{
     if(create){
       if(store.getItem(draftKey)!==null||!raw||seen!==expected)throw Error(say('草稿状态已变，请重新检查。','Draft changed. Check again.'))
     }else verify(store,expected)
     if(raw===null)store.removeItem(draftKey)
     else store.setItem(draftKey,raw)
     seen=raw
     return raw
   })
 }
 return {open,verify,write,removed(){seen=null}}
}
