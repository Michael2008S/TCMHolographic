import assert from 'node:assert/strict'
import {once} from 'node:events'
import {serve} from '../tools/pwa-server.mjs'
import {preview} from './preview.mjs'

const server=process.argv[2]?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(server)await once(server,'listening')
const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/'

try{
 await preview(async({p,tap,wait,ask,shot})=>{
   const other=[]
   p.on('request',r=>{
     const u=new URL(r.url())
     if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(url).origin)other.push(u.origin)
   })
   // Start from chest-only geometry. The lower trunk may still be on demand.
   await tap('#pins [data-region=chest]')
   await tap('[data-organ=lungs]')
   await tap('#bodyRelation')
   await tap('#netFind')
   await p.fill('#netTarget','大肠')
   await tap('[data-target="大肠"]')
   await tap('#netSave')
   await tap('#netBody')
   const linked=()=>p.waitForFunction(()=>document.querySelectorAll('.linkedBodyLabel:not([hidden])').length===2)
   await linked()
   await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
   await p.context().setOffline(true)
   assert((await p.reload()).fromServiceWorker())
   await p.waitForSelector('#loading',{state:'hidden'})
   await tap('#saved')
   await tap('[data-saved-path]')
   await p.waitForSelector('#networkCanvas')
   assert.match(await p.textContent('#netName'),/^肺 ↔ 大肠/)
   assert.equal(await p.getAttribute('#netSave','aria-pressed'),'true')
   await tap('#netBody')
   await linked()
   await wait(760)
   await tap('#openPocket')
   await ask('肺和大肠哪个更靠上')
   assert.match(await p.textContent('#pocketAnswer'),/肺轮廓的采样中心更靠上/)
   await shot('offline-network-spatial')
   await tap('#pocketClose')
   await tap('[data-network-return]')
   await p.waitForSelector('#netSpace .netPoint[style*="translate3d"]:visible')
   // Lose the graph context while retaining the independent body renderer.
   await p.evaluate(()=>document.getElementById('networkCanvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
   const checkFallback=async()=>{
     await p.waitForSelector('#netSurface:visible')
     assert(await p.isDisabled('#net3d'))
     assert.equal(await p.locator('#networkCanvas').count(),0)
     assert.match(await p.textContent('#netDetail'),/G31/)
     await tap('#netBody')
     await linked()
   }
   await checkFallback()
   // Reopen the saved flat view. Queue context loss just ahead of the new
   // canvas's first draw, before webglcontextlost can dispatch its event.
   await tap('[data-network-return]')
   await p.waitForSelector('#netSurface:visible')
   await p.evaluate(()=>{
     document.getElementById('net3d').addEventListener('click',()=>{
       requestAnimationFrame(()=>{
         const gl=document.getElementById('networkCanvas')?.getContext('webgl2')
         const first=!document.querySelector('#netSpace .netPoint[style*="translate3d"]')
         gl?.getExtension('WEBGL_lose_context')?.loseContext()
         window.earlyGraphLoss=first&&gl?.isContextLost()
       })
     },{capture:true,once:true})
   })
   await tap('#net3d')
   await p.waitForFunction(()=>window.earlyGraphLoss!==undefined)
   assert.equal(await p.evaluate(()=>window.earlyGraphLoss),true)
   await checkFallback()
   await tap('#home')
   await tap('#pins [data-region=hand]');await tap('[data-study=wrist]')
   await p.waitForSelector('#studyLabel')
   await tap('#openPocket')
   await ask('金色的是什么')
   assert.match(await p.textContent('#pocketAnswer'),/左手舟骨/)
   await ask('换到另一只手')
   await p.waitForFunction(()=>document.getElementById('studyLabel').textContent==='右手舟骨')
   await tap('#pocketClose')
   await tap('#bodyRelation')
   await p.waitForSelector('#networkCanvas')
   assert.match(await p.textContent('#netSide'),/右侧/)
   assert.deepEqual(other,[])
 },{url,phone:true,viewport:{width:390,height:844}})
}finally{
 server?.close()
 server?.closeAllConnections()
}
