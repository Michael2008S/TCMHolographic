import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,symlinkSync,copyFileSync,rmSync,readFileSync,writeFileSync,renameSync} from 'node:fs'
import {resolve,join,basename} from 'node:path'
import {createHash} from 'node:crypto'
import {verifyApp,run} from './mac-sign.mjs'
import pkg from '../package.json' with {type:'json'}
if(process.platform!=='darwin'||process.arch!=='arm64')throw Error('需要 Apple 芯片 Mac')
const source=resolve('release/darwin-arm64/mac-arm64/观络.app')
const version=run('/usr/bin/plutil','-extract','CFBundleShortVersionString','raw',join(source,'Contents/Info.plist'))
if(version!==pkg.version)throw Error('请重新构建当前版本')
const out=resolve('release/dmg-arm64')
mkdirSync(out,{recursive:true})
const root=mkdtempSync(join(out,'test-')),stage=join(root,'disk'),mount=join(root,'mounted')
const dmg=join(root,'GuanLuo-'+version+'-arm64-local.dmg')
const hd=(...args)=>run('/usr/bin/hdiutil',...args)
let mounted=false
try{
 mkdirSync(stage)
 run('/usr/bin/ditto',source,join(stage,'观络.app'))
 symlinkSync('/Applications',join(stage,'Applications'))
 copyFileSync('desktop/mac-install.txt',join(stage,'安装说明.txt'))
 hd('create','-volname','观络 · Apple 芯片','-fs','HFS+','-format','UDZO','-srcfolder',stage,dmg)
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
 const final=join(out,basename(dmg))
 renameSync(dmg,final)
 writeFileSync(final+'.sha256',createHash('sha256').update(readFileSync(final)).digest('hex')+'  '+basename(final)+'\n')
 console.log('DMG 校验、挂载、复制与隔离启动通过。仅本地预览，未公证。')
}finally{
 if(mounted)hd('detach',mount)
 rmSync(root,{recursive:true,force:true})
}
