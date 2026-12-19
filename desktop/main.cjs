const {app,BrowserWindow,dialog,shell,session}=require('electron')
const {fork}=require('node:child_process')
const {join}=require('node:path')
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
 const env={...process.env,ELECTRON_RUN_AS_NODE:'1',GUANLUO_HOME:join(user,'models'),GUANLUO_PORT:String(port),GUANLUO_SECRET:secret,GUANLUO_TEACHER:'0',GUANLUO_MODEL:''}
 // Reuse the Mac service's Keychain settings when the desktop has no profile.
 // Never share user configuration with smoke tests or staged profiles.
 if(process.platform==='darwin'&&!smoke&&!stage){
   const {existsSync}=require('node:fs')
   const shared=join(app.getPath('home'),'.guanluo')
   if(!existsSync(join(env.GUANLUO_HOME,'deepseek.json'))&&existsSync(join(shared,'deepseek.json')))env.GUANLUO_HOME=shared
 }
 // Smoke checks must never inherit a paid cloud account.
 if(smoke){delete env.DEEPSEEK_API_KEY;delete env.GUANLUO_DEEPSEEK_MODEL}
 delete env.NODE_OPTIONS
 delete env.NODE_PATH
 worker=fork(join(service,'tools','serve.mjs'),['--deepseek-only','--dictation'],{env,cwd:user,execArgv:[],windowsHide:true})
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
   if(!$('#silent').checked||$('#autoRead').getAttribute('aria-pressed')!=='false')throw Error('课堂默认静音检查失败')
   $('#openPocket').click()
   $('#pocketQuery').value='你好'
   $('#pocketForm').requestSubmit()
   if(!$('#pocketAnswer').textContent.includes('你好，我是观络')||$('#pocketCloud').hidden||$('#teacherCloud').hidden)throw Error('共享问答入口检查失败')
   $('#pocketClose').click()
   $('#pins [data-region=hand]').click()
   if(!$('.atlasTabs'))throw Error('手部探索失败')
   $('#models').click()
   if(document.body.dataset.ai!=='deepseek'||!$('#openObservation')||!$('#openWeek'))throw Error('本地版功能检查失败')
   const control='#dsKey'
   for(let i=0;i<100&&!$(control);i++)await new Promise(r=>setTimeout(r,100))
   if(!$(control))throw Error('AI 设置不可用')
   return 'GUANLUO_READY'
 })()`)
 console.log(result)
 stopping=true;worker.kill();app.exit(result==='GUANLUO_READY'?0:1)
}
