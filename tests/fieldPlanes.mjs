import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {readFile} from 'node:fs/promises'

for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const original=p.viewportSize()
 await p.evaluate(()=>location.hash='#scene/1/study/wrist/L/0/0')
 await tap('#fieldOpen')
 await p.waitForSelector('#fieldCanvas')
 await tap('#fieldLessons button:has-text("腰髋")')
 await tap('#fieldCheck summary')
 const find=i=>p.locator('#fieldPlanes canvas').nth(i)
 const inspect=async()=>{
   const sizes=await p.locator('#fieldPlanes canvas').evaluateAll(nodes=>nodes.map(c=>{
     const r=c.getBoundingClientRect()
     return [r.width,r.height,c.width,c.height]
   }))
   assert.equal(sizes.length,3)
   assert(sizes.every(([w,h,x,y])=>w>=62&&Math.abs(w-h)<1&&x===240&&y===240),JSON.stringify(sizes))
   const overflow=await p.evaluate(()=>[document.querySelector('#dialog'),document.querySelector('.fieldMenu'),
     ...document.querySelectorAll('.fieldMenu > *,#fieldPlanes')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1)
     .map(el=>[el.id||el.className,el.clientWidth,el.scrollWidth]))
   assert.deepEqual(overflow,[])
 }
 const center=async()=>{
   await tap('#fieldAim')
   await wait(420)
   const distance=await p.evaluate(()=>{
     const box=s=>document.querySelector(s).getBoundingClientRect()
     const a=box('#fieldCanvas'),b=box('#fieldProbe')
     return Math.hypot((a.left+a.right-b.left-b.right)/2,(a.top+a.bottom-b.top-b.bottom)/2)
   })
   assert(distance<2,'3D cursor is off center by '+distance)
 }
 await p.waitForFunction(()=>document.querySelector('#fieldPlanes canvas').width===240)
 await inspect()
 for(let i=0;i<3;i++){
   const canvas=find(i)
   await canvas.scrollIntoViewIfNeeded()
   const pos=await canvas.evaluate(c=>{
     const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data
     let dist=Infinity,k
     for(let j=3;j<d.length;j+=4){
       if(!d[j])continue
       const id=(j-3)/4,r=Math.hypot(id%c.width-c.width/2,Math.floor(id/c.width)-c.height/2)
       if(r<dist){dist=r;k=id}
     }
     const r=c.getBoundingClientRect()
     return {x:(k%c.width+.5)*r.width/c.width,y:(Math.floor(k/c.width)+.5)*r.height/c.height}
   })
   if(phone)await canvas.tap({position:pos})
   else await canvas.click({position:pos})
   assert.match(await p.innerText('#fieldMatch'),/^左.*ZA-\d+.*网格面/)
   await center()
   await shot('field-projection-'+i+'-'+phone)
   if(i!==2)await tap('#fieldClear')
 }
 await tap('#fieldFile summary')
 const pending=p.waitForEvent('download')
 await tap('#fieldSaveView')
 const data=await readFile(await (await pending).path(),'utf8')
 const pose=JSON.parse(data)
 assert(pose.direction[1]>.9999)
 assert(!/ZA-|triangle|point|surface|marked/.test(data))
 await p.setInputFiles('#fieldUpload',{name:'pose.json',mimeType:'application/json',buffer:Buffer.from(data)})
 await tap('#fieldApply')
 assert(await p.isHidden('#fieldProbe'))
 await p.locator('#fieldPlanes button').nth(0).press('Enter')
 assert.match(await p.innerText('#fieldMatch'),/^左/)
 await tap('#fieldOther')
 assert(await p.isHidden('#fieldProbe'))
 assert(await p.isDisabled('#fieldAim'))
 await p.locator('#fieldPlanes button').nth(1).press('Enter')
 assert.match(await p.innerText('#fieldMatch'),/^右/)
 await center()
 if(phone){
   for(const [width,height] of [[568,320],[727,393],[844,390],[320,568],[original.width,original.height]]){
     await p.setViewportSize({width,height})
     await wait(420)
     await inspect()
     await center()
     if(width===727)await shot('field-projection-landscape')
   }
 }
 await tap('#fieldCheck summary')
 await p.waitForSelector('#fieldProbe',{state:'hidden'})
 await tap('#close')
},{phone,viewport:phone?{width:360,height:690}:undefined})
