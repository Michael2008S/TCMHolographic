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
 await page.locator('#leftPoint').click()
 await page.locator('#refLibrary summary').click()
 await page.locator('#refPick').click()
 await page.locator('#stage canvas').click()
 await page.fill('#refName','演示点')
 await page.locator('#refSave').click()
 assert.equal(await page.locator('#refList option').count(),2)
 const download=page.waitForEvent('download')
 await page.locator('#refExport').click()
 const file=await (await download).path()
 await page.locator('#refRemove').click()
 assert.equal(await page.locator('#refList option').count(),1)
 await page.setInputFiles('#refImport',file)
 await page.waitForFunction(()=>document.querySelector('#refList').options.length===2)
 await page.selectOption('#refList',{index:1})
 assert.equal(await page.inputValue('#refName'),'演示点')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
