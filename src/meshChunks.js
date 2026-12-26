import {mobileCache} from './mobileCache.js'

const popup=globalThis.document?.documentElement?.hasAttribute?.('data-guide-popup')
const models=popup?mobileCache('mesh',24*1024*1024):undefined
// Mesh records are delta-coded along each coordinate axis and in index order.
// Values are the original int16 coordinates and uint32 indices, without LOD.
export function decodeMeshes(bytes,records){
 let offset=0
 function unpack(array,step){
  for(let i=0;i<array.length;i++){
   let word=0,shift=0,c
   do{
    if(offset===bytes.length||shift>28)throw Error('三维文件不完整')
    c=bytes[offset++]
    word|=(c&127)<<shift
    shift+=7
   }while(c&128)
   array[i]=(i<step?0:array[i-step])+((word>>>1)^-(word&1))
  }
  return array
 }
 const result={}
 for(const [key,vertices,indices] of records){
  result[key]={positions:unpack(new Int16Array(vertices*3),3),indices:unpack(new Uint32Array(indices),1)}
 }
 if(offset!==bytes.length)throw Error('三维文件长度不匹配')
 return result
}

// Count compressed bytes across concurrent files. Keep completed files in
// the denominator until the last member of the batch finishes.
const downloads=new Map()
export function meshProgress(parts){
 let loaded=0,total=0,known=true
 for(const item of parts){
  loaded+=item.loaded
  total+=item.bytes||0
  if(!item.bytes)known=false
 }
 return {loaded,total,percent:known&&total?Math.min(100,Math.floor(loaded*100/total)):null}
}
function paint(){
 if(typeof document==='undefined')return
 const {loaded,total,percent}=meshProgress(downloads.values())
 const panel=document.getElementById('guideDownload')
 const lang=panel?.lang||document.documentElement.lang
 const [title,preparing]=lang==='en'?['3D download','Preparing 3D view…']:
   lang==='zh-Hant'?['下載三維模型','正在準備三維畫面…']:['下载三维模型','正在准备三维画面…']
 const mb=n=>(n/1048576).toFixed(2)
 const label=percent===100?preparing:percent===null?title+' '+mb(loaded)+' MiB':
   title+' '+percent+'% · '+mb(loaded)+' / '+mb(total)+' MiB'
 const loading=document.getElementById('loading')
 const status=document.getElementById('meshStatus')
 if(loading&&!loading.hidden){
  loading.textContent=label
  if(panel){
   panel.firstElementChild.textContent=label
   if(percent===null)panel.lastElementChild.removeAttribute('value')
   else panel.lastElementChild.value=percent
  }
 }else if(status&&!status.hidden&&status.lastElementChild.hidden)status.firstElementChild.textContent=label
}

async function inflate(raw){
 const inflated=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(inflated).arrayBuffer())
}
export async function getChunk({file,sha256,bytes},store=models){
 const url=new URL(file,location.href)
 if(store){
   const hit=await store.read(url,sha256,bytes)
   if(hit)return inflate(hit)
 }
 const uncontrolled=!navigator.serviceWorker?.controller
 const integrity='sha256-'+btoa(String.fromCharCode(...sha256.match(/../g).map(x=>parseInt(x,16))))
 const controller=new AbortController()
 let timer
 // A slow mobile transfer is healthy while chunks keep arriving.
 function resetIdleTimeout(){
  clearTimeout(timer)
  timer=setTimeout(()=>controller.abort(),45000)
 }
 resetIdleTimeout()
 const item={bytes,loaded:0}
 downloads.set(controller,item)
 paint()
 let raw
 try{
  // Fetch with SRI buffers the entire response. In secure contexts verify
  // the identical SHA-256 after streaming, before caching or decompressing.
  const subtle=globalThis.crypto?.subtle
  const response=await fetch(url,{redirect:'error',credentials:'same-origin',integrity:subtle?'':integrity,signal:controller.signal})
  if(!response.ok)throw Error('三维文件不可用')
  if(!item.bytes&&!response.headers.has('content-encoding'))item.bytes=Number(response.headers.get('content-length'))||0
  if(response.body?.getReader){
   const reader=response.body.getReader(),chunks=[]
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    if(value.byteLength)resetIdleTimeout()
    item.loaded+=value.byteLength
    if(bytes&&item.loaded>bytes){await reader.cancel();throw Error('三维文件长度不匹配')}
    chunks.push(value)
    paint()
   }
   raw=await new Blob(chunks).arrayBuffer()
  }else raw=await response.arrayBuffer()
  if(bytes&&raw.byteLength!==bytes)throw Error('三维文件长度不匹配')
  if(subtle){
   const digest=new Uint8Array(await subtle.digest('SHA-256',raw))
   if('sha256-'+btoa(String.fromCharCode(...digest))!==integrity)throw Error('三维文件校验失败')
  }
  item.loaded=raw.byteLength
  paint()
 }finally{
  clearTimeout(timer)
  item.done=true
  if([...downloads.values()].every(part=>part.done))downloads.clear()
 }
 // Before a worker controls the first visit, retain the verified response
 // so the offline download does not fetch the initial 3D files twice.
 if(store)await store.write(url,raw)
 else if(uncontrolled&&globalThis.caches){
  try{
   const cache=await caches.open('guanluo-mesh:'+new URL('./',location.href).href)
   await cache.put(url,new Response(raw))
  }catch{/* Browsing still works when storage is unavailable. */}
 }
 return inflate(raw)
}

export async function openChunks({model,regions,boxes},fetchChunk=getChunk,body=fetchChunk(model)){
 const requests=new Map(),ready=new Map(),byId=new Map()
 for(const group of regions)for(const [id] of group.records)byId.set(id,group)
 function loadGroup(group){
  if(!requests.has(group)){
   const promise=fetchChunk(group).then(bytes=>{
    const decoded=decodeMeshes(bytes,group.records)
    for(const [key,value] of Object.entries(decoded))ready.set(key,value)
   }).catch(error=>{requests.delete(group);throw error})
   requests.set(group,promise)
  }
  return requests.get(group)
 }
 // A received tour can render the mannequin before anatomical overlays.
 // The ordinary atlas keeps its original eager chest load.
 const deferred=popup&&location.hash.startsWith('#guide/')
 const [glb]=await Promise.all([body,deferred?null:loadGroup(regions[0])])
 return {glb,get:id=>ready.get(id),boxes,load:ids=>Promise.all([...new Set(ids.map(id=>byId.get(id)))].map(loadGroup))}
}
