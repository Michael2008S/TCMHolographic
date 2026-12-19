import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true,viewport:{width:1120,height:840}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.goto(pathToFileURL('.work/center.html').href)
 const buttons=page.locator('[data-detail]')
 for(const [i,btn] of (await buttons.all()).entries()){
   await btn.click()
   const modal=page.locator('#localAnatomy')
   const canvas=modal.locator('canvas')
   const before=await canvas.screenshot({path:'.work/detail-'+i+'.png'})
   await modal.locator('[data-layers] button').first().click()
   assert.ok(!(await canvas.screenshot()).equals(before))
   await modal.locator('[data-close]').click()
   await modal.waitFor({state:'detached'})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
