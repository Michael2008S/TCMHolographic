import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,wait,shot})=>{
 await tap('#openCreator')
 for(const id of ['workGenerate','workPlay','installPack']){
   if(id==='installPack'){
     await tap('#goExtensions')
     await p.locator('[data-sample]').first().click()
   }
   const button=p.locator('#'+id)
   await button.scrollIntoViewIfNeeded()
   const check=async mode=>{
     await wait(150)
     const result=await button.evaluate(el=>{
       const s=getComputedStyle(el)
       return {ink:s.color,fill:s.backgroundColor,opacity:Number(s.opacity),outline:s.outlineStyle,
         focus:el.matches(':focus-visible'),hover:el.matches(':hover'),press:el.matches(':active'),disabled:el.disabled}
     })
     assert.notEqual(result.ink,result.fill,id+' '+mode)
     assert(result.opacity>=.7)
     if(mode==='normal')assert(!result.hover&&!result.disabled)
     if(mode==='hover')assert(result.hover)
     if(mode==='focus')assert(result.focus&&result.outline!=='none')
     if(mode==='active')assert(result.press)
     if(mode==='disabled')assert(result.disabled)
     console.log(id,mode,result.ink,result.fill)
   }
   await p.mouse.move(1,1)
   await check('normal')
   await p.keyboard.press('Tab')
   await button.focus()
   await check('focus')
   await button.hover()
   await check('hover')
   await shot('contrast-'+id)
   await p.mouse.down()
   await check('active')
   // Disable before release so the real control never submits the sample.
   await button.evaluate(e=>{e.disabled=true})
   await p.mouse.up()
   assert(await p.isVisible('#dialog'))
   await check('disabled')
   await button.evaluate(e=>{e.disabled=false})
 }
},{phone:false,viewport:{width:1280,height:810}})
