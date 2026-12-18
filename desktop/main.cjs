const {app,BrowserWindow,dialog,shell,session}=require('electron')
const {fork}=require('node:child_process')
const {join}=require('node:path')
const {existsSync}=require('node:fs')
const {randomBytes}=require('node:crypto')
const smoke=process.argv.includes('--smoke-test')
// A test profile must not connect to, close or compete with the user's app.
const stage=process.argv.includes('--stage-check')&&process.argv.some(v=>v.startsWith('--user-data-dir=')&&v.length>16)
const port=smoke?4187:stage?4188:4177
const origin='http://127.0.0.1:'+port
const service=join(process.resourcesPath,'guanluo')
const secret=randomBytes(24).toString('hex')
let window,worker,stopping=false
if(smoke)app.setPath('userData',require('node:fs').mkdtempSync(join(app.getPath('temp'),'guanluo-test-')))
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{window?.restore();window?.focus()})
 app.on('before-quit',()=>{stopping=true;worker?.kill()})
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(boot).catch(failed)
}
function failed(error){
 if(stopping)return
 stopping=true
 worker?.kill()
 if(smoke||stage){console.error(error);app.exit(1);return}
 dialog.showErrorBox('观络未能启动','本机服务未能连接。请检查 4177 端口是否已被占用，关闭冲突程序后重新启动。\n'+String(error.message))
 app.quit()
}
async function boot(){
 const user=app.getPath('userData')
 if(smoke&&process.env.GUANLUO_SMOKE_GGUF){
   const fs=require('node:fs')
   fs.mkdirSync(join(user,'models'),{recursive:true})
   fs.copyFileSync(process.env.GUANLUO_SMOKE_GGUF,join(user,'models','teacher.gguf'))
 }
 const env={...process.env,ELECTRON_RUN_AS_NODE:'1',GUANLUO_HOME:join(user,'models'),GUANLUO_PORT:String(port),GUANLUO_SECRET:secret,GUANLUO_TEACHER:'0',GUANLUO_MODEL:existsSync(join(service,'.work','match'))?'apple-local':''}
 delete env.NODE_OPTIONS
 delete env.NODE_PATH
 worker=fork(join(service,'tools','serve.mjs'),[],{env,cwd:user,execArgv:[],windowsHide:true})
 worker.once('exit',()=>failed(Error('本机服务已退出')))
 await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('启动超时')),60000)
   worker.once('message',m=>{
     clearTimeout(timer)
     const meta=require('./package.json')
     if(!m.ready)return reject(Error('启动失败'))
     if(m.version!==meta.version||m.id!==meta.guanluoBuild)return reject(Error('应用和图谱版本不符，请重新复制完整的观络应用。'))
     resolve()
   })
   worker.once('error',reject)
 })
 const profile=session.defaultSession
 profile.webRequest.onBeforeSendHeaders((details,done)=>{
   if(details.url.startsWith(origin+'/')||details.url.startsWith('ws://127.0.0.1:'+port+'/')){
     details.requestHeaders['X-Desktop-Session']=secret
     done({requestHeaders:details.requestHeaders})
   }else done({cancel:/^(https?|wss?):/.test(details.url)})
 })
 profile.setPermissionCheckHandler((wc,name,url)=>name==='media'&&url===origin&&wc===window?.webContents)
 profile.setPermissionRequestHandler(async(wc,name,reply,detail)=>{
   if(wc!==window?.webContents||wc.getURL()!==origin+'/'||name!=='media'||detail.mediaTypes?.join()!=='audio')return reply(false)
   const choice=await dialog.showMessageBox(window,{type:'question',message:'允许使用麦克风进行本机听写？',buttons:['取消','允许'],cancelId:0})
   reply(choice.response===1)
 })
 const meta=require('./package.json')
 const stats=meta.stats&&!smoke&&!stage
 window=new BrowserWindow({width:1400,height:900,minWidth:900,minHeight:650,backgroundColor:'#08151d',autoHideMenuBar:true,show:false,webPreferences:{...(stats?{preload:join(__dirname,'stats-preload.cjs')}:{}),nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false}})
 window.removeMenu()
 const page=window.webContents
 if(stats)require('./analytics.cjs').attachStats(page,meta,require('electron'))
 page.on('will-navigate',(e,url)=>{if(url!==origin+'/')e.preventDefault()})
 page.setWindowOpenHandler(({url})=>{
   if(/^https:\/\//.test(url)){
     dialog.showMessageBox(window,{message:'在系统浏览器中联网查看资料？',detail:url,buttons:['取消','打开'],cancelId:0}).then(({response})=>{if(response===1)shell.openExternal(url)})
   }
   return {action:'deny'}
 })
 await window.loadURL(origin+'/')
 if(!smoke){window.show();return}
 const result=await page.executeJavaScript(`(async()=>{
   const $=s=>document.querySelector(s)
   for(let i=0;i<300&&!$('#loading')?.hidden;i++)await new Promise(r=>setTimeout(r,100))
   if(!$('#loading')?.hidden||typeof require!=='undefined')throw Error('三维加载或隔离检查失败')
   $('#pins [data-region=hand]').click()
   if(!$('.atlasTabs'))throw Error('手部探索失败')
   $('#models').click()
   for(let i=0;i<100&&!$('[data-op=pick]');i++)await new Promise(r=>setTimeout(r,100))
   if(!$('[data-op=pick]'))throw Error('本机模型服务不可用')
   return 'GUANLUO_READY'
 })()`)
 if(process.env.GUANLUO_SMOKE_GGUF){
   const mode=await page.executeJavaScript(`(async()=>{
     const req=async(name,opts)=>await (await fetch(name,{method:'POST',...opts})).json()
     const status=await req('/models/qwen',{headers:{'X-Guanluo':document.body.dataset.models}})
     if(status.provider!=='qwen')throw Error(status.error)
     return (await req('/teach',{headers:{'Content-Type':'application/json'},body:JSON.stringify({q:'甘草归哪些经',previous:[]})})).mode
   })()`)
   if(mode!=='generated')throw Error('推理检查失败')
   console.log('GUANLUO_AI_READY')
 }
 console.log(result)
 stopping=true;worker.kill();app.exit(result==='GUANLUO_READY'?0:1)
}
