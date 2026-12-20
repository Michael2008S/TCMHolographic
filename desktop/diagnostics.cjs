const {statfs,writeFile}=require('node:fs/promises')
const {issue}=require('./startup.cjs')

const version=v=>typeof v==='string'&&/^\d{1,4}\.\d{1,4}\.\d{1,4}(?:-preview\.\d{1,4})?$/.test(v)?v:'unknown'
function summary({meta,platform,arch,electron,ready,code,bytes}){
 const space=!Number.isFinite(bytes)||bytes<0?'unknown':bytes<256*1024**2?'under-256MiB':bytes<2*1024**3?'256MiB-to-2GiB':'2GiB-or-more'
 return {
   format:'guanluo-desktop-diagnostics',schema:1,
   version:version(meta?.version),
   build:typeof meta?.guanluoBuild==='string'&&/^[0-9a-f]{10}$/.test(meta.guanluoBuild)?meta.guanluoBuild:'unknown',
   electron:version(electron),
   platform:['darwin','win32','linux'].includes(platform)?platform:'other',
   arch:['arm64','x64'].includes(arch)?arch:'other',
   service:ready===true?'ready':'unavailable',lastError:code?issue({code}).code:'none',
   freeSpace:space
 }
}
async function preview(app,meta,state){
 let bytes
 try{
   const fs=await statfs(app.getPath('userData'))
   bytes=fs.bavail*fs.bsize
 }catch{}
 return summary({meta,platform:process.platform,arch:process.arch,electron:process.versions.electron,
   ready:state.ready,code:state.code,bytes})
}
async function saveReport(dialog,report){
 const text=JSON.stringify(report,null,2)+'\n'
 const answer=await dialog.showMessageBox({
   type:'info',title:'观络 · 诊断预览',message:'仅保存以下字段到本机，文件不会自动发送。',
   detail:text,buttons:['取消','选择保存位置…'],defaultId:0,cancelId:0
 })
 if(answer.response!==1)return false
 const dest=await dialog.showSaveDialog({title:'保存脱敏诊断',defaultPath:'guanluo-diagnostics.json',filters:[{name:'JSON',extensions:['json']}]})
 if(dest.canceled||!dest.filePath)return false
 try{
   await writeFile(dest.filePath,text,{flag:'wx',mode:0o600})
   return true
 }catch(error){
   await dialog.showMessageBox({type:'warning',message:error.code==='EEXIST'?'文件已存在。请重新导出并使用新文件名。':'无法保存文件，请检查目录权限和可用空间。',buttons:['关闭']})
   return false
 }
}
module.exports={summary,preview,saveReport}
