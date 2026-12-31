import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {cp,mkdir,readFile,writeFile,rm} from 'node:fs/promises'
import {build,Platform,Arch} from 'electron-builder'
import {scratch} from '../tools/workspace-cleanup.mjs'
import {stageService} from '../tools/service-files.mjs'
import {stageStats} from './stats-build.mjs'
import {desktopTarget} from './targets.mjs'
import {signApp,verifyMacPackage} from './mac-sign.mjs'
import pkg from '../package.json' with {type:'json'}
import deps from './package.json' with {type:'json'}
import sums from './node_modules/electron/checksums.json' with {type:'json'}

const [os=process.platform,arch=process.arch]=process.argv.slice(2)
const mac=os==='darwin'
const appOnly=process.argv.slice(4).includes('--app-only')
if(appOnly&&(!mac||arch!=='arm64'))throw Error('--app-only 仅用于 M 系列 Mac 的 DMG 打包')
const {format,platform,artifact}=desktopTarget(os,arch)
const output=resolve('release/'+os+'-'+arch)
const version=deps.dependencies.electron
const zipName='electron-v'+version+'-'+os+'-'+arch+'.zip'
const archive=resolve('.work/archives',zipName)
if(existsSync(archive)&&createHash('sha256').update(await readFile(archive)).digest('hex')!==sums[zipName])throw Error('Electron archive mismatch')

await scratch(resolve('.work'),'desktop-'+os+'-'+arch+'-',buildDesktop)
async function buildDesktop(root){
 const service=join(root,'service'),app=join(root,'app')
 await mkdir(app,{recursive:true})
 await mkdir(service,{recursive:true})
 const info=await stageService(service)
 const meta={guanluoBuild:info.id,name:'guanluo',productName:'观络',homepage:'https://github.com/Michael2008S/TCMHolographic',version:pkg.version,description:'三维中医人体图谱 · 待审预览',author:'GuanLuo contributors',main:'main.cjs',license:'Apache-2.0'}
 meta.stats=await stageStats(app,os,process.env.GUANLUO_DESKTOP_GA4_ID)
 await writeFile(join(app,'package.json'),JSON.stringify(meta))
 for(const file of ['main.cjs','startup.cjs','maintenance.cjs','diagnostics.cjs','updates.cjs'])await cp(join('desktop',file),join(app,file))
 await cp('desktop/service-entry.cjs',join(service,'service-entry.cjs'))
 const add=(file,from=file)=>cp(from,join(service,file),{recursive:true,filter:p=>!p.endsWith('.bin')})
 await add('package.json')
 // The desktop service uses the system reader and optional macOS dictation.
 if(mac&&arch===process.arch&&process.platform==='darwin'&&existsSync('.work/dictate'))await add('.work/dictate')
 process.env.CSC_IDENTITY_AUTO_DISCOVERY='false'
 const target={mac:Platform.MAC,win:Platform.WINDOWS,linux:Platform.LINUX}[platform]
 const config={
  appId:'org.guanluo.atlas',productName:'观络',electronVersion:version,
  ...(existsSync(archive)?{electronDist:archive}:{}),
  directories:{output,buildResources:resolve('desktop')},icon:resolve('desktop/icon.png'),
  afterPack:async({appOutDir})=>{
    const res=join(appOutDir,mac?'观络.app/Contents/Resources':'resources')
    await cp(service,join(res,'guanluo'),{recursive:true})
    await rm(join(res,'default_app.asar'),{force:true})
    await readFile(join(res,'guanluo/node_modules/ws/package.json'))
  },
  npmRebuild:false,asar:true,compression:'normal',
  mac:{identity:null,category:'public.app-category.education',extendInfo:{GuanluoBuild:info.id,NSMicrophoneUsageDescription:'仅在主动开启本机语音输入时使用麦克风。'}},
  linux:{executableName:'guanluo',category:'Education',maintainer:'GuanLuo contributors',artifactName:artifact},
  win:{signExecutable:false,executableName:'GuanLuo'},
  nsis:{oneClick:true,perMachine:false,runAfterFinish:false,artifactName:artifact,shortcutName:'观络',deleteAppDataOnUninstall:false}
 }
 await build({projectDir:app,targets:target.createTarget(format,Arch[arch]),config,publish:'never'})
 if(mac){
  const bundle=join(output,arch==='arm64'?'mac-arm64':'mac','观络.app')
  const tool=(name,...args)=>execFileSync(name,args,{stdio:'inherit'})
  if(arch==='arm64'){
   signApp(bundle)
   console.warn('仅本机预览，安装包未签名公证。对外分发请使用 npm run mac:release。')
  }else{
   tool('codesign','--force','--deep','--sign','-',bundle)
   tool('codesign','--verify','--deep','--strict',bundle)
  }
  if(!appOnly){
   const installer=join(output,artifact.replace('${version}',pkg.version))
   tool('pkgbuild','--component',bundle,'--install-location','/Applications','--identifier',config.appId,'--version',pkg.version.split('-')[0],installer)
   if(arch==='arm64')verifyMacPackage(installer)
  }
 }
}
