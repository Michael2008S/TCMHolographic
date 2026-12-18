import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {framingKeys} from '../src/film.js'

for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 await tap('#findAtlas')
 await p.fill('#findInput','左侧列缺')
 await tap('#findOption0')
 await wait(980)
 if(!phone){
   // Put the selected point where its default upper-right label would be
   // hidden by Share. Keep checking during damping, not just the last frame.
   const [sx,sy,dx,dy,targetX]=await p.evaluate(()=>{
     const rect=id=>document.querySelector(id).getBoundingClientRect()
     const atlas=rect('#atlas'),share=rect('#shareScene')
     const [x,y]=document.querySelector('#leaders path.active').getAttribute('d').slice(1).split(' ').map(Number)
     const toX=share.left+share.width/2-71,toY=share.top+share.height/2+56
     window.testOverlaps=[]
     const tick=()=>{
       for(const b of document.querySelectorAll('#labels button:not([hidden])')){
         const a=b.getBoundingClientRect()
         if(a.left<share.right&&a.right>share.left&&a.top<share.bottom&&a.bottom>share.top){
           window.testOverlaps.push(b.getAttribute('aria-label'))
         }
       }
       window.checkLabels=requestAnimationFrame(tick)
     }
     tick()
     return [atlas.x+atlas.width*.34,atlas.y+atlas.height*.68,toX-atlas.x-x,toY-atlas.y-y,toX-atlas.x]
   })
   await p.mouse.move(sx,sy)
   await p.mouse.down({button:'right'})
   await p.mouse.move(sx+dx,sy+dy,{steps:9})
   await p.mouse.up({button:'right'})
   await p.waitForFunction(x=>{
     const d=document.querySelector('#leaders path.active')?.getAttribute('d')
     return d&&Math.abs(parseFloat(d.slice(1))-x)<8
   },targetX)
   await wait(450)
   await shot('label-clearance')
   const overlaps=await p.evaluate(()=>{cancelAnimationFrame(window.checkLabels);return window.testOverlaps})
   assert.deepEqual(overlaps,[])
   const label=p.locator('#labels button.active:not([hidden])')
   assert.match(await label.getAttribute('aria-label'),/列缺/)
   assert(await label.evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}))
 }
 await tap('#layerBtn');await tap('#showFrameRate');await tap('#layerBtn')
 const sizes=phone?[[390,844],[320,568],[844,390],[568,320],[768,1024]]:[[1440,900],[1160,695],[1024,748],[900,618]]
 for(const [width,height] of sizes){
   await p.setViewportSize({width,height});await wait(720)
   const overlap=await p.evaluate(selectors=>{
     const rect=el=>el.getBoundingClientRect()
     const el=document.getElementById('frameRate'),a=rect(el),frame=rect(document.getElementById('atlas'))
     if(!a.width||!a.height||getComputedStyle(el).visibility!=='visible'||a.top<frame.top||a.left<frame.left||a.bottom>frame.bottom||a.right>frame.right)return ['未显示在画布内']
     return [...selectors.filter(s=>s!=='#frameRate').map(s=>document.querySelector(s)),...document.querySelectorAll('#labels button:not([hidden])')]
       .filter(o=>o&&o!==el&&getComputedStyle(o).visibility==='visible')
       .filter(o=>{const b=rect(o);return b.width&&b.height&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top})
       .map(o=>o.id||o.className)
   },framingKeys)
   assert.deepEqual(overlap,[],width+' '+overlap)
   if([390,568,1440].includes(width))await shot('meter-clearance-'+width)
 }
},{phone})
