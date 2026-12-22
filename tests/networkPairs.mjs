import {preview} from './preview.mjs'
import {pairReference} from '../src/bodyLinks.js'
import {edges} from '../src/graph.js'
import assert from 'node:assert/strict'

// Check actual tap targets, including the controls floating over the model.
const pairs=edges.filter(e=>pairReference(e.id))
assert.equal(pairs.length,15)
for(const [width,height] of [[320,568],[667,375],[1366,768]])await preview(async({p,tap,shot})=>{
 const missed=[]
 await tap('#pins [data-region=chest]')
 await tap('[data-sys="0"]')
 for(const {from,to,id} of pairs){
   if(!await p.locator('.bodyTopics').evaluate(b=>b.open))await tap('.bodyTopics summary')
   await tap('.bodyTopics [data-body-topic="'+from+'"]')
   await tap('#netFind')
   await p.fill('#netTarget',to)
   await tap('[data-target="'+to+'"]')
   assert.equal(await p.locator('#netList .netRow [aria-pressed=true]').getAttribute('data-relation'),id)
   await tap('#netBody')
   // Wait for the 500 ms camera movement and two stable layout frames.
   await p.evaluate(()=>new Promise((resolve,reject)=>{
     const start=performance.now()
     let previous
     function frame(now){
       const labels=[...document.querySelectorAll('.linkedBodyLabel')].filter(el=>el.offsetWidth)
       const layout=JSON.stringify(labels.map(el=>el.getBoundingClientRect()))
       if(now-start>=500&&labels.length===2&&layout===previous)return resolve()
       if(now-start>3000)return reject(Error('关联标签未稳定'))
       previous=layout
       requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   }))
   const visible=await p.locator('.linkedBodyLabel:visible').evaluateAll(a=>a.filter(b=>{
     const r=b.getBoundingClientRect()
     return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   }).map(b=>b.dataset.bodyTopic))
   if(visible.length!==2){
     missed.push([id,from,to,visible])
     await shot('missed-'+width+'-'+id)
   }
   if(['G28','G31'].includes(id))await shot('compare-'+width+'-'+id)
   assert.deepEqual(await p.locator('.bodyTopics [data-body-topic]').evaluateAll(bs=>bs.map(b=>b.dataset.bodyTopic)),[from,to])
   if(id==='G41'){
     // Tap the heart itself where its leader starts, not the label button.
     const {x,y}=await p.evaluate(()=>{
       const point=document.querySelector('#leaders path[d]').getPointAtLength(0)
       const rect=document.querySelector('#atlas').getBoundingClientRect()
       return {x:rect.x+point.x,y:rect.y+point.y}
     })
     if(width<1000)await p.touchscreen.tap(x,y)
     else await p.mouse.click(x,y)
     await p.waitForSelector('#networkCanvas')
     assert.match(await p.textContent('#netName'),/^心 ·/)
     await tap('#netClose')
   }
   await tap('[data-network-origin]')
 }
 assert.deepEqual(missed,[],'每组脏腑对照中的两个标签都应可直接点选')
},{phone:width<1000,viewport:{width,height}})
