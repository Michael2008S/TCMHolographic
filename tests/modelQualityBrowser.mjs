import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 page.setDefaultTimeout(10000)
 await page.goto(pathToFileURL('.work/center.html').href)
 await page.locator('#versionOpen').click()
 const canvas=page.locator('#versionCanvas')
 const original=await canvas.screenshot()
 await page.selectOption('#versionFocus','0')
 const detail=await canvas.screenshot()
 assert.ok(!detail.equals(original))
 await page.locator('#versionReset').click()
 await page.locator('#versionClose').click()
 const initial=await page.locator('#grade').innerText()
 assert.equal(await page.locator('#routeScores tr').count(),15)
 await page.locator('#seeAuto').click()
 assert.match(await page.locator('#smoothSummary').innerText(),/自动候选/)
 await page.locator('#applySmooth').click()
 await page.locator('#close').click()
 assert.ok(await page.locator('#autoPanel').isHidden())
 await page.locator('#scan').click()
 assert.ok(await page.locator('#autoPanel').isVisible())
 assert.notEqual(await page.locator('#grade').innerText(),initial)
 assert.match(await page.locator('#grade').innerText(),/候选/)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
