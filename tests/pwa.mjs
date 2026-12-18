import {serve} from '../tools/pwa-server.mjs'
import {chromium} from 'playwright'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,rm} from 'node:fs/promises'
const server=serve(new URL('../release/pwa/',import.meta.url),0)
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
await mkdir('.work',{recursive:true})
const profile=await mkdtemp('.work/pwa-')
const launch=()=>chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
let context
try{
 for(const offline of [false,true]){
  context=await launch()
  if(offline)await context.setOffline(true)
  const page=context.pages()[0]
  const errors=[]
  page.on('pageerror',e=>{console.log(e.message.slice(0,200));errors.push(e.message)})
  const response=await page.goto(url)
  console.log('loaded',offline,response.status(),await page.locator('#cacheState').textContent({timeout:2000}))
  if(offline)assert(response.fromServiceWorker())
  await page.waitForSelector('#loading',{state:'hidden'})
  await page.click('#installAtlas',{timeout:10000})
  await page.getByText(/离线就绪 ·/).waitFor({timeout:15000})
  await page.click('#closeInstall')
  await page.click('#pins [data-region=hand]')
  await page.waitForSelector('.atlasTabs')
  if(!offline){
   const cdp=await context.newCDPSession(page)
   const {installabilityErrors:errors}=await cdp.send('Page.getInstallabilityErrors')
   console.log('Chrome 安装检查',errors)
   assert.deepEqual(errors,[])
  }
  assert.deepEqual(errors,[])
  console.log(offline?'关闭服务并断网，重启 Chrome 后三维手部探索通过':'首次缓存与安装引导通过')
  await context.close()
  if(!offline){server.close();server.closeAllConnections()}
 }
}finally{server.close();await context?.close();await rm(profile,{recursive:true,force:true})}
