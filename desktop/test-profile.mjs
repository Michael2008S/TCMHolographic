// Test a packaged application, keeping real user data out of the test.
import {_electron} from 'playwright'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {mkdir,mkdtemp,readFile,writeFile,realpath} from 'node:fs/promises'
import {createServer} from 'node:net'
import {setTimeout as delay} from 'node:timers/promises'

const [exe,operation='roundtrip']=process.argv.slice(2)
assert(exe&&['roundtrip','before','after'].includes(operation),
 'Usage: node desktop/test-profile.mjs <application executable> [before|after|roundtrip]')
await mkdir('.work',{recursive:true})
const marker=resolve('.work','profile-'+process.platform+'-'+process.arch+'.txt')
const origin='http://127.0.0.1:4177'
const profile=operation==='after'?(await readFile(marker,'utf8')).trim():await mkdtemp(resolve('.work','test-user-'))
assert(profile.startsWith(resolve('.work','test-user-')))
assert.match(profile.slice(-6),/^[a-z0-9]{6}$/i)
const expectPath=await realpath(profile)
async function portFree(){
 for(let i=0;i<50;i++){
   const held=await new Promise((ok,reject)=>{
     const server=createServer()
     server.once('error',e=>e.code==='EADDRINUSE'?ok(true):reject(e))
     server.listen(4177,'127.0.0.1',()=>server.close(()=>ok(false)))
   })
   if(!held)return
   await delay(100)
 }
 throw Error('Port 4177 already in use or a service was left behind')
}
async function check(before){
 await portFree()
 const app=await _electron.launch({executablePath:resolve(exe),args:['--user-data-dir='+profile],timeout:120000})
 try{
   const actual=await app.evaluate(({app})=>app.getPath('userData'))
   assert.equal(await realpath(actual),expectPath,'Refusing to write outside test profile')
   const page=await app.firstWindow({timeout:90000})
   page.setDefaultTimeout(60000)
   await page.waitForSelector('#pins button')
   await page.waitForSelector('#loading',{state:'hidden'})
   assert.equal(page.url(),origin+'/')
   assert.equal(await page.evaluate(()=>typeof require),'undefined')
   const outside=await fetch(origin+'/',{signal:AbortSignal.timeout(3000)})
   assert.equal(outside.status,403)
   const click=s=>page.locator(s).click()
   await click('#models')
   await page.waitForSelector('[data-op=pick]')
   assert.equal(await realpath(resolve(await page.locator('#weightPath').innerText(),'../..')),expectPath)
   assert.match(await page.innerText('#activeModel'),/离线图谱/)
   await click('#close')
   if(before){
     await click('#stories [data-story=lu]')
     await click('#star')
     assert.equal(await page.getAttribute('#star','aria-pressed'),'true')
     await click('#teacherBtn')
     await click('#openLearning')
     await click('[data-tab=settings]')
     await page.selectOption('#pref-delay','8')
     await click('#closeLearning')
     await page.check('#silent')
     await page.selectOption('#lectureList','LU')
     await click('#lecturePlay')
     await page.waitForSelector('#lectureText')
     await click('#lectureNext')
     await page.waitForFunction(()=>JSON.parse(localStorage.getItem('guanluo.learning.v1'))?.courses.LU.index===1)
     await click('#saved')
     await page.waitForTimeout(500)
   }else{
     await click('#saved')
     assert.match(await page.innerText('#savedList'),/收藏的问题 · 1/)
     assert.match(await page.innerText('#savedList'),/肺经一路经过哪里/)
     const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.learning.v1')))
     assert.equal(saved.courses.LU.index,1)
     assert.equal(saved.prefs.delay,'8')
   }
   console.log(before?'Desktop records written':'Desktop favorite, bookmark and preference restored')
 }finally{await app.close()}
 await portFree()
}
if(operation!=='after'){
 await check(true)
 if(operation==='before')await writeFile(marker,profile)
}
if(operation!=='before')await check(false)
console.log('Desktop session isolated and child service stopped')
