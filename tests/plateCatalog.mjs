// Exercise the actual offline Share dialog and inspect every catalogue PNG.
// The five representative real downloads and QR scans live in deckSheet.mjs.
import {preview} from './preview.mjs'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {components} from '../src/detailProgress.js'
import {phases,sceneHash} from '../src/studyViews.js'
import {deckHash} from '../src/deckLink.js'
import {newDeck} from '../src/viewDeck.js'

const batches=[]
for(const {scene} of components.values()){
 const [full,solo]=[false,true].map(solo=>({...scene,solo}))
 batches.push(newDeck(sceneHash(full),sceneHash(solo)))
 for(const s of [full,solo]){
   const phasesHere=phases(s).map(f=>sceneHash({...s,frame:f.id}))
   if(phasesHere.length)batches.push({...newDeck(phasesHere[0]),views:phasesHere})
 }
}
const all=batches.flatMap(d=>d.views)
assert.equal(all.length,949)
assert.equal(new Set(all).size,all.length)
await preview(async({p})=>{
 // Intercept the completed Blob without creating hundreds of downloads.
 await p.evaluate(()=>{
   const original=HTMLAnchorElement.prototype.click
   async function inspect(url){
     const html=await (await fetch(url)).text()
     URL.revokeObjectURL(url)
     const sheet=new DOMParser().parseFromString(html,'text/html')
     const canvas=document.createElement('canvas')
     canvas.width=640;canvas.height=480
     const pen=canvas.getContext('2d',{willReadFrequently:true}),list=[]
     for(const entry of sheet.querySelectorAll('article')){
       const img=new Image()
       img.src=entry.querySelector('.photo').src
       await img.decode()
       if(img.width!==canvas.width||img.height!==canvas.height)throw Error('画幅错误')
       pen.drawImage(img,0,0)
       const {data}=pen.getImageData(0,0,canvas.width,canvas.height)
       let pixels=0,gold=0,border=0
       for(let i=0;i<data.length;i+=4){
         if(data[i]===16&&data[i+1]===36&&data[i+2]===44)continue
         pixels++
         if(data[i]>100&&data[i]>data[i+2]*1.25)gold++
         const x=(i/4)%640,y=Math.floor(i/(4*640))
         if(!x||!y||x===639||y===479)border++
       }
       list.push({view:entry.querySelector('details code').textContent,pixels,gold,border})
     }
     return list
   }
   HTMLAnchorElement.prototype.click=function(){
     if(this.download!=='guanluo-comparison.html')return original.call(this)
     window.exported=inspect(this.href)
   }
 })
 const result=[]
 for(const [i,deck] of batches.entries()){
   const hash=deckHash(deck)
   const rows=await p.evaluate(async hash=>{
     const $=id=>document.getElementById(id)
     const waitFor=async fn=>{
       const limit=performance.now()+30000
       while(!fn()){
         if(performance.now()>limit)throw Error('未打开对照 '+hash)
         await new Promise(resolve=>setTimeout(resolve,25))
       }
     }
     window.exported=null
     location.hash=hash
     await waitFor(()=>$('groupCode')?.querySelector('textarea').value===hash)
     $('groupSender').open=true
     $('groupSheet').click()
     await waitFor(()=>!$('groupSheet').disabled)
     if(!window.exported)throw Error(hash+' '+$('groupCopyStatus').innerText)
     const rows=await window.exported
     $('close').click()
     return rows
   },hash)
   assert.deepEqual(rows.map(r=>r.view),deck.views)
   result.push(...rows)
   if(i%25===0||i===batches.length-1){
     await writeFile('.work/next/plate-catalog.json',JSON.stringify(result,null,2)+'\n')
     console.log('图文对照',i+1,'/',batches.length,'组，已核对',result.length,'幅')
   }
 }
 const failures=result.filter(r=>r.pixels<80||r.gold<5||r.border>0)
 console.log('最少着色像素',Math.min(...result.map(r=>r.pixels)),'最少金色像素',Math.min(...result.map(r=>r.gold)))
 assert.deepEqual(failures,[])
},{phone:false})
