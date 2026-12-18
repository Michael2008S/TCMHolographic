// Private annotations are independent of reviewCatalog, release credentials
// and the artifact being examined. They cannot grant approval.
export const stages=new Map([
 ['draft','草稿'],['source','待补依据'],['change','建议修改'],['discuss','待讨论'],['check','提请复核']
])
const format='guanluo-review-notes'
export const noteStorage=digest=>format+'/1/'+digest
export function envelope(digest,notes){
 return {format,version:1,digest,notes:[...notes.values()]}
}
const fields=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const clean=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s)
export const hasNote=n=>n.stage!=='draft'||!!(n.basis.trim()||n.comment.trim())
export function parseNotes(raw,digest,all){
 const invalid=()=>{throw Error('意见格式不完整或含未知字段，未改动现有记录。')}
 if(typeof raw!=='string'||raw.length>8*1024*1024)invalid()
 let value
 try{value=JSON.parse(raw)}catch{invalid()}
 if(!fields(value,['format','version','digest','notes'])||value.version!==1||value.format!==format)invalid()
 if(value.digest!==digest)throw Error('内容摘要不一致。请在原版复核页中打开这份意见。')
 if(!Array.isArray(value.notes)||value.notes.length>all.size)invalid()
 const notes=new Map()
 for(const n of value.notes){
   if(!fields(n,['key','stage','basis','comment','updated'])||!all.has(n.key)||notes.has(n.key)||
     !stages.has(n.stage)||!clean(n.basis,300)||!clean(n.comment,1200)||!hasNote(n)||
     !Number.isSafeInteger(n.updated)||n.updated<0||n.updated>8640000000000000)invalid()
   const {key,stage,basis,comment,updated}=n
   notes.set(key,{key,stage,basis,comment,updated})
 }
 return notes
}

// Treat matching content as a duplicate even if two reviewers saved it at
// different times. A newer clock is not permission to replace another note.
export function compareNotes(current,incoming){
 const additions=[],conflicts=[]
 let same=0
 for(const [key,next] of incoming){
   const prior=current.get(key)
   if(!prior)additions.push(next)
   else if(['stage','basis','comment'].every(k=>prior[k]===next[k]))same++
   else conflicts.push({key,prior,next})
 }
 return {additions,conflicts,same}
}
export function mergeNotes(current,changes,replace=new Set()){
 const combined=new Map(current)
 for(const n of changes.additions)if(!combined.has(n.key))combined.set(n.key,n)
 for(const {key,next,prior} of changes.conflicts){
   if(replace.has(key)&&combined.get(key)===prior)combined.set(key,next)
 }
 return combined
}

// Check for another window's writes. If storage is corrupted or unavailable,
// keep editing in memory and let the reviewer download a copy for recovery.
export function workspace(getStorage,digest,all){
 const id=noteStorage(digest)
 let notes=new Map(),last=null,error=''
 try{
   last=getStorage().getItem(id)
   if(last!==null)notes=parseNotes(last,digest,all)
 }catch{error='本机记录无法读取。旧数据未覆盖，当前意见仅在本页，请及时导出。'}
 function persist(){
   if(error)return false
   try{
     const store=getStorage()
     if(store.getItem(id)!==last){
       error='另一窗口已修改记录。当前意见暂留本页，请先导出再重新载入。'
       return false
     }
     const next=notes.size?JSON.stringify(envelope(digest,notes)):null
     if(next===null)store.removeItem(id)
     else store.setItem(id,next)
     last=next
     return true
   }catch{
     error='本机存储不可用或空间不足。当前意见仅在本页，请及时导出。'
     return false
   }
 }
 return {
   get notes(){return notes},get error(){return error},
   replace(value){
     notes=parseNotes(JSON.stringify(envelope(digest,value)),digest,all)
     return persist()
   },
   edit(key,stage,basis,comment,updated=Date.now()){
     const entry={key,stage,basis,comment,updated}
     if(hasNote(entry))notes.set(key,entry)
     else notes.delete(key)
     return persist()
   }
 }
}

// Spreadsheet applications may evaluate formulas even inside quoted cells.
export function csvCell(value){
 const s=String(value)
 const dangerous=/^[\s\u200b-\u200f\ufeff]*[=+@\-＝＋＠－]/u.test(s)||/^[\t\r\n]/.test(s)
 return '"'+(dangerous?"'":"")+s.replaceAll('"','""')+'"'
}
