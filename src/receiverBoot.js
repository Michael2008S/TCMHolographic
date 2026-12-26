// Only build-pinned application bytes can be mounted. Fragments are untrusted.
const root=document.querySelector('#boot'),bar=root.querySelector('progress')
const stage=root.querySelector('#stage'),retry=root.querySelector('button')
const parts=location.hash.slice(0,781).split('/')
const lang=parts[4],en=lang==='en',tw=lang==='zh-Hant'
const tr=(cn,hant,english)=>en?english:tw?hant:cn
document.documentElement.lang=tr('zh-CN','zh-Hant','en')
const topics=new Map([
 ['wrist',tr('手太阴肺经','手太陰肺經','Lung meridian')],
 ['breath',tr('呼吸过程','呼吸過程','Breathing')],
 ['digits',tr('古籍对读','古籍對讀','Comparing classical texts')]
])
root.querySelector('h1').textContent=topics.get(parts[3])||tr('互动导览','互動導覽','Interactive guide')
const shots=parts.slice(parts[7]?.startsWith('s1-')?9:8)
const durations=shots.map(x=>Number(x.split(',')[1]))
if(shots.length&&shots.length<=6&&durations.every(n=>Number.isInteger(n)&&n>0&&n<=120)){
 root.querySelector('#intro').textContent=durations.reduce((n,x)=>n+x,0)+tr(' 秒 · ',' 秒 · ',' s · ')+shots.length+tr(' 镜',' 鏡',' shots')
}
function progress(n,total){
 const percent=Math.floor(n*100/total)
 bar.value=percent
 stage.textContent=tr('下载导览','下載導覽','Downloading guide')+' '+percent+'% · '+Math.round(n/1024)+' / '+Math.round(total/1024)+' KiB'
}
async function download({file,bytes,sha}){
 const control=new AbortController()
 let timer
 function reset(){
   clearTimeout(timer)
   timer=setTimeout(()=>control.abort(),45000)
 }
 progress(0,bytes)
 reset()
 try{
   const response=await fetch(file,{redirect:'error',signal:control.signal})
   if(!response.ok)throw Error('download')
   const stream=response.body.getReader(),data=new Uint8Array(bytes)
   let n=0
   for(;;){
     const {value,done}=await stream.read()
     if(done)break
     if(value.length)reset()
     data.set(value,n)
     n+=value.length
     progress(n,bytes)
   }
   if(n!==bytes)throw Error('length')
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
   if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==sha)throw Error('digest')
   stage.textContent=tr('正在准备导览…','正在準備導覽…','Preparing guide…')
   return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
 }finally{clearTimeout(timer)}
}
async function boot(){
 retry.hidden=true
 try{
   const html=await download(__RECEIVER__)
   const app=new DOMParser().parseFromString(html,'text/html')
   const script=document.createElement('script')
   script.textContent=app.querySelector('script').textContent
   app.querySelector('script').remove()
   document.head.replaceChildren(...app.head.childNodes)
   document.body.replaceWith(app.body)
   document.body.append(script)
 }catch{
   bar.removeAttribute('value')
   stage.textContent=tr('导览加载失败，请检查网络。','導覽載入失敗，請檢查網絡。','Check your connection and try again.')
   retry.textContent=tr('重新加载','重新載入','Retry')
   retry.hidden=false
 }
}
retry.onclick=boot
boot()
