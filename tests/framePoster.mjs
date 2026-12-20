import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {publicAtlas} from '../src/shareLink.js'

await preview(async({p,tap,wait,shot})=>{
 const hashes=new Set()
 for(const [name,id] of [['充盈','fill'],['射血','eject'],['等容','closed']]){
   if(!hashes.size)await p.evaluate(()=>location.hash='#scene/1/study/cardiac/L/4/1')
   await p.getByRole('button',{name,exact:true}).click()
   await wait(900)
   await tap('#shareScene')
   const link=publicAtlas+'#scene/1/study/cardiac/L/4/1~hold.'+id
   assert.equal(await p.inputValue('#sceneURL'),link)
   assert.match(await p.textContent('#mediaProof'),/心动周期/)
   await tap('#makePoster')
   await p.waitForSelector('#posterView:visible',{timeout:30000})
   const pixels=await p.locator('#posterView').evaluate(async img=>{
      await img.decode()
      const c=document.createElement('canvas');c.width=c.height=248
      const ctx=c.getContext('2d')
      ctx.drawImage(img,783,1072,248,248,0,0,248,248)
      return Array.from(ctx.getImageData(0,0,248,248).data)
   })
   assert.equal(jsQR(Uint8ClampedArray.from(pixels),248,248)?.data,link)
   const pending=p.waitForEvent('download')
   await tap('#saveMedia')
   const dl=await pending
   assert(dl.suggestedFilename().includes(name))
   await dl.saveAs('.work/next/valve-'+id+'-poster.png')
   hashes.add(link)
   if(id==='eject'){
      await tap('#makeBook')
      const view=p.frameLocator('#bookView')
      await view.locator('h1').waitFor({timeout:45000})
      assert.match(await view.locator('h1').innerText(),/定格射血/)
      assert.equal(await view.locator('footer a').first().getAttribute('href'),link)
      assert.match(await view.locator('article').textContent(),/房室瓣关/)
      await shot('valve-book-frame')
   }
   await tap('#closeShare')
 }
 assert.equal(hashes.size,3)
})
