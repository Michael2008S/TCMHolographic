// Run with an unpacked Electron runtime and a fresh, throwaway profile.
// Replace all analytics traffic inside that profile. Never access live GA.
const {app,BrowserWindow,session}=require('electron')
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {mkdtempSync,readFileSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {attachStats}=require('../desktop/analytics.cjs')
app.setPath('userData',mkdtempSync(resolve(tmpdir(),'guanluo-electron-stats-')))
const delay=ms=>new Promise(done=>setTimeout(done,ms))
async function until(fn){
 for(let i=0;i<100;i++){if(await fn())return;await delay(100)}
 throw Error('统计窗口状态未达到预期')
}
app.whenReady().then(async()=>{
 const {stageStats}=await import('../desktop/stats-build.mjs')
 const dir=app.getPath('userData')
 const cached=process.env.GUANLUO_TEST_TAG
 const stats=await stageStats(dir,'darwin',cached?'G-ZGDM9XL78C':'G-TEST123456')
 const meta={version:'2.1.0-test',stats}
 const ui=session.defaultSession
 ui.protocol.handle('http',()=>new Response('<body><canvas id="atlas"></canvas><button id="plus">+</button><dialog id="dialog"><section id="manual"></section></dialog><input value="不上传"></body>',{headers:{'Content-Type':'text/html;charset=utf-8'}}))
 const win=new BrowserWindow({show:false,webPreferences:{preload:resolve(dir,'stats-preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 const page=win.webContents
 const js=s=>page.executeJavaScript(s)
 const isolated=session.fromPartition('persist:guanluo-ga-'+stats.id)
 const requests=[],hits=[]
 isolated.fetch=async req=>{
   if(req.url.includes('/g/collect')){
     const u=new URL(req.url)
     const body=req.body?await req.text():''
     hits.push(u.search+'&'+body)
     return new Response(null,{status:204})
   }
   requests.push(req.url)
   if(cached)return new Response(readFileSync(cached),{headers:{'Content-Type':'application/javascript'}})
   return new Response('window.mockGoogle=true',{headers:{'Content-Type':'application/javascript'}})
 }
 attachStats(page,meta,require('electron'))
 await win.loadURL('http://127.0.0.1:4177/')
 const hidden=()=>BrowserWindow.getAllWindows().find(w=>w!==win)
 await until(()=>requests.length===1)
 await js('document.getElementById("plus").click()')
 const read=()=>hidden().webContents.executeJavaScript('dataLayer.filter(x=>x[0]==="event").map(x=>[x[1],x[2]])')
 await until(async()=>(await read()).length>=4)
 const events=await read()
 assert.deepEqual(events.map(x=>x[0]),['page_view','atlas_enter','body_interact','explore_active'])
 assert(events.every(x=>x[1].app_platform==='macos'&&x[1].ui_language==='zh-CN'&&x[1].entry_mode==='classic'))
 assert(!JSON.stringify(events).includes('不上传'))
 assert.equal(await hidden().webContents.executeJavaScript('document.querySelector("input")===null&&typeof require==="undefined"'),true)
 await js('document.documentElement.lang="en"')
 await until(()=>js('document.getElementById("desktopStats")?.textContent.includes("Usage statistics")').catch(()=>false))
 if(cached){
   await until(()=>hits.some(hit=>hit.includes('en=body_interact')))
   const data=hits.join('&')
   for(const key of ['en=page_view','en=atlas_enter','en=explore_active','ep.app_platform=macos','ep.site_domain=desktop','ep.app_version=2.1.0-test'])assert(data.includes(key),key)
   assert.equal(data.match(/en=page_view/g).length,1)
   assert(!data.includes('127.0.0.1'))
 }
 await js('document.getElementById("desktopStats").click()')
 await until(()=>!hidden())
 page.reload()
 await until(()=>js('document.getElementById("desktopStats")?.getAttribute("aria-checked")==="false"').catch(()=>false))
 assert(!hidden())
 await js('document.getElementById("desktopStats").click()')
 await until(()=>requests.length===2)
 await js('document.getElementById("desktopStats").click()')
 await until(()=>!hidden())
 console.log('桌面统计隔离、事件顺序、退出、重启和重新开启通过')
 app.exit(0)
}).catch(e=>{console.error(e);app.exit(1)})
