import test from 'node:test'
import assert from 'node:assert/strict'
import {desktopTarget} from '../desktop/targets.mjs'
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
