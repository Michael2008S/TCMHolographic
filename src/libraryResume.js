// One shelf name only. The actual coordinate is always the validated first
// item on that shelf. Never mirror private content or infer a timestamp.
export const resumeShelf='guanluo.library.v1.resumeShelf'
export const shelves=['positions','coursePlaces','verses']
export function rememberShelf(store,key){
 try{
   if(key)store.setItem(resumeShelf,key)
   else store.removeItem(resumeShelf)
 }catch{return}
 if(globalThis.document?.dispatchEvent)document.dispatchEvent(new Event('guanluo:manual-position'))
}
export function shelfMetadata(value){
 const key=value.resumeShelf
 if(key===undefined)return {}
 if(!shelves.includes(key))throw Error('无效的续读类型')
 return value[key]?.length?{resumeShelf:key}:{}
}
export function resumeUpdate(store,data){
 const old=store.getItem(resumeShelf)
 const key=shelfMetadata(data).resumeShelf
 if(key)return [[resumeShelf,key]]
 return shelves.includes(old)&&Object.hasOwn(data,old)?[[resumeShelf,null]]:[]
}
