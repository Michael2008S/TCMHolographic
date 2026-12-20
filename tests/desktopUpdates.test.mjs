import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import mod from '../desktop/updates.cjs'
const {selectRelease,query,updates,readPreference}=mod
const current='3.6.0-preview.1'
function release(v,file='mac-arm64.dmg'){
 return {tag_name:'v'+v,draft:false,prerelease:v.includes('-'),html_url:'https://invalid.invalid/',assets:[
   {name:'GuanLuo-'+v+'-'+file,state:'uploaded',size:12345,browser_download_url:'file:///private'}]}
}
const select=(list,from=current)=>selectRelease(list,from,'darwin','arm64')
test('更新检查按三段版本、预览号、平台和架构筛选可用安装包，地址只从合法版本构造',()=>{
 assert.equal(select([release('3.5.0'),release(current),release('3.7.0','mac-x64.dmg'),{...release('9.0.0'),draft:true},release('9.1.2/oauth'),release('9.1.3-beta.1'),{...release('9.0.0'),assets:[]},null]),null)
 assert.equal(select([release('3.6.0-preview.3'),release('3.6.0-preview.10'),release('3.6.0-preview.9')]).version,'3.6.0-preview.10')
 assert.equal(select([release('3.7.0-preview.1'),{...release('3.7.1'),prerelease:true}],'3.6.0'),null)
 assert.deepEqual(select([release('3.6.0','mac-arm64.pkg'),release('3.6.0-preview.3')]),{version:'3.6.0',url:'https://github.com/Michael2008S/TCMHolographic/releases/tag/v3.6.0',preview:false})
 for(const os of ['win32','linux','darwin'])for(const cpu of ['x64','arm64']){
   if(os==='darwin'&&cpu!=='arm64'){
     assert.throws(()=>selectRelease([],current,os,cpu),/TARGET/)
     continue
   }
   const file=os==='win32'?'win-'+cpu+'-setup.exe':os==='linux'?'linux-'+cpu+'.deb':'mac-'+cpu+'.dmg'
   assert.equal(selectRelease([release('3.9.0',file),release('3.10.0',file)],current,os,cpu).version,'3.10.0')
 }
})
test('公开列表查询不使用凭据、重定向或响应中的网址，拒绝损坏、超大或失败的响应',async()=>{
 const call=fn=>query(current,'darwin','arm64',fn)
 const result=await call(async(url,options)=>{
   assert.equal(url,'https://api.github.com/repos/Michael2008S/TCMHolographic/releases?per_page=50')
   assert.equal(options.credentials,'omit')
   assert.equal(options.redirect,'error')
   assert.equal(options.method,'GET')
   assert(!options.body)
   assert(!JSON.stringify(options.headers).includes(current))
   assert.deepEqual(Object.keys(options.headers),['Accept','User-Agent','X-GitHub-Api-Version'])
   return Response.json([release('3.6.0')])
 })
 assert.match(result.url,/^https:\/\/github\.com\/Michael2008S\/TCMHolographic\/releases\/tag\/v3.6.0$/)
 for(const reply of [Response.json({}),new Response('bad json'),new Response('',{status:403}),new Response('[]',{headers:{'content-length':'3000000'}}),new Response(' '.repeat(2097153))]){
   await assert.rejects(call(async()=>reply))
 }
})
test('默认断网，不同意时零请求。主动开启后每天最多自动一次，撤回后中止并持久关闭',async t=>{
 const folder=await mkdtemp(join(tmpdir(),'guanluo-update-'))
 t.after(()=>rm(folder,{recursive:true,force:true}))
 const file=join(folder,'guanluo-updates-v1.json')
 await writeFile(file,'invalid')
 let calls=0,answer=0,opened='',signal
 const answers=[]
 const electron={
   app:{getPath:()=>folder},
   dialog:{async showMessageBox(data){answers.push(data);return {response:answer}}},
   shell:{async openExternal(url){opened=url}}
 }
 const available=select([release('3.7.0')])
 const setup=(fn=async()=>{calls++;return available})=>updates(electron,current,fn)
 const u=setup(),toggle=u.items[1]
 assert.equal(toggle.checked,false)
 await u.check(true)
 assert.equal(answers.length,0)
 await u.items[0].click()
 await toggle.click(toggle)
 assert.equal(calls,0)
 answer=1
 await toggle.click(toggle)
 assert.equal(toggle.checked,true)
 await setup().check(true)
 await setup().check(true)
 assert.equal(calls,1)
 assert.equal(opened,available.url)
 await toggle.click(toggle)
 assert.equal(readPreference(file).enabled,false)
 await setup().check(true)
 assert.equal(calls,1)
 await toggle.click(toggle)
 const other=setup((v,p,a,fn,s)=>new Promise(resolve=>{
   signal=s
   s.addEventListener('abort',()=>resolve(available),{once:true})
 }))
 opened=''
 const pending=other.check(true)
 await other.items[1].click(other.items[1])
 assert(signal.aborted)
 await pending
 assert.equal(opened,'')
 assert.equal(setup().items[1].checked,false)
 await setup(async()=>{throw Error('personal data')}).check(false)
 assert(!JSON.stringify(answers).includes('personal data'))
 assert.match(answers.at(-1).message,/无法核对/)
})
