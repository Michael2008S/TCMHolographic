import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

await preview(async({p,tap,ask,shot})=>{
 const check=async (part,organ,mode,side)=>{
   await tap('#openPocket')
   await ask('看看'+side+'侧'+part)
   await ask('它和'+organ+'有什么关系')
   await tap('#pocketAnswer button:has-text("查看关系图")')
   await tap(mode==='3d'?'#showNetwork':'#expandNet')
   await tap('#shareNetwork')
   assert((await p.inputValue('#sceneURL')).endsWith('/'+mode+'/'+(side==='右'?'R':'L')))
   await tap('#closeShare')
   if(mode==='3d'){
     await tap('#netSave')
     await tap('#netClose')
     await tap('#saved')
     await tap('[data-saved-path]')
     await p.waitForSelector('#netCourse')
   }
   await tap('#netCourse')
   assert((await p.innerText('#projectTitle')).includes(side+'侧'+part))
   await shot('graph-side-'+part)
   await tap('#projectStop')
 }
 await tap('#startAsk')
 await ask('看看右侧列缺')
 await ask('它和肺有什么关系')
 await tap('#pocketAnswer button:has-text("定位三维人体")')
 await tap('#shareScene')
 assert((await p.inputValue('#sceneURL')).endsWith('/route/LU/LU7/R'))
 await tap('#closeShare')
 await tap('#openPocket')
 await ask('左侧列缺和肺有什么关系')
 await tap('#pocketAnswer button:has-text("定位三维人体")')
 await tap('#shareScene')
 assert((await p.inputValue('#sceneURL')).endsWith('/route/LU/LU7/L'))
 await tap('#closeShare')
 await check('列缺','肺','3d','右')
 await check('合谷','大肠','2d','右')
 await check('足三里','胃','2d','右')
 await check('列缺','肺','2d','左')
},{phone:true,viewport:{width:390,height:664}})
