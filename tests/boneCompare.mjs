import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {writeFile} from 'node:fs/promises'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 const external=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())})
 const choose=(sel,value)=>p.selectOption(sel,value)
 const read=()=>p.innerText('#boneScore')
 const ready=()=>p.waitForSelector('#fieldStudy.matching #boneShow:enabled')
 const pixels=()=>p.locator('#bonePreview canvas').evaluate(c=>{
   const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let gold=0,teal=0,pale=0,border=0
   for(let i=0;i<a.length;i+=4){
     if(!a[i+3])continue
     const x=i/4%c.width,y=Math.floor(i/4/c.width)
     if(x===0||y===0||x===c.width-1||y===c.height-1)border++
     if(a[i]>a[i+2]+40)gold++
     else if(a[i]+40<a[i+2])teal++
     else pale++
   }
   return {gold,teal,pale,border}
 })
 const fit=async()=>{
   const bad=await p.evaluate(()=>[...document.querySelectorAll('#dialog,#fieldStudy,.fieldMenu,#bonePreview,.boneControls,.boneSelect,.boneAxes,.boneTop')]
    .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.id,e.className,e.clientWidth,e.scrollWidth]))
   assert.deepEqual(bad,[])
   const bounds=await p.locator('#bonePreview canvas').boundingBox()
   assert(bounds.width>95&&bounds.height>95)
 }
 const inspect=async(id,n)=>{
   await choose('#boneGroup',id);await ready()
   assert.equal(await p.locator('#boneItem option').count(),n)
   for(let i=0;i<n;i++){
     await choose('#boneItem',String(i))
     const label=await p.innerText('#boneTitle')
     assert(label&&label===await p.locator('#boneItem option:checked').textContent())
     assert.match(await read(),/\d+\.\d+%/)
     assert.match(await p.textContent('#boneMeta'),/ZA-\d+.*FJ\d+.*FMA\d+/)
     const counts=await pixels()
     assert(counts.gold>30&&counts.teal>30&&!counts.border,label+JSON.stringify(counts))
     entries.push({id,i,label,fit:await read(),counts})
   }
   await fit()
 }
 const entries=[]
 if(!phone){await tap('#localeSwitch');await tap('[data-locale="en"]')}
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/L/0/0')
 await tap('#fieldOpen')
 await p.waitForSelector('#fieldCanvas')
 const original=await p.inputValue('#fieldList')
 await tap('#boneCheck > summary');await ready();await wait(180)
 await shot('bone-hand-'+phone)
 await fit()
 const initial=await read()
 const both=await pixels()
 assert(both.gold>500&&both.teal>500&&both.pale>500)
 await tap('[data-fit-layer="1"]');assert.equal((await pixels()).teal,0)
 await tap('[data-fit-layer="2"]');assert.equal((await pixels()).gold,0)
 await tap('[data-fit-layer="0"]')
 const again=await pixels()
 // The 2D canvas may switch raster backends after repeated getImageData.
 // The antialiased center marks affect only a handful of edge pixels.
 for(const k of ['gold','teal','pale'])assert(Math.abs(again[k]-both[k])<40)
 await tap('#boneHow summary');await tap('#boneInclude')
 assert.notEqual(await read(),initial)
 await tap('#boneInclude');assert.equal(await read(),initial)
 await tap('#boneClose')
 assert.equal(await p.inputValue('#fieldList'),original)
 await tap('#boneCheck > summary')
 await ready()
 for(const [id,n] of [['hands/L',13],['hands/R',13],['feet/L',12],['feet/R',12]])await inspect(id,n)
 await writeFile('.work/next/fit-pairs-'+phone+'.json',JSON.stringify(entries,null,2))
 await choose('#boneItem','1')
 for(const axis of [1,2]){
   await tap('[data-fit-axis="'+axis+'"]')
   const picture=await pixels()
   assert(picture.gold>100&&picture.teal>100&&picture.pale>300)
   await shot('bone-foot-'+axis+'-'+phone)
 }
 if(phone){
   for(const viewport of [{width:568,height:320},{width:727,height:375},{width:390,height:730}]){
     await p.setViewportSize(viewport);await wait(220);await fit()
     await shot('bone-size-'+viewport.width)
   }
 }
 const selected=await p.innerText('#boneTitle')
 await tap('#boneShow')
 await p.waitForSelector('#fieldCanvas')
 assert.equal(await p.innerText('#fieldName'),selected)
 assert.equal(await p.inputValue('#fieldArea'),'foot')
 await tap('#boneCheck > summary');await ready()
 assert.equal(await p.inputValue('#boneGroup'),'feet/R')
 assert.equal(await p.inputValue('#boneItem'),'1')
 await tap('#boneClose')
 await tap('#fieldOther')
 await tap('#boneCheck > summary');await ready()
 assert.equal(await p.inputValue('#boneGroup'),'feet/L')
 assert.equal(await p.inputValue('#boneItem'),'1')
 await tap('#close')
 await p.waitForSelector('#boneCheck',{state:'detached'})
 assert.deepEqual(external,[])
},{phone,...(phone?{viewport:{width:320,height:640}}:{})})
