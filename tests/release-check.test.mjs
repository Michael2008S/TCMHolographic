import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {releaseAsset,verifiedBytes} from '../desktop/release-check.mjs'

const env={GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'workflow_dispatch',
 GITHUB_REPOSITORY:'classroom/atlas',GITHUB_REF:'refs/tags/v3.0.0-preview.3',
 WINDOWS_SHA256:createHash('sha256').update('fixture').digest('hex'),MACOS_SHA256:'d'.repeat(64)}
const windows={env,platform:'win32',arch:'x64',version:'3.0.0-preview.3'}
test('手动验收只读标签对应的两种公开安装包',()=>{
 const base='https://github.com/classroom/atlas/releases/download/v3.0.0-preview.3/GuanLuo-3.0.0-preview.3-'
 const win=releaseAsset(windows)
 assert.equal(win.url,base+'win-x64-setup.exe')
 assert.equal(win.sha256,env.WINDOWS_SHA256)
 const mac=releaseAsset({...windows,platform:'darwin',arch:'arm64'})
 assert.equal(mac.url,base+'mac-arm64.pkg')
 assert.equal(mac.sha256,env.MACOS_SHA256)
 for(const change of [{arch:'arm64'},{platform:'linux'},{version:'3.0.1-preview.1'}]){
   assert.throws(()=>releaseAsset({...windows,...change}))
 }
 for(const change of [{GITHUB_REPOSITORY:'a/b/c'},{GITHUB_REF:'refs/heads/main'},{GITHUB_EVENT_NAME:'push'},
   {GITHUB_ACTIONS:''},{WINDOWS_SHA256:'G'.repeat(64)},{MACOS_SHA256:''}]){
   assert.throws(()=>releaseAsset({...windows,env:{...env,...change}}))
 }
})

test('未取到完整匹配的安装包就不交给安装脚本',async()=>{
 const asset=releaseAsset(windows)
 const bytes=await verifiedBytes(asset,async(url,options)=>{
   assert.equal(url,asset.url)
   assert.deepEqual(Object.keys(options),['signal'])
   return new Response('fixture')
 })
 assert.equal(new TextDecoder().decode(bytes),'fixture')
 await assert.rejects(verifiedBytes(asset,async()=>new Response('fixture',{status:404})),/download/)
 await assert.rejects(verifiedBytes(asset,async()=>new Response('changed')),/digest/)
})
