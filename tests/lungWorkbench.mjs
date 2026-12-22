import {chromium} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({offline:true})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.log(e)})
 page.on('console',e=>{if(e.type()==='error')console.log(e.text())})
 await page.goto(pathToFileURL(process.env.GUANLUO_TEST_PAGES==='1'?'.work/next/validation-lung.html':'.work/lung.html').href)
 const open=async key=>{
   await page.locator('input[type=search]').fill(key)
   const row=page.locator('main details:visible').first()
   await row.locator('summary').click()
   await row.locator('button').click()
 }
 await open('LU7_R')
 const canvas=page.locator('#stage canvas')
 await canvas.waitFor()
 await page.locator('#pick').click()
 await canvas.click()
 console.log(await page.locator('#delta').innerText())
 assert.match(await page.locator('#delta').innerText(),/偏差/)
 await page.locator('[name=reviewer]').fill('测试')
 await page.locator('[name=opinion]').fill('测试意见')
 await page.locator('#form button').click()
 await page.locator('#close').click()
 const args=[]
 for(const id of ['records','notes']){
   const download=page.waitForEvent('download')
   await page.locator('#'+id).click()
   args.push('--'+id,await (await download).path())
 }
 const output=JSON.parse(execFileSync(process.execPath,['tools/review.mjs','--json',...args]))
 const t=output.tasks.find(t=>t.key==='LU7_R')
 assert.equal(t.status,'复核中')
 assert.ok(t.note.mm>=0)
 console.log(output.tasks.length,t.note.mm)
 await open('motion/branch')
 assert.match(await page.innerText('#branchStatus'),/当前左右列缺/)
 await page.selectOption('#compare','old')
 assert.match(await page.innerText('#branchStatus'),/原始左右列缺/)
 await page.selectOption('#compare','new')
 assert.match(await page.innerText('#branchStatus'),/当前左右列缺/)
 await page.locator('#play').click()
 await page.waitForFunction(()=>document.querySelector('#play').textContent==='暂停')
 await page.locator('#play').click()
 await page.setViewportSize({width:390,height:844})
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
