import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

await preview(async({p,tap,wait,shot})=>{
 assert(await p.isHidden('#resumeVisit'))
 await tap('#findAtlas')
 await p.fill('#findInput','右侧列缺')
 await tap('#findOption0')
 await wait(820)
 await tap('#saved')
 await tap('#saveVisit')
 await tap('#close')
 await p.reload({timeout:90000})
 await p.waitForSelector('#loading',{state:'hidden'})
 assert.match(await p.innerText('#resumeVisit'),/接着看.*右侧列缺/)
 for(const [width,height] of [[390,844],[390,664],[568,320],[1160,695],[320,568]]){
   await p.setViewportSize({width,height})
   await wait(420)
   const report=await p.evaluate(()=>{
     const b=document.querySelector('#resumeVisit'),r=b.getBoundingClientRect()
     return {reachable:r.y>=0&&r.bottom<=innerHeight&&r.height>=44&&r.x>=0&&r.right<=innerWidth&&
        b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)),
        first:r.bottom<=document.querySelector('#beginWalk').getBoundingClientRect().top,
        walkInView:innerHeight<550||document.querySelector('#beginWalk').getBoundingClientRect().bottom<=innerHeight,
        overflow:document.documentElement.scrollWidth-innerWidth,scrolled:scrollY}
   })
   await shot('return-'+width+'x'+height)
   assert.deepEqual(report,{reachable:true,first:true,walkInView:true,overflow:0,scrolled:0},JSON.stringify({width,height,report}))
 }
 await tap('#resumeVisit')
 await wait(650)
 assert.match(await p.textContent('#content .desc'),/右侧/)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.library.v1.visits')).recent.length),0)
},{viewport:{width:390,height:844}})
