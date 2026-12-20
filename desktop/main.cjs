const {app,BrowserWindow,dialog,shell,session}=require('electron')
const {fork}=require('node:child_process')
const {join}=require('node:path')
const {randomBytes}=require('node:crypto')
const {access}=require('node:fs/promises')
const {issue,problem,waitForService}=require('./startup.cjs')
const meta=require('./package.json')
const smoke=process.argv.includes('--smoke-test')
// A test profile must not connect to, close or compete with the user's app.
const separate=process.argv.some(v=>v.startsWith('--user-data-dir=')&&v.length>16)
const stage=process.argv.includes('--stage-check')&&separate
const port=smoke?4187:stage?4188:4177
const origin='http://127.0.0.1:'+port
const service=join(process.resourcesPath,'guanluo')
let window,worker,stopping=false,secret=null,generation=0,lastError
const support=require('./maintenance.cjs').maintenance(require('electron'),meta,()=>({ready:!!secret,code:lastError}))
if(smoke)app.setPath('userData',require('node:fs').mkdtempSync(join(app.getPath('temp'),'guanluo-test-')))
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{window?.restore();window?.focus()})
 app.on('before-quit',()=>{stopping=true;stopService()})
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(start).catch(()=>app.exit(1))
}
function stopService(){
 ++generation
 secret=null
 const previous=worker
 worker=null
 if(previous&&!previous.killed)previous.kill()
}
function start(){
 if(stopping)return
 const id=++generation
 const fail=e=>{if(!stopping&&id===generation)failed(e).catch(()=>app.exit(1))}
 boot(id,fail).catch(fail)
}
async function failed(error){
 stopService()
 const {code,message,detail}=issue(error)
 lastError=code
 if(smoke||stage){console.error('GUANLUO_START_'+code);app.exit(1);return}
 const visible=window?.isVisible()
 while(!stopping){
   const {response}=await dialog.showMessageBox({
     type:'warning',title:'观络 · '+code,message,
     detail:detail+(visible?'\n重试会重新加载图谱，未保存的操作可能丢失。':''),
     buttons:[visible?'重试并重新载入':'重试','退出','导出诊断…'],defaultId:0,cancelId:1
   })
   if(response===2){await support.diagnostics();continue}
   if(response===0)start()
   else app.quit()
   return
 }
}
async function boot(id,fail){
 const user=app.getPath('userData')
 const file=join(service,'service-entry.cjs')
 await access(file)
 if(id!==generation||stopping)return
 const token=randomBytes(24).toString('hex')
 const env={...process.env,ELECTRON_RUN_AS_NODE:'1',GUANLUO_HOME:join(user,'models'),GUANLUO_PORT:String(port),GUANLUO_SECRET:token,GUANLUO_TEACHER:'0',GUANLUO_MODEL:''}
 // Reuse the Mac service's Keychain settings when the desktop has no profile.
 // Never share user configuration with smoke tests or staged profiles.
 if(process.platform==='darwin'&&!smoke&&!separate){
   const {existsSync}=require('node:fs')
   const shared=join(app.getPath('home'),'.guanluo')
   if(!existsSync(join(env.GUANLUO_HOME,'deepseek.json'))&&existsSync(join(shared,'deepseek.json')))env.GUANLUO_HOME=shared
 }
 // Smoke checks must never inherit a paid cloud account.
 if(smoke||separate){delete env.DEEPSEEK_API_KEY;delete env.GUANLUO_DEEPSEEK_MODEL}
 delete env.NODE_OPTIONS
 delete env.NODE_PATH
 worker=fork(file,['--deepseek-only','--dictation'],{
   env,cwd:user,execArgv:[],windowsHide:true,stdio:['ignore','ignore','ignore','ipc']
 })
 await waitForService(worker,meta,fail)
 if(id!==generation||stopping)return
 secret=token
 if(!window||window.isDestroyed())createWindow()
 try{await window.loadURL(origin+'/')}catch{throw problem('PAGE')}
 if(id!==generation||stopping)return
 const page=window.webContents
 if(!smoke){
   window.show()
   if(!stage)support.onLaunch()
   return
 }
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
function createWindow(){
 const profile=session.defaultSession
 profile.webRequest.onBeforeSendHeaders((details,done)=>{
   if(details.url.startsWith(origin+'/')||details.url.startsWith('ws://127.0.0.1:'+port+'/')){
     if(!secret)return done({cancel:true})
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
 const stats=meta.stats&&!smoke&&!stage
 window=new BrowserWindow({width:1400,height:900,minWidth:900,minHeight:650,backgroundColor:'#08151d',autoHideMenuBar:smoke||stage,show:false,webPreferences:{...(stats?{preload:join(__dirname,'stats-preload.cjs')}:{}),nodeIntegration:false,contextIsolation:true,sandbox:true,webviewTag:false}})
 if(smoke||stage)window.removeMenu()
 else support.install()
 const page=window.webContents
 page.on('render-process-gone',(_,detail)=>{
   if(!stopping&&secret&&!window.isDestroyed())failed(problem(detail.reason==='oom'?'MEMORY':'PAGE')).catch(()=>app.exit(1))
 })
 if(stats)require('./analytics.cjs').attachStats(page,meta,require('electron'))
 page.on('will-navigate',(e,url)=>{if(url!==origin+'/')e.preventDefault()})
 page.setWindowOpenHandler(({url})=>{
   if(/^https:\/\//.test(url)){
     dialog.showMessageBox(window,{message:'在系统浏览器中联网查看资料？',detail:url,buttons:['取消','打开'],cancelId:0}).then(({response})=>{if(response===1)shell.openExternal(url)})
   }
   return {action:'deny'}
 })
}
