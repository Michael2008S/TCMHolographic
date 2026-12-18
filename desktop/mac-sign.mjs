import {execFileSync,spawnSync} from 'node:child_process'
import {openSync,readSync,closeSync,readdirSync,realpathSync,readlinkSync} from 'node:fs'
import {join,sep} from 'node:path'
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
 verifyApp(bundle,identity?.team)
}
