const {join}=require('node:path')
const {readFileSync,writeFileSync}=require('node:fs')
const project='Michael2008S/TCMHolographic'
const endpoint='https://api.github.com/repos/'+project+'/releases?per_page=50'
const day=86400000
function version(s){
 const m=typeof s==='string'&&/^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})(?:-preview\.([1-9]\d{0,3}))?$/.exec(s)
 return m?[+m[1],+m[2],+m[3],m[4]?+m[4]:Infinity]:null
}
function newer(a,b){
 const i=a.findIndex((v,i)=>v!==b[i])
 return i!==-1&&a[i]>b[i]
}
function selectRelease(list,current,platform,arch){
 const local=version(current)
 if(!local||!Array.isArray(list)||list.length>50)throw Error('FORMAT')
 if(!['darwin','win32','linux'].includes(platform)||!['arm64','x64'].includes(arch)||(platform==='darwin'&&arch!=='arm64'))throw Error('TARGET')
 const suffix=platform==='darwin'?['mac-'+arch+'.dmg','mac-'+arch+'.pkg']:platform==='win32'?['win-'+arch+'-setup.exe']:['linux-'+arch+'.deb']
 let best=local,result=null
 for(const item of list){
   if(item?.draft!==false||typeof item.prerelease!=='boolean'||typeof item.tag_name!=='string'||!item.tag_name.startsWith('v'))continue
   const name=item.tag_name.slice(1),v=version(name)
   if(!v||!newer(v,best)||!Array.isArray(item.assets))continue
   if(local[3]===Infinity&&(item.prerelease||v[3]!==Infinity))continue
   const names=suffix.map(t=>'GuanLuo-'+name+'-'+t)
   if(!item.assets.some(a=>a?.state==='uploaded'&&Number.isSafeInteger(a.size)&&a.size>0&&names.includes(a.name)))continue
   best=v
   // Never navigate to a URL, release body or asset supplied by the response.
   result={version:name,preview:item.prerelease||v[3]!==Infinity,url:'https://github.com/'+project+'/releases/tag/v'+name}
 }
 return result
}
async function query(current,platform,arch,request=fetch,signal){
 const response=await request(endpoint,{
   method:'GET',redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',
   signal:signal?AbortSignal.any([AbortSignal.timeout(10000),signal]):AbortSignal.timeout(10000),
   headers:{Accept:'application/vnd.github+json','User-Agent':'GuanLuo-Desktop','X-GitHub-Api-Version':'2026-03-10'}
 })
 const max=2*1024*1024
 if(!response.ok||!response.body||Number(response.headers.get('content-length'))>max){
   await response.body?.cancel()
   throw Error('RELEASES')
 }
 const parts=[]
 let bytes=0
 for await(const chunk of response.body){
   bytes+=chunk.length
   if(bytes>max)throw Error('SIZE')
   parts.push(chunk)
 }
 return selectRelease(JSON.parse(Buffer.concat(parts).toString('utf8')),current,platform,arch)
}
function readPreference(path){
 try{
   const p=JSON.parse(readFileSync(path,'utf8'))
   if(p?.enabled===true&&Number.isSafeInteger(p.last)&&p.last>=0&&Object.keys(p).length===2)return p
 }catch{}
 return {enabled:false,last:0}
}
function updates({app,dialog,shell},current,lookup=query){
 const path=join(app.getPath('userData'),'guanluo-updates-v1.json')
 let pref=readPreference(path),checking=false,pending
 const detail='只向 GitHub 请求观络的公开发行列表。服务方可以看到连接地址。版本、平台与架构仅在本机比对，不上传记录、凭据或诊断，不会自动下载或安装。'
 const ask=async(message,action,extra=detail)=>(await dialog.showMessageBox({
   type:'question',message,detail:extra,buttons:['取消',action],defaultId:0,cancelId:0
 })).response===1
 function write(value){
   try{
     writeFileSync(path,JSON.stringify(value)+'\n',{mode:0o600})
     pref=value
     return true
   }catch{return false}
 }
 async function check(automatic=false){
   if(checking)return
   const now=Date.now()
   if(automatic&&(!pref.enabled||pref.last<=now&&now-pref.last<day))return
   checking=true
   try{
     if(!automatic&&!await ask('联网检查桌面更新？','检查更新'))return
     if(automatic){
       // Persist the cooldown before networking. If storage is unavailable,
       // skip automatic checks instead of sending on every application start.
       if(!write({enabled:true,last:now}))return
       pending=new AbortController()
     }
     const release=await lookup(current,process.platform,process.arch,undefined,pending?.signal)
     if(automatic&&(!pref.enabled||pending.signal.aborted))return
     if(!release){
       if(!automatic)await dialog.showMessageBox({type:'info',message:'在最近 50 条发行记录中未找到更高版本的匹配安装包。',detail:'当前版本 '+current,buttons:['关闭']})
       return
     }
     const message='可查看'+(release.preview?'预览版':'新版本')+' v'+release.version
     if(await ask(message,'打开发行页','当前版本 '+current+'。请在系统浏览器核对适用平台、签名及文件摘要。升级前请备份本机记录。\n'+release.url))await shell.openExternal(release.url)
   }catch{
     if(!automatic)await dialog.showMessageBox({type:'warning',message:'无法核对公开发行记录。请稍后重试。',detail:'当前版本与本机记录保持不变。',buttons:['关闭']})
   }finally{checking=false;pending=null}
 }
 async function toggle(item){
   const enabled=!pref.enabled
   try{
     if(enabled&&!await ask('允许启动时联网检查更新？','允许',detail+' 启动时每天最多自动检查一次，可在帮助菜单关闭。'))return
     if(!enabled)pending?.abort()
     if(!write({enabled,last:0}))await dialog.showMessageBox({type:'warning',message:'无法保存偏好，原设置保持不变。',buttons:['关闭']})
   }finally{item.checked=pref.enabled}
 }
 return {check,items:[
   {id:'guanluo-update',label:'检查桌面更新…',click:()=>check(false)},
   {id:'guanluo-auto',label:'启动时检查更新',type:'checkbox',checked:pref.enabled,click:toggle}
 ]}
}
module.exports={version,selectRelease,query,readPreference,updates}
