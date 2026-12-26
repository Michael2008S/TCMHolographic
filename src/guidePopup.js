import {mobileCache} from './mobileCache.js'
// The fragment selects public previews only. V2 still validates the complete
// guide, its citations and script before any interactive controls appear.
const $=selector=>document.querySelector(selector)
const [,version,edition,topic,language]=location.hash.slice(0,780).split('/')
const text=(cn,tw,en)=>language==='en'?en:language==='zh-Hant'?tw:cn
const modal=$('#guideMaker'),label=$('#stage'),bar=$('progress'),retry=$('#retry')
document.documentElement.lang=text('zh-CN','zh-Hant','en')
$('#guideName').textContent=text('观络 · 互动导览','觀絡 · 互動導覽','GuanLuo · Interactive tour')
$('#caption').textContent=text('人体图谱预览','人體圖譜預覽','Atlas preview')
const topics=new Map([
 ['wrist',[text('腕后两线','腕後兩線','Wrist · Two paths'),text('主线和支线，各自走向哪根手指？','主線和支線，各自走向哪根手指？','Which finger does each path reach?'),['w0','w1']]],
 ['digits',[text('两个大指','兩個大指','Two readings of 大指'),text('对读手与足的两段原文。','對讀手與足的兩段原文。','Compare the two passages about the hand and foot.'),['t1d0','t1d2']]],
 ['breath',[text('膈肌运动','膈肌運動','Diaphragm movement'),text('观察吸气与呼气时膈肌的位置。','觀察吸氣與呼氣時膈肌的位置。','Compare the diaphragm during inhalation and exhalation.'),[]]]
])
const preview=version==='2'&&edition==='1'&&topics.get(topic)
if(preview){
 $('#topic').textContent=preview[0]
 $('#intro').textContent=preview[1]
 $('summary').textContent=text('预读原文','預讀原文','Preview the passages')
 for(const id of preview[2]){
   const [quote,ref]=__EXCERPTS__[id]
   const b=document.createElement('blockquote'),s=document.createElement('small')
   b.textContent=quote;s.textContent=ref
   $('details').append(b,s)
   $('details').hidden=false
 }
}
modal.oncancel=e=>e.preventDefault()
modal.showModal()
const {file,bytes,sha}=__ATLAS__
const atlas=mobileCache('atlas',4*1024*1024)
async function load(){
 retry.hidden=true
 bar.value=0
 label.textContent=text('正在连接导览…','正在連接導覽…','Connecting…')
 const control=new AbortController()
 let timer
 function reset(){
   clearTimeout(timer)
   timer=setTimeout(()=>control.abort(),45000)
 }
 try{
   const hit=await atlas.read(file,sha,bytes)
   if(hit)return await mount(hit)
   reset()
   const response=await fetch(file,{signal:control.signal,redirect:'error'})
   if(!response.ok)throw Error('download')
   const stream=response.body.getReader(),data=new Uint8Array(bytes)
   let loaded=0
   for(;;){
     const {value,done}=await stream.read()
     if(done)break
     if(value.length)reset()
     data.set(value,loaded)
     loaded+=value.length
     bar.value=Math.floor(loaded*100/bytes)
     label.textContent=text('下载导览','下載導覽','Downloading tour')+' '+bar.value+'% · '+Math.round(loaded/1024)+' / '+Math.round(bytes/1024)+' KiB'
   }
   if(loaded!==bytes)throw Error('length')
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data))
   if(Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')!==sha)throw Error('digest')
   clearTimeout(timer)
   void atlas.write(file,data)
   await mount(data)
 }catch{
   control.abort()
   bar.removeAttribute('value')
   label.textContent=text('导览加载失败，请检查网络。','導覽載入失敗，請檢查網絡。','Check your connection and try again.')
   retry.textContent=text('重试','重試','Retry')
   retry.hidden=false
 }finally{clearTimeout(timer)}
}
async function mount(data){
   label.textContent=text('正在准备图谱…','正在準備圖譜…','Preparing atlas…')
   const html=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
   const app=new DOMParser().parseFromString(html,'text/html')
   const script=document.createElement('script')
   script.textContent=app.querySelector('script').textContent
   app.querySelector('script').remove()
   document.head.replaceChildren(...app.head.childNodes)
   document.body.replaceWith(app.body)
   document.body.append(script)
}
retry.onclick=load
load()
