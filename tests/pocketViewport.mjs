import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,ask,wait,shot})=>{
 const measure=target=>p.evaluate(sel=>{
   const node=s=>document.querySelector(s)
   const rect=s=>node(s).getBoundingClientRect()
   const body=rect('#pocket .pocketBody'),form=rect('#pocketForm'),header=rect('#pocket .dialogHead')
   const r=rect(sel),b=node('#pocket .pocketBody')
   return {
     top:Math.round(body.top-header.bottom),bottom:Math.round(form.top-body.bottom),width:b.scrollWidth-b.clientWidth,
     height:body.height,visible:r.top>=body.top-1&&r.bottom<=body.bottom+1,form:form.bottom,header:header.top,
     clipped:Math.max(r.bottom-body.bottom,body.top-r.top,0)
   }
 },target)
 await tap('#startAsk')
 for(const [width,height] of [[320,568],[390,700],[430,932],[667,320]]){
   await p.setViewportSize({width,height})
   for(const [q,sel] of [['讲解LU7 LU999的关系','#pocketAnswer p'],['讲解LU7 LU9的关系','#playPlan'],['用25秒讲解左肺的吸气末','#pocketAnswer .lessonChoices button:last-child']]){
     await tap('#pocketClear')
     await ask(q)
     await p.waitForSelector(sel)
     await wait(120)
     const first=await measure(sel)
     assert(first.top>=0&&first.bottom>=0&&first.width<=1&&first.form<=height+1,JSON.stringify(first))
     if(width<=430||sel.endsWith(' p'))assert(first.visible,JSON.stringify({width,q,first}))
     if(!first.visible)await p.locator(sel).scrollIntoViewIfNeeded()
     assert((await measure(sel)).visible)
     if(width===320||width===390)await shot('pocket-fit-'+width+(sel==='#playPlan'?'-plan':sel.endsWith(' p')?'-hint':'-choices'))
   }
 }
 await p.setViewportSize({width:320,height:568})
 await p.addStyleTag({content:'#pocket .pocketBody, #pocket .pocketBody p, #pocket .pocketBody button {font-size:20px} #pocketMode {font-size:17px}'})
 await ask('讲解右侧列缺和鱼际的关系')
 const controls=p.locator('#pocketAnswer [data-locate]')
 assert.equal(await controls.count(),2)
 await controls.last().scrollIntoViewIfNeeded()
 const target=await controls.last().getAttribute('data-locate')
 assert((await measure('[data-locate="'+target+'"]')).visible)
 await shot('pocket-large-type')
 await p.focus('#pocketQuery')
 // Emulate the visible area reported after a mobile software keyboard opens.
 await p.evaluate(()=>{
   Object.defineProperties(visualViewport,{height:{value:268,configurable:true},offsetTop:{value:27,configurable:true}})
   visualViewport.dispatchEvent(new Event('resize'))
 })
 await wait(100)
 const keyboard=await measure('#pocketQuery')
 assert(keyboard.header>=26&&keyboard.form<=296&&keyboard.height>=55&&keyboard.width<=1,JSON.stringify(keyboard))
 await shot('pocket-keyboard-area')
 await p.evaluate(()=>{
   delete visualViewport.height;delete visualViewport.offsetTop
   visualViewport.dispatchEvent(new Event('resize'))
 })
 await tap('#pocketClose')
 await tap('#startAsk')
 assert(!await p.locator('#pocket').evaluate(el=>el.classList.contains('keyboard')))
},{viewport:{width:320,height:568}})
