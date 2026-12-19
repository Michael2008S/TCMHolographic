import {nodes,pathBetween} from './graph.js'

export const pathKey='guanluo.library.v1.networkPaths'
export const pathLimit=24

// Manual bookmarks only. Do not serialize the search, a camera, text from
// a model, HTML or URLs. Verify the ordered edge ids on every import.
export function cleanPaths(value){
 const invalid=()=>{throw Error('关系路径与当前图谱不符')}
 if(!Array.isArray(value)||value.length>pathLimit)invalid()
 const records=[]
 for(const item of value){
   const {from,to,via,side}=item||{}
   if(!nodes.has(from)||!nodes.has(to)||!['L','R'].includes(side)||!Array.isArray(via))invalid()
   if(records.some(p=>p.from===from&&p.to===to))invalid()
   const path=pathBetween(from,to)
   if(!path.length||path.length!==via.length||!path.every((e,i)=>via[i]===e.id))invalid()
   records.push({from,to,via:path.map(e=>e.id),side})
 }
 return records
}

export function readPaths(store){
 const raw=store.getItem(pathKey)
 return raw===null?[]:cleanPaths(JSON.parse(raw))
}

export function togglePath(store,from,to,side){
 const paths=readPaths(store)
 const i=paths.findIndex(p=>p.from===from&&p.to===to)
 if(i===-1){
   if(paths.length===pathLimit)return '已收藏 '+pathLimit+' 条路径。请先取消一条收藏。'
   paths.unshift({from,to,via:pathBetween(from,to).map(e=>e.id),side})
 }else paths.splice(i,1)
 const clean=cleanPaths(paths)
 if(clean.length)store.setItem(pathKey,JSON.stringify(clean))
 else store.removeItem(pathKey)
 return i===-1?'已存入本机「我的收藏」。':'已取消这条路径的收藏。'
}
