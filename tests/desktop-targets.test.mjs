import test from 'node:test'
import assert from 'node:assert/strict'
import {desktopTarget} from '../desktop/targets.mjs'
import {packagedBuild} from '../desktop/collect.mjs'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import runtime from '../runtime/package-lock.json' with {type:'json'}
import speech from '../speech/package-lock.json' with {type:'json'}

test('每种桌面包均有对应系统和架构的锁定推理与语音依赖',()=>{
 const names=new Set()
 for(const os of ['darwin','win32','linux'])for(const arch of ['arm64','x64']){
   if(os==='darwin'&&arch!=='arm64'){
     assert.throws(()=>desktopTarget(os,arch),/不支持/)
     continue
   }
   const {inference,voice,artifact,format}=desktopTarget(os,arch)
   for(const [name,lock] of [[inference,runtime],[voice,speech]]){
     const binary=lock.packages['node_modules/'+name]
     assert(binary?.os.includes(os)&&binary.cpu.includes(arch),name)
     assert.match(binary.integrity,/^sha512-/)
     assert(name.includes('-'+arch))
   }
   assert(artifact.includes('${version}')&&artifact.includes('-'+arch))
   assert(!names.has(artifact))
   names.add(artifact)
   if(os==='linux'){assert(artifact.endsWith('.deb'));assert.equal(format,'deb')}
   if(os==='win32'){assert(artifact.endsWith('-setup.exe'));assert.equal(format,'nsis')}
   if(os==='darwin')assert.equal(inference.endsWith('-metal'),arch==='arm64')
 }
 assert.equal(names.size,5)
 assert.throws(()=>desktopTarget('win32','ia32'))
 assert.throws(()=>desktopTarget('unknown','x64'))
})

test('打包暂存目录清理后，按目标读取应用内的构建记录并核对完整图谱',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'guanluo-collect-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 const info={version:'1.0.0',id:'1122334455'}
 const page=Buffer.from('<meta name="guanluo-version" content="1.0.0"><meta name="guanluo-build" content="1122334455">')
 for(const [os,arch,path]of [
   ['darwin','arm64','mac-arm64/观络.app/Contents/Resources'],
   ['win32','x64','win-unpacked/resources'],
   ['win32','arm64','win-arm64-unpacked/resources'],
   ['linux','x64','linux-unpacked/resources'],
   ['linux','arm64','linux-arm64-unpacked/resources']
 ]){
   const output=join(dir,os+'-'+arch)
   const service=join(output,path,'guanluo')
   const check=()=>packagedBuild(output,os,arch,page,info.version)
   await mkdir(join(service,'dist'),{recursive:true})
   await assert.rejects(check,{code:'ENOENT'})
   await writeFile(join(service,'dist/index.html'),page)
   await writeFile(join(service,'build-info.json'),JSON.stringify({...info,id:'6677889900'}))
   await assert.rejects(check,{code:'ERR_ASSERTION'})
   await writeFile(join(service,'build-info.json'),JSON.stringify(info))
   assert.deepEqual(await check(),info)
   await writeFile(join(service,'dist/index.html'),page+'changed')
   await assert.rejects(check,/图谱与本次构建内容不一致/)
 }
})
