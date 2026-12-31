import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,chmodSync,statSync,symlinkSync,linkSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import * as mac from '../desktop/mac-sign.mjs'

const prefix='./观络.app'
const dirs=['','/Contents','/Contents/MacOS','/Contents/Resources','/Contents/_CodeSignature']
const files=['/Contents/Info.plist','/Contents/Resources/app.asar','/Contents/_CodeSignature/CodeResources']
const exe='/Contents/MacOS/观络'
function example(t){
 const folder=mkdtempSync(join(tmpdir(),'guanluo-mode-'))
 t.after(()=>rmSync(folder,{force:true,recursive:true}))
 const root=join(folder,'观络.app')
 for(const path of dirs)mkdirSync(root+path,{mode:0o700})
 for(const path of [...files,exe])writeFileSync(root+path,'test',{mode:path===exe?0o700:0o600})
 return {root,folder}
}
const mode=path=>statSync(path).mode&0o7777

test('签名后的应用在严格构建权限下也能由普通用户读取，且不改构建目录',t=>{
 if(process.platform==='win32')return
 const {root,folder}=example(t)
 const parent=mode(folder)
 symlinkSync('Contents/Resources',root+'/Resources')
 const mask=process.umask()
 mac.prepareMacBundle(root)
 assert.equal(mode(root),0o755,'普通用户必须能进入应用目录')
 assert.equal(mode(folder),parent)
 assert.equal(process.umask(),mask)
 for(const path of dirs)assert.equal(mode(root+path),0o755)
 for(const path of files)assert.equal(mode(root+path),0o644)
 assert.equal(mode(root+exe),0o755)
 assert.equal(mode(root+'/Resources/app.asar'),0o644)
 chmodSync(root+exe,0o777)
 mac.prepareMacBundle(root)
 assert.equal(mode(root+exe),0o755)
})

test('不经由符号或硬链接改动应用目录外的权限',t=>{
 if(process.platform==='win32')return
 for(const link of ['soft','hard','root']){
   const {root,folder}=example(t),outside=join(folder,'private')
   writeFileSync(outside,'do not publish',{mode:0o600})
   if(link==='root')symlinkSync(root,folder+'/Other.app')
   if(link==='soft')symlinkSync('../private',root+'/pointer')
   if(link==='hard')linkSync(outside,root+'/pointer')
   assert.throws(()=>mac.prepareMacBundle(link==='root'?folder+'/Other.app':root),/链接/)
   assert.equal(mode(outside),0o600)
   assert.equal(mode(root),0o700)
 }
})

function manifest(){
 return new Map([...dirs.map(f=>[prefix+f,'40755']),...files.map(f=>[prefix+f,'100644']),[prefix+exe,'100755']])
}
const serialize=m=>[...m].map(([path,bits])=>[path,bits,0,0].join('\t')).join('\n')
test('新生成的安装清单必须适用于普通用户，不接受仅限打包账户的目录和资源',()=>{
 const original=serialize(manifest())
 mac.checkMacManifest(original)
 for(const path of [...dirs,exe,...files]){
   const missing=manifest()
   missing.delete(prefix+path)
   assert.throws(()=>mac.checkMacManifest(serialize(missing)))
 }
 for(const [path,type,ok] of [['','40',[0o755]],[exe,'100',[0o755]],[files[1],'100',[0o644]]]){
   for(let permissions=0;permissions<=0o777;permissions++){
     const trial=manifest()
     trial.set(prefix+path,type+permissions.toString(8).padStart(3,'0'))
     const check=()=>mac.checkMacManifest(serialize(trial))
     if(ok.includes(permissions))check()
     else assert.throws(check)
   }
 }
 for(const broken of ['','bad',original+'\n'+original,original.replace('100644','104644'),original.replace('100644','120777')]){
   assert.throws(()=>mac.checkMacManifest(broken))
 }
})
