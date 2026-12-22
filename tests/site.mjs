import {wristLines} from '../src/wristQuiz.js'
import {chromium} from './chrome.mjs'
import {mkdtemp,mkdir,rm} from 'node:fs/promises'
import assert from 'node:assert/strict'
const url=process.argv[2]
assert(url.endsWith('/'))
await mkdir('.work',{recursive:true})
const dir=await mkdtemp('.work/site-test-')
let c
try{
 for(const offline of [false,true]){
  c=await chromium.launchPersistentContext(dir,{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
  if(offline)await c.setOffline(true)
  const p=c.pages()[0],errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,100))})
  p.setDefaultTimeout(60000)
  const res=await p.goto(url)
  assert.equal(res.status(),200)
  if(offline)assert(res.fromServiceWorker())
  await p.click('#start')
  await p.click('#start')
  await p.click('#installAtlas')
  await p.getByText(/离线就绪 ·/).waitFor({timeout:150000})
  await p.click('#closeInstall')
  if(!offline){
   const session=await c.newCDPSession(p)
   const data=await session.send('Page.getInstallabilityErrors')
   console.log('installability',data)
   assert.deepEqual(data.installabilityErrors,[])
   for(const width of [1280,390]){
    await p.setViewportSize({width,height:800})
    await p.waitForTimeout(650)
    assert.equal(await p.locator('header').count(),1)
    await p.screenshot({path:'.work/web-'+width+'.png'})
    assert(await p.locator('.enter').isVisible())
   }
   await p.setViewportSize({width:1280,height:800})
  }
  assert.match(await p.title(),/观察中医的文化脉络/)
  await p.setViewportSize({width:320,height:568})
  await p.click('#more')
  assert.equal(await p.locator('#handReadings a').count(),2)
  assert(await p.locator('#notes').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await p.screenshot({path:'.work/next/site-classics-'+offline+'.png'})
  for(const r of wristLines){
    const a=p.locator('#handReadings a').filter({hasText:r.line})
    assert.equal(await a.getAttribute('href'),'./atlas.html#scene/1/reading/'+r.key+'/plain')
    await a.click()
    await p.waitForSelector('#reading h3')
    assert.equal(await p.innerText('#reading h3'),r.line)
    assert.equal(await p.getAttribute('[data-reading=plain]','aria-pressed'),'true')
    const back=await p.goto(url)
    if(offline)assert(back.fromServiceWorker())
    await p.click('#more')
  }
  await p.click('#close')
  await p.setViewportSize({width:1280,height:800})
  await p.click('.enter')
  await p.waitForSelector('#loading',{state:'hidden'})
  await p.click('#pins [data-region=hand]')
  await p.waitForSelector('.atlasTabs')
  const build=await p.getAttribute('meta[name=guanluo-build]','content')
  const progress=await p.goto(url+'progress.html')
  assert.equal(progress.status(),200)
  if(offline)assert(progress.fromServiceWorker())
  assert((await p.innerText('.progressBuild')).includes(build))
  assert.equal(await p.locator('.starterTasks a[download]').count(),3)
  // The statistics page has a restrictive CSP. Verify its raw JSON by navigation.
  const summary=await p.goto(url+'review-progress.json')
  if(offline)assert(summary.fromServiceWorker())
  assert.equal((await summary.json()).build,build)
  assert.deepEqual(errors,[])
  console.log(url,offline?'offline restart OK':'online OK')
  await c.close()
 }
}finally{await c?.close();await rm(dir,{recursive:true,force:true})}
