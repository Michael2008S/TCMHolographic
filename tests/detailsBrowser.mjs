import {chromium} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true,viewport:{width:1120,height:840}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 await page.goto(pathToFileURL(process.env.GUANLUO_TEST_PAGES==='1'?'.work/next/validation-center.html':'.work/center.html').href)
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
 for(const [name,x] of [['参照甲',.47],['参照乙',.52]]){
   await page.selectOption('#refList','')
   await page.locator('#refPick').click()
   const canvas=page.locator('#stage canvas'),box=await canvas.boundingBox()
   await canvas.click({position:{x:box.width*x,y:box.height/2}})
   await page.fill('#refName',name)
   await page.fill('#refBasis','模拟关联测试')
   await page.selectOption('#refKind','肌腱参照')
   await page.locator('#refSave').click()
 }
 await page.selectOption('#refEnd',{index:1})
 await page.locator('#associate').click()
 await page.waitForFunction(()=>document.querySelector('#assocInfo').textContent.includes('待复核'))
 assert.equal(await page.locator('#assocList option').count(),1)
 await page.locator('#assocRemove').click()
 assert.equal(await page.locator('#assocList option').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
