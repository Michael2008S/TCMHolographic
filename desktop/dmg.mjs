import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,symlinkSync,rmSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {resolve,join,basename} from 'node:path'
import {createHash} from 'node:crypto'
import {buildInfo} from '../tools/build-info.mjs'
import {verifyApp,run} from './mac-sign.mjs'
import pkg from '../package.json' with {type:'json'}
if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('需要 Apple 芯片 Mac')
const packageOnly=process.argv.includes('--package-only')
const source=resolve('release/darwin-arm64/mac-arm64/观络.app')
const version=run('/usr/bin/plutil','-extract','CFBundleShortVersionString','raw',join(source,'Contents/Info.plist'))
if(version!==pkg.version)throw Error('请重新构建当前版本')
const info=buildInfo(readFileSync('dist/index.html','utf8'),pkg.version)
const packaged=buildInfo(readFileSync(join(source,'Contents/Resources/guanluo/dist/index.html'),'utf8'),pkg.version)
if(info.id!==packaged.id||info.id!==run('/usr/bin/plutil','-extract','GuanluoBuild','raw',join(source,'Contents/Info.plist'))){
 throw Error('应用与当前图谱构建标识不同，请重新打包')
}
const out=resolve('release/dmg-arm64')
mkdirSync(out,{recursive:true})
const root=mkdtempSync(join(out,'stage-')),stage=join(root,'disk'),mount=join(root,'mounted')
const dmg=join(root,'GuanLuo-'+version+(packageOnly?'-mac-arm64.dmg':'-arm64-local.dmg'))
const hd=(...args)=>run('/usr/bin/hdiutil',...args)
let mounted=false
try{
 mkdirSync(stage)
 run('/usr/bin/ditto',source,join(stage,'观络.app'))
 symlinkSync('/Applications',join(stage,'Applications'))
 writeFileSync(join(stage,'安装说明.txt'),'v'+version+' · 构建 '+info.id+'\n'+readFileSync('desktop/mac-install.txt','utf8'))
 hd('create','-volname','观络 · Apple 芯片','-fs','HFS+','-format',packageOnly?'ULMO':'UDZO','-srcfolder',stage,dmg)
 if(!packageOnly){
  hd('verify',dmg)
  hd('attach','-readonly','-nobrowse','-mountpoint',mount,dmg)
  mounted=true
  if(run('/usr/bin/readlink',join(mount,'Applications'))!=='/Applications')throw Error('安装快捷方式异常')
  const app=join(root,'观络.app')
  run('/usr/bin/ditto',join(mount,'观络.app'),app)
  hd('detach',mount)
  mounted=false
  verifyApp(app)
  const result=execFileSync(join(app,'Contents/MacOS/观络'),['--smoke-test'],{encoding:'utf8',timeout:150000})
  if(!result.includes('GUANLUO_READY'))throw Error('启动验证失败')
 }
 const final=join(out,basename(dmg))
 renameSync(dmg,final)
 writeFileSync(final+'.sha256',createHash('sha256').update(readFileSync(final)).digest('hex')+'  '+basename(final)+'\n')
 console.log(packageOnly?'已生成 DMG 和 SHA-256，未执行安装或启动测试，未公证。':'DMG 校验、挂载、复制与隔离启动通过。仅本地预览，未公证。')
}finally{
 if(mounted)hd('detach',mount)
 rmSync(root,{recursive:true,force:true})
}
