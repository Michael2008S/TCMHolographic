// Only fixed codes and actionable messages go to the desktop UI. Never send
// an exception, path, environment variable or child output to a dialog.
const messages={
 PORT:['本机端口已占用','请退出占用 4177 端口的本机服务后重试。观络会保留原地址，以便继续读取此处的收藏与本机记录。'],
 ACCESS:['没有访问权限','请检查当前账户对应用及其数据目录的读写权限，以及本机服务的运行权限。'],
 SPACE:['存储空间不足','请在应用和用户数据所在磁盘留出空间后重试。不要删除观络的个人资料。'],
 MISSING:['应用文件不完整','请从可信发行页重新获取完整的应用，保留原用户数据目录。'],
 VERSION:['程序和图谱版本不一致','请退出应用，使用同一版本的完整安装包替换程序，保留原用户数据目录。'],
 TIMEOUT:['本机服务启动超时','请检查系统负载，稍后重试。如果重复超时，请检查安装包是否完整。'],
 PAGE:['图谱页面没有载入','请检查本机回环连接是否可用，关闭占用大量资源的窗口后重试。'],
 MEMORY:['运行内存不足','请关闭占用大量内存的程序后重试。'],
 EXIT:['本机服务意外退出','请重试。如果问题重复出现，请检查安装文件及可用空间。'],
 START:['无法启动本机服务','请重试，并检查应用和用户目录是否可用。']
}
const codes={
 EADDRINUSE:'PORT',EACCES:'ACCESS',EPERM:'ACCESS',EROFS:'ACCESS',ENOSPC:'SPACE',EDQUOT:'SPACE',
 ENOENT:'MISSING',ENOTDIR:'MISSING',ERR_MODULE_NOT_FOUND:'MISSING',MODULE_NOT_FOUND:'MISSING',
 ERR_ATLAS_MISMATCH:'VERSION',ETIMEDOUT:'TIMEOUT',ENOMEM:'MEMORY',ERR_CONNECTION_REFUSED:'PAGE'
}
function issue(error){
 const raw=error?.code
 const code=typeof raw==='string'&&(Object.hasOwn(messages,raw)?raw:Object.hasOwn(codes,raw)&&codes[raw])||'START'
 const [message,detail]=messages[code]
 return {code,message,detail}
}
const problem=code=>Object.assign(new Error('Desktop service failed'),{code})
function waitForService(child,meta,onLoss,ms=60000){
 return new Promise((resolve,reject)=>{
   let phase='starting'
   const timer=setTimeout(()=>end(problem('TIMEOUT')),ms)
   function end(error){
     if(phase==='finished')return
     clearTimeout(timer)
     child.removeListener('message',hello)
     const live=phase==='running'
     phase='finished'
     if(live)onLoss(error)
     else reject(error)
   }
   function hello(m){
     if(m?.ready!==true)return end(problem(issue(m).code))
     if(!m.id||!m.version||m.version!==meta.version||m.id!==meta.guanluoBuild)return end(problem('VERSION'))
     clearTimeout(timer)
     phase='running'
     resolve()
   }
   child.once('exit',()=>end(problem('EXIT')))
   child.once('error',end)
   child.once('message',hello)
 })
}
module.exports={issue,problem,waitForService}
