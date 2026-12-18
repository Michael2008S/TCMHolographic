import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,wait,shot})=>{
 await tap('#findAtlas')
 await p.fill('#findInput','右侧列缺')
 await tap('#findOption0')
 for(const [width,height] of [[844,390],[667,375],[568,320],[320,568],[390,844],[844,390]]){
  await p.setViewportSize({width,height})
  await wait(880)
  await shot('compact'+width)
  const landscape=width>height
  const controls=['findAtlas','help','topics','saved','play','seek','loop','plus','reset','commandBtn','layerBtn','guideVoice','follow',landscape?'routePicker':'sheetGrip']
  const result=await p.evaluate(ids=>{
   const rect=s=>document.querySelector(s).getBoundingClientRect()
   const viewer=rect('#viewer'),panel=rect('aside')
   const blocked=ids.filter(id=>{
    const el=document.getElementById(id),r=el.getBoundingClientRect()
    return !r.width||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   })
   return {blocked,side:viewer.right<=panel.left+1,overflow:document.documentElement.scrollWidth-innerWidth,
    overlap:Math.min(viewer.right-panel.left,rect('#motion').bottom-panel.top),zoom:parseInt(document.querySelector('#scale').textContent)}
  },controls)
  console.log(width,result)
  assert.deepEqual(result.blocked,[])
  assert.equal(result.side,landscape)
  assert(result.overlap<=1&&result.overflow<=1)
  assert(result.zoom>220)
  assert.match(await p.innerText('#content .heroRow'),/列缺/)
 }
 await tap('#play')
 await p.waitForFunction(()=>document.querySelector('#play').title.includes('暂停'))
 await tap('#play')
 await tap('#layerBtn')
 assert(await p.isVisible('#layers'))
},{viewport:{width:844,height:390}})
