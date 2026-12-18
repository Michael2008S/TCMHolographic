import {chromium,devices} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const url=process.argv[2]
await mkdir('.work',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-networking']})
try{
 for(const [name,label] of [['iPhone 13','iPhone'],['iPad Pro 11','iPad'],['Pixel 5','安卓']]){
  const device=devices[name]
  assert(device)
  const c=await browser.newContext({...device,deviceScaleFactor:1.5,...(label==='iPad'?{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'}:{})})
  const p=await c.newPage()
  p.setDefaultTimeout(40000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,100))})
  await p.goto(url)
  await p.tap('#installAtlas')
  console.log(name,await p.innerText('#steps'))
  assert((await p.innerText('#steps')).includes(label))
  await p.getByText(/离线就绪 ·/).waitFor({timeout:160000})
  await p.tap('#closeInstall')
  if(label==='iPhone'){
   await p.evaluate(async()=>{
    const key=(await caches.keys()).find(k=>k.startsWith('guanluo:'))
    await (await caches.open(key)).delete(new URL('icon-512.png',location.href).href)
    localStorage.setItem('keep','yes')
   })
   await p.reload()
   await p.tap('#installAtlas')
   await p.tap('#repairCache')
   await p.getByText(/离线就绪 ·/).waitFor()
   assert.equal(await p.evaluate(()=>localStorage.getItem('keep')),'yes')
   await p.tap('#closeInstall')
  }
  await c.setOffline(true)
  await p.tap('.enter')
  await p.waitForSelector('#loading',{state:'hidden'})
  await p.waitForTimeout(750)
  await p.screenshot({path:'.work/'+label+'-atlas.png'})
  await p.tap('#findAtlas')
  await p.fill('#findInput','右侧列缺')
  await p.tap('#findOption0')
  assert.match(await p.innerText('#content .heroRow'),/列缺\s*LU7/)
  assert.match(await p.innerText('#content'),/右侧/)
  await p.tap('#home')
  await p.waitForTimeout(850)
  await p.tap('#fullscreen')
  await p.waitForSelector('#leaveFocus')
  await p.waitForTimeout(900)
  const s=await c.newCDPSession(p)
  const {width,height}=p.viewportSize()
  const send=(type,coords)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:coords.map(([x,y],id)=>({x,y,id}))})
  const mid=width*.5,y=height*.55
  const drag=async points=>{
   await send('touchStart',points(0))
   for(let i=1;i<=6;i++)await send('touchMove',points(i))
   await send('touchEnd',[])
   await p.waitForTimeout(500)
  }
  const read=id=>p.locator('#'+id).textContent()
  const before=await read('viewSide')
  await drag(i=>[[mid+width*.04*i,y]])
  assert.notEqual(await read('viewSide'),before)
  const zoom=await read('scale')
  await drag(i=>[[mid-32-i*11,y],[mid+32+i*11,y]])
  console.log(name,zoom,await read('scale'))
  assert.notEqual(await read('scale'),zoom)
  await p.setViewportSize({width:height,height:width})
  await p.waitForTimeout(650)
  await p.tap('#leaveFocus')
  await p.setViewportSize({width,height})
  await p.waitForTimeout(800)
  await p.tap('#pins [data-region=hand]')
  await p.waitForSelector('.atlasTabs')
  assert.deepEqual(errors,[])
  console.log(name,'offline gestures OK')
  await c.close()
 }
}finally{await browser.close()}
