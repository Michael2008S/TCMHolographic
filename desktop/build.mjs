import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {cp,mkdir,readFile,writeFile,readdir,rm} from 'node:fs/promises'
import {build,Platform,Arch} from 'electron-builder'
import {runtime} from './runtime.mjs'
import {signApp} from './mac-sign.mjs'
import pkg from '../package.json' with {type:'json'}
import deps from './package.json' with {type:'json'}
import sums from './node_modules/electron/checksums.json' with {type:'json'}

const [os=process.platform,arch=process.arch]=process.argv.slice(2)
const mac=os==='darwin'
if(!(mac&&['arm64','x64'].includes(arch)||os==='win32'&&arch==='x64'))throw Error('Supported targets: darwin arm64, darwin x64, win32 x64')
const root=resolve('.work/desktop-'+os+'-'+arch),service=join(root,'service'),app=join(root,'app'),output=resolve('release/'+os+'-'+arch)
const version=deps.dependencies.electron
const zipName='electron-v'+version+'-'+os+'-'+arch+'.zip'
const archive=resolve('.work/archives',zipName)
if(existsSync(archive)&&createHash('sha256').update(await readFile(archive)).digest('hex')!==sums[zipName])throw Error('Electron archive mismatch')
const modules=await runtime(os,arch)
await rm(root,{recursive:true,force:true})
await mkdir(app,{recursive:true})
await mkdir(service,{recursive:true})
const meta={name:'guanluo',productName:'观络',version:pkg.version,description:'三维中医人体图谱 · 待审预览',author:'GuanLuo contributors',main:'main.cjs',license:'Apache-2.0'}
await writeFile(join(app,'package.json'),JSON.stringify(meta))
await cp('desktop/main.cjs',join(app,'main.cjs'))
const add=(file,from=file)=>cp(from,join(service,file),{recursive:true,filter:p=>!p.endsWith('.bin')})
for(const file of ['dist/index.html','package.json','LICENSE','NOTICE','THIRD_PARTY_NOTICES.md','node_modules/ws','runtime/inference.mjs','runtime/weights.mjs'])await add(file)
for(const name of ['serve','planner','models','semantic','dictation','vector','tutor','intent'])await add('tools/'+name+'.mjs')
for(const dir of ['src','data'])for(const name of await readdir(dir))if(name.endsWith(dir==='src'?'.js':'.json'))await add(dir+'/'+name)
await add('runtime/node_modules',join(modules,'node_modules'))
// Bundle only the target platform's neural runtime. The user explicitly
// installs the optional Chinese voice weights into the model directory.
for(const file of ['assets.mjs','host.mjs','engine.mjs','terms.mjs','package.json','package-lock.json'])await add('speech/'+file)
const voiceDir=join(service,'speech')
execFileSync(process.execPath,[process.env.npm_execpath,'ci','--prefix',voiceDir,'--os='+os,'--cpu='+arch,'--ignore-scripts','--prefer-offline','--no-fund','--no-audit'],{stdio:'inherit'})
const voiceNative='sherpa-onnx-'+(mac?'darwin':'win')+'-'+arch
await readFile(join(voiceDir,'node_modules',voiceNative,'sherpa-onnx.node'))
let notices=''
for(const dep of ['sherpa-onnx-node',voiceNative]){
 const info=JSON.parse(await readFile(join(voiceDir,'node_modules',dep,'package.json')))
 notices+=[info.name,info.version,info.license,'https://github.com/k2-fsa/sherpa-onnx'].join(' ')+'\n'
}
const lock=JSON.parse(await readFile(join(modules,'package-lock.json')))
for(const [key,dep] of Object.entries(lock.packages)){
 if(!key||!existsSync(join(modules,key)))continue
 const folder=join(modules,key)
 const file=(await readdir(folder)).find(n=>/^licen[cs]e(\.(txt|md))?$/i.test(n))
 notices+=[key,dep.version,dep.license,dep.resolved].join(' ')+'\n'+(file?await readFile(join(folder,file),'utf8'):'')+'\n\n'
}
await writeFile(join(service,'RUNTIME-LICENSES.txt'),notices)
if(mac&&arch===process.arch&&process.platform==='darwin'){
 for(const name of ['match','dictate','graph-vectors.json'])if(existsSync('.work/'+name))await add('.work/'+name)
}
process.env.CSC_IDENTITY_AUTO_DISCOVERY='false'
const target=mac?Platform.MAC:Platform.WINDOWS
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
 mac:{identity:null,category:'public.app-category.education',extendInfo:{NSMicrophoneUsageDescription:'仅在主动开启本机语音输入时使用麦克风。'}},
 win:{signExecutable:false,executableName:'GuanLuo'},
 nsis:{oneClick:true,perMachine:false,runAfterFinish:false,artifactName:'GuanLuo-'+pkg.version+'-win-x64-setup.exe',shortcutName:'观络',deleteAppDataOnUninstall:false}
}
await build({projectDir:app,targets:target.createTarget(mac?'dir':'nsis',Arch[arch]),config,publish:'never'})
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
 const installer=join(output,'GuanLuo-'+pkg.version+'-mac-'+arch+'.pkg')
 tool('pkgbuild','--component',bundle,'--install-location','/Applications','--identifier',config.appId,'--version',pkg.version.split('-')[0],installer)
}
