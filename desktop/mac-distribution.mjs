// Run from the repository root. The pinned preview path also works without npm dependencies.
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chooseTeam,signApp,verifyApp,verifyMacPackage,run,requireValue as check} from './mac-sign.mjs'

const profile=process.env.GUANLUO_NOTARY_PROFILE||'GuanLuo-notary'
const pending=resolve('.work/mac-notary'),receipt=join(pending,'receipt.json')
const input=join(pending,'submission.pkg')
const appId='org.guanluo.atlas'
const pinned=new Map([
 ['dcbad2ac24a683c962151cbd525c7537145dc99a6ac6d5b839e499ec22597ba7','2.0.0-preview.1'],
 ['3881dde0b9b3c78468f34f406ac8935299a005e2b56e349424974b8c4f816f21','2.0.0-preview.2']
])
const digest=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
const xcrun=(...args)=>run('/usr/bin/xcrun',...args)
const pkgutil=(...args)=>run('/usr/sbin/pkgutil',...args)
const notary=(action,...args)=>JSON.parse(xcrun('notarytool',action,...args,'--keychain-profile',profile,'--output-format','json'))
function preflight(){
 const identities=policy=>run('/usr/bin/security','find-identity','-v','-p',policy)
 const pair=chooseTeam(identities('codesigning'),identities('basic'),process.env.GUANLUO_TEAM_ID)
 try{notary('history')}catch{throw Error('公证凭据或网络不可用。请检查网络和钥匙串配置 '+profile+'，可在终端运行 xcrun notarytool store-credentials "'+profile+'"。')}
 console.log('开发者签名身份和公证服务可用，团队 '+pair.team)
 return pair
}
function temporary(fn){
 mkdirSync('.work',{recursive:true})
 const dir=mkdtempSync(resolve('.work/mac-check-'))
 try{return fn(dir)}finally{rmSync(dir,{recursive:true,force:true})}
}
function expand(pkg,dir,version){
 const root=join(dir,'expanded')
 pkgutil('--expand-full',pkg,root)
 const info=readFileSync(join(root,'PackageInfo'),'utf8').split('<pkg-info ')[1]?.split('>')[0]||''
 check(info.includes('identifier="'+appId+'"')&&info.includes('install-location="/Applications"')&&info.includes('relocatable="false"'),'安装目标或应用标识不符合要求')
 check(!existsSync(join(root,'Scripts'))&&readdirSync(join(root,'Payload')).join('')==='观络.app','安装包含额外内容')
 const bundle=join(root,'Payload/观络.app')
 const field=name=>run('/usr/bin/plutil','-extract',name,'raw',join(bundle,'Contents/Info.plist'))
 check(field('CFBundleIdentifier')===appId&&field('CFBundleExecutable')==='观络','应用标识或入口异常')
 if(version)check(field('CFBundleShortVersionString')===version,'版本不匹配')
 return bundle
}
function smoke(bundle){
 console.log('正在用隔离配置检查应用启动和三维交互…')
 const env={...process.env}
 delete env.GUANLUO_SMOKE_GGUF
 delete env.ELECTRON_RUN_AS_NODE
 const result=execFileSync(join(bundle,'Contents/MacOS/观络'),['--smoke-test'],{env,encoding:'utf8',timeout:150000,stdio:['ignore','pipe','pipe']})
 check(result.split('\n').includes('GUANLUO_READY'),'未收到应用启动成功信号')
}
function installerTeam(pkg,expected){
 let report
 try{report=pkgutil('--check-signature',pkg)}catch{throw Error('安装包缺少受信任的签名或文件不可读，无法通过验证。')}
 const team=report.match(/^\s*1\.\s+Developer ID Installer: .+ \(([A-Z0-9]{10})\)\s*$/m)?.[1]
 check(team&&(!expected||team===expected),'未找到匹配的 Developer ID Installer 签名')
 return team
}
function buildPkg(bundle,pkg,version,identity){
 const args=['--component',bundle,'--install-location','/Applications','--identifier',appId,'--version',version.split('-')[0]]
 if(identity)args.push('--sign',identity.installer.name,'--timestamp')
 run('/usr/bin/pkgbuild',...args,pkg)
 verifyMacPackage(pkg)
 if(identity)installerTeam(pkg,identity.team)
}
function verifyFinal(pkg,expected,version){
 const team=installerTeam(pkg,expected)
 xcrun('stapler','validate',pkg)
 const assess=(type,path)=>run('/usr/sbin/spctl','--assess','--type',type,'--verbose=2',path)
 assess('install',pkg)
 temporary(dir=>{
  const bundle=expand(pkg,dir,version)
  verifyApp(bundle,team)
  assess('execute',bundle)
  smoke(bundle)
 })
 console.log('安装包、票据、应用签名、Gatekeeper 与启动检查均通过。')
}
export function validateReceipt(record,hash){
 check(/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(record.id),'公证提交编号异常')
 check(/^[A-Z0-9]{10}$/.test(record.team)&&/^\d+\.\d+\.\d+[-.a-zA-Z0-9]*$/.test(record.version),'回执团队或版本异常')
 check(record.sha256===hash,'待公证的包已改变，拒绝继续')
}
export function requireAccepted(record,response){
 check(response.id===record.id&&response.status==='Accepted','Apple 尚未批准该提交，当前状态为 '+response.status)
}
function finish(){
 const record=JSON.parse(readFileSync(receipt,'utf8'))
 validateReceipt(record,digest(input))
 installerTeam(input,record.team)
 console.log('等待 Apple 公证 '+record.id+'。中断后可运行 npm run mac:resume 或重新打开签名工具。')
 try{notary('wait',record.id,'--timeout','30m')}
 catch{console.warn('等待已结束，正在核对 Apple 返回的最终状态…')}
 const status=notary('info',record.id)
 if(['Invalid','Rejected'].includes(status.status)){
   const log=join(pending,'notary-log.json')
   writeFileSync(log,xcrun('notarytool','log',record.id,'--keychain-profile',profile),{mode:0o600})
   console.error('请在本机检查 '+log+'。修复后先归档 .work/mac-notary 目录，再重新提交。')
 }
 requireAccepted(record,status)
 const name='GuanLuo-'+record.version+'-mac-arm64-notarized.pkg'
 const out=resolve('release/darwin-arm64-notarized',record.id)
 temporary(dir=>{
  const stage=join(dir,'verified'),pkg=join(stage,name)
  mkdirSync(stage)
  copyFileSync(input,pkg)
  validateReceipt(record,digest(pkg))
  xcrun('stapler','staple',pkg)
  verifyFinal(pkg,record.team,record.version)
  writeFileSync(join(stage,'SHA256SUMS.txt'),digest(pkg)+'  '+name+'\n')
  writeFileSync(join(stage,'receipt.json'),JSON.stringify(record,null,2)+'\n')
  mkdirSync(resolve('release/darwin-arm64-notarized'),{recursive:true})
  renameSync(stage,out)
 })
 console.log('已通过验证的本地安装包 '+join(out,name))
 renameSync(pending,pending+'-'+record.id)
}
function submit(bundle,version,identity){
 signApp(bundle,identity)
 smoke(bundle)
 mkdirSync(pending,{mode:0o700})
 buildPkg(bundle,input,version,identity)
 const sha256=digest(input)
 console.log('仅向 Apple 公证服务提交已签名安装包。')
 const {id}=notary('submit',input)
 const record={id,sha256,team:identity.team,version}
 console.log('提交编号 '+id)
 validateReceipt(record,sha256)
 writeFileSync(receipt,JSON.stringify(record,null,2),{flag:'wx',mode:0o600})
 finish()
}
function main([action,path]){
 check(process.platform==='darwin'&&process.arch==='arm64','请在 Apple 芯片 Mac 使用原生 arm64 Node.js')
 xcrun('--find','notarytool')
 xcrun('--find','stapler')
 if(action==='check')return preflight()
 if(action==='verify'&&path)return verifyFinal(resolve(path),process.env.GUANLUO_TEAM_ID)
 if(action==='resume')return finish()
 check(['release','preview','rehearse'].includes(action),'请选择 check、release、preview、rehearse、resume 或 verify <pkg>')
 const rehearsal=action==='rehearse'
 if(!rehearsal)check(!existsSync(pending),'存在待处理记录，请先执行 npm run mac:resume 或检查并归档 .work/mac-notary。')
 const identity=rehearsal?null:preflight()
 if(action==='release'){
  check(process.env.npm_execpath,'请通过 npm run mac:release 执行')
  execFileSync(process.execPath,[process.env.npm_execpath,'run','desktop','--','darwin','arm64'],{stdio:'inherit'})
  const version=JSON.parse(readFileSync('package.json','utf8')).version
  check(/^\d+\.\d+\.\d+[-.a-zA-Z0-9]*$/.test(version),'发布版本号格式异常')
  return temporary(dir=>{
   const bundle=join(dir,'观络.app')
   run('/usr/bin/ditto',resolve('release/darwin-arm64/mac-arm64/观络.app'),bundle)
   submit(bundle,version,identity)
  })
 }
 check(path,'请指定原始 2.0.0-preview.1 或 2.0.0-preview.2 预览包')
 temporary(dir=>{
  const original=join(dir,'original.pkg')
  copyFileSync(resolve(path),original)
  const previewVersion=pinned.get(digest(original))
  check(previewVersion,'原预览包 SHA-256 不匹配，停止处理')
  const bundle=expand(original,dir,previewVersion)
  run('/usr/bin/codesign','--verify','--strict','--deep',bundle)
  if(!rehearsal)return submit(bundle,previewVersion,identity)
  signApp(bundle)
  const pkg=join(dir,'local.pkg')
  buildPkg(bundle,pkg,previewVersion)
  temporary(checkDir=>{
   const app=expand(pkg,checkDir,previewVersion)
   verifyApp(app)
   smoke(app)
  })
  console.log('本机演练通过，未用开发者身份、未上传、未生成分发包。')
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{main(process.argv.slice(2))}
 catch(error){
  console.error('已停止。'+error.message)
  if(existsSync(receipt))console.error('保留了提交回执。如公证仍在处理或校验中断，可继续检查原提交。')
  else if(existsSync(pending))console.error('本机尚无回执。请先查看 Apple 公证历史，核对是否已提交，避免重复上传。')
  process.exitCode=1
 }
}
