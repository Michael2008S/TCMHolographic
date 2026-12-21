import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

// A 727 px landscape phone can have only 210 px for a sidebar. Check
// labels against the individual targets, not just document scrollWidth.
await preview(async({p,tap,wait,shot})=>{
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/R/54/1')
 await p.waitForSelector('.studyTabs')
 const inspect=async()=>{
   const state=await p.evaluate(()=>{
     const $=s=>document.querySelector(s)
     const tabs=$('.studyTabs'),box=tabs.getBoundingClientRect()
     const good=el=>{
       const rect=el.getBoundingClientRect()
       const range=document.createRange()
       range.selectNodeContents(el)
       const words=range.getBoundingClientRect()
       return words.left>=rect.left-1&&words.right<=rect.right+1&&words.height<=rect.height+1&&
         rect.width>=40&&rect.height>=40&&rect.left>=box.left-1&&rect.right<=box.right+1
     }
     const buttons=[...tabs.querySelectorAll('button')]
     const prev=$('#studyPrev').getBoundingClientRect(),next=$('#studyNext').getBoundingClientRect()
     return {bad:buttons.filter(e=>!good(e)).map(e=>e.innerText),n:buttons.length,
       aligned:Math.abs(prev.top-next.top)<=1,overflow:tabs.scrollWidth-tabs.clientWidth,
       window:document.documentElement.scrollWidth-innerWidth}
   })
   assert.deepEqual(state.bad,[],JSON.stringify([p.viewportSize(),state]))
   assert.equal(state.n,6)
   assert(state.aligned&&state.overflow<=1&&state.window<=1,JSON.stringify(state))
 }
 for(const [width,height] of [[568,320],[667,375],[727,393],[844,390],[320,568],[390,664],[768,1024],[1130,630],[1440,900]]){
   await p.setViewportSize({width,height})
   await wait(220)
   for(const lang of ['zh-Hant','en','zh-CN']){
     await p.evaluate(lang=>{
       const key='guanluo.language.v1'
       localStorage.setItem(key,lang)
       window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
     },lang)
     await p.waitForFunction(lang=>document.documentElement.lang===lang,lang)
     await inspect()
   }
   if([568,727,320].includes(width))await shot('study-tabs-'+width)
   if(width===727){
     for(const key of ['ankle','cage','pulmonary','cardiac','wrist']){
       await tap('[data-study='+key+']')
       await p.waitForSelector('[data-study='+key+'][aria-pressed=true]')
       await inspect()
     }
     await tap('#studyNext')
     await tap('#studyPrev')
     await tap('#fieldOpen')
     await p.waitForSelector('#fieldCanvas')
     await tap('#close')
     assert(await p.isVisible('[data-study=wrist][aria-pressed=true]'))
   }
 }
},{viewport:{width:568,height:320}})
