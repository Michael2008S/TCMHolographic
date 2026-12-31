import {execFileSync,spawnSync} from 'node:child_process'
import {chmodSync,openSync,readSync,closeSync,lstatSync,mkdtempSync,readdirSync,realpathSync,readlinkSync,rmSync} from 'node:fs'
import {join,sep} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'

export function run(command,...args){
 return execFileSync(command,args,{encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','pipe']}).trim()
}
export function requireValue(condition,message){
 if(!condition)throw Error(message)
}
export function chooseTeam(appList,installerList,requested){
 function identities(list,role){
  const results=[]
  for(const line of list.split('\n')){
   const m=line.match(/^\s*\d+\)\s+([0-9a-fA-F]{40})\s+"(Developer ID (Application|Installer): .+ \(([A-Z0-9]{10})\))"\s*$/)
   if(m&&m[3]===role&&(!requested||requested===m[4]))results.push({hash:m[1],name:m[2],team:m[4]})
  }
  return [...new Map(results.map(i=>[i.hash,i])).values()]
 }
 const apps=identities(appList,'Application'),installers=identities(installerList,'Installer')
 const missing=[!apps.length&&'Developer ID Application',!installers.length&&'Developer ID Installer'].filter(Boolean)
 requireValue(!missing.length,'钥匙串缺少有效身份及私钥，请配置 '+missing.join(' 和 ')+'。')
 const pairs=apps.flatMap(app=>installers.filter(i=>i.team===app.team).map(installer=>({app,installer,team:app.team})))
 requireValue(pairs.length,'两张证书必须属于同一个 Apple Developer 团队。')
 requireValue(pairs.length===1,'存在多套签名身份，请用 GUANLUO_TEAM_ID 指定团队，并确保该团队每种有效身份只有一张。')
 return pairs[0]
}

const magic=new Set(['feedfacf','cffaedfe','feedface','cefaedfe','cafebabe','bebafeca','cafebabf','bfbafeca'])
// pkgbuild installs as root. A restricted build umask must not make the app
// readable only by root. Touch only staged files, never the caller's umask.
export function prepareMacBundle(bundle){
 requireValue(lstatSync(bundle).isDirectory()&&bundle.endsWith('.app'),'应用目录不能是链接')
 const root=realpathSync(bundle)
 const changes=[]
 function collect(path){
  const st=lstatSync(path)
  if(st.isSymbolicLink()){
   requireValue(!readlinkSync(path).startsWith('/')&&realpathSync(path).startsWith(root+sep),'应用内链接越界 '+path)
   return
  }
  requireValue(st.isDirectory()||st.isFile()&&st.nlink===1,'不支持的文件或硬链接 '+path)
  const target=st.isDirectory()||(st.mode&0o100)?0o755:0o644
  if((st.mode&0o7777)!==target)changes.push([path,target])
  if(st.isDirectory())for(const name of readdirSync(path))collect(join(path,name))
 }
 collect(root)
 for(const [path,mode] of changes)chmodSync(path,mode)
}

// Inspect the permissions encoded by the installer. Expanding as its creator
// and checking the signature alone cannot catch owner-only access.
export function checkMacManifest(text){
 const app='./观络.app'
 const rows=new Map()
 for(const line of text.trim().split('\n')){
  const [path,mode,uid,gid,...rest]=line.split('\t')
  requireValue(!rest.length&&path&&/^[0-7]+$/.test(mode)&&uid==='0'&&gid==='0'&&!rows.has(path),'安装清单异常')
  rows.set(path,mode)
  if(path==='.'&&mode==='0')continue
  requireValue(mode==='40755'||mode==='100644'||mode==='100755'||/^120[0-7]{3}$/.test(mode),'安装后用户无法安全访问 '+path)
 }
 for(const folder of ['','/Contents','/Contents/MacOS','/Contents/Resources','/Contents/_CodeSignature']){
  requireValue(rows.get(app+folder)==='40755','安装包缺少必要目录 '+folder)
 }
 for(const file of ['Info.plist','Resources/app.asar','_CodeSignature/CodeResources']){
  requireValue(rows.get(app+'/Contents/'+file)==='100644','安装包资源权限不符合要求 '+file)
 }
 requireValue(rows.get(app+'/Contents/MacOS/观络')==='100755','安装包缺少可执行入口')
}
export function verifyMacPackage(installer){
 const dir=mkdtempSync(join(tmpdir(),'guanluo-bom-'))
 try{
  run('/usr/sbin/pkgutil','--expand',installer,join(dir,'pkg'))
  checkMacManifest(run('/usr/bin/lsbom','-p','fmug',join(dir,'pkg/Bom')))
  console.log('安装包权限检查通过')
 }finally{
  rmSync(dir,{recursive:true,force:true})
 }
}
function native(file){
 const fd=openSync(file,'r'),buf=Buffer.alloc(4)
 try{readSync(fd,buf,0,4,0)}finally{closeSync(fd)}
 return magic.has(buf.toString('hex'))
}
export function inventory(bundle){
 const root=realpathSync(bundle),files=[],containers=[]
 function walk(folder){
  for(const entry of readdirSync(folder,{withFileTypes:true})){
   const path=join(folder,entry.name)
   if(entry.isSymbolicLink()){
    requireValue(!readlinkSync(path).startsWith('/')&&realpathSync(path).startsWith(root+sep),'应用内链接越界 '+path)
   }else if(entry.isDirectory())walk(path)
   else if(entry.isFile()&&native(path))files.push(path)
  }
  if(/\.(app|framework|xpc|appex)$/.test(folder))containers.push(folder)
 }
 walk(root)
 requireValue(files.includes(join(root,'Contents/MacOS/观络'))&&containers.at(-1)===root,'缺少观络主程序')
 for(const file of files)requireValue(run('/usr/bin/lipo','-archs',file).split(/\s+/).includes('arm64'),'缺少 arm64 架构 '+file)
 return {files,containers}
}
export function verifyApp(bundle,team){
 run('/usr/bin/codesign','--verify','--deep','--strict',bundle)
 const {files,containers}=inventory(bundle)
 for(const file of files){
  run('/usr/bin/codesign','--verify','--strict',file)
  // Resources also contain native code outside the standard bundle directories.
  if(!team)continue
  const requirement='anchor apple generic and certificate leaf[field.1.2.840.113635.100.6.1.13] exists and certificate leaf[subject.OU] = "'+team+'"'
  run('/usr/bin/codesign','--verify','-R='+requirement,file)
  const detail=describe(file)
  requireValue(/flags=.*\bruntime\b/.test(detail),'未启用强化运行时 '+file)
  requireValue(detail.includes('TeamIdentifier='+team)&&/^Timestamp=.+/m.test(detail),'缺少安全时间戳或签名团队不匹配 '+file)
 }
 console.log('已验证 '+files.length+' 个 arm64 原生文件和 '+containers.length+' 个代码包。')
}
function describe(file){
 const r=spawnSync('/usr/bin/codesign',['-d','--verbose=4',file],{encoding:'utf8'})
 requireValue(r.status===0,'无法读取签名 '+file)
 return r.stderr
}
export function signApp(bundle,identity){
 const {files,containers}=inventory(bundle)
 const base=identity?['--force','--options','runtime','--sign',identity.app.hash,'--timestamp']:['--force','--sign','-','--timestamp=none']
 const plist=name=>fileURLToPath(new URL(name,import.meta.url))
 // Sign loose Mach-O files before their containers. Never use --deep to sign.
 const executables=new Set(containers.map(folder=>{
  const framework=folder.endsWith('.framework')
  const info=join(folder,framework?'Resources':'Contents','Info.plist')
  const name=run('/usr/bin/plutil','-extract','CFBundleExecutable','raw',info)
  return realpathSync(join(folder,framework?'':'Contents/MacOS',name))
 }))
 for(const file of files)if(!executables.has(file))run('/usr/bin/codesign',...base,file)
 for(const folder of containers){
  const entitlements=identity&&folder.endsWith('.app')?['--entitlements',plist(folder===containers.at(-1)?'mac-entitlements.plist':'mac-helper.plist')]:[]
  run('/usr/bin/codesign',...base,...entitlements,folder)
 }
 // Signing may create new _CodeSignature directories and files.
 prepareMacBundle(bundle)
 verifyApp(bundle,identity?.team)
}
