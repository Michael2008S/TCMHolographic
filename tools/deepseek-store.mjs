import {spawn} from 'node:child_process'
import {mkdir,readFile,rename,unlink,writeFile} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {homedir} from 'node:os'

// No secret in argv, logs, browser storage, exported data, or package files.
const service='org.guanluo.deepseek'
function run(file,args,input=''){
 return new Promise((resolve,reject)=>{
   const proc=spawn(file,args,{stdio:['pipe','pipe','ignore'],windowsHide:true,timeout:15000})
   let out=''
   proc.stdout.on('data',chunk=>{out+=chunk})
   proc.on('error',reject)
   proc.stdin.on('error',reject)
   proc.on('close',code=>code===0?resolve(out.trim()):reject(Error('vault')))
   proc.stdin.end(input)
 })
}
function windows(action,input){
 const script='Add-Type -AssemblyName System.Security; $ErrorActionPreference="Stop"; $s=[Console]::In.ReadToEnd(); '+
   (action==='save'?'[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($s),$null,"CurrentUser"))':
    '[Text.Encoding]::UTF8.GetString([Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String($s),$null,"CurrentUser"))')
 return run(join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe'),['-NoProfile','-NonInteractive','-Command',script],input)
}
export function systemVault(platform=process.platform,exec=run){
 if(platform==='win32')return {
   name:'Windows DPAPI',save:(_,key)=>windows('save',key),load:record=>windows('load',record.protected),remove:async()=>{}
 }
 const mac=platform==='darwin'
 const tool=mac?'/usr/bin/security':'/usr/bin/secret-tool'
 const attrs=slot=>mac?['-s',service,'-a',slot]:['service',service,'account',slot]
 return {
   name:mac?'macOS 钥匙串':'Linux Secret Service',
   async save(slot,key){
     if(mac){
       // Only a generated UUID and base64 are interpolated in this stdin command.
       const encoded=Buffer.from(key).toString('base64')
       await exec(tool,['-i'],'add-generic-password -a '+slot+' -s '+service+' -w '+encoded+'\n')
     }else await exec(tool,['store','--label=观络 DeepSeek',...attrs(slot)],key)
   },
   async load({slot}){
     const value=await exec(tool,[...(mac?['find-generic-password','-w']:['lookup']),...attrs(slot)])
     return mac?Buffer.from(value,'base64').toString('utf8'):value
   },
   async remove({slot}){
     await exec(tool,[mac?'delete-generic-password':'clear',...attrs(slot)])
   }
 }
}
export function keyStore(dir=process.env.GUANLUO_HOME||join(homedir(),'.guanluo'),vault=systemVault()){
 const file=join(dir,'deepseek.json')
 async function record(){
   let raw
   try{raw=await readFile(file,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw e}
   const r=JSON.parse(raw)
   if(typeof r?.slot!=='string'||!/^[0-9a-f-]{36}$/.test(r.slot)||r.vault!==vault.name)throw Error('vault')
   return r
 }
 return {
   name:vault.name,
  async load(){
   const r=await record()
   if(!r)return null
   return {model:r.model,key:await vault.load(r),...(typeof r.baseUrl==='string'&&r.baseUrl?{baseUrl:r.baseUrl}:{})}
  },
  async save({key,model,baseUrl}){
     await mkdir(dir,{recursive:true,mode:0o700})
     const prev=await record()
     const slot=randomUUID(),tmp=file+'.'+slot
     // Keep the previous credential usable until its replacement is verified.
     // 接口地址不是机密，明文随记录保存；只有密钥进入系统凭据库。
   const next={slot,model,...(baseUrl?{baseUrl}:{}),vault:vault.name,protected:await vault.save(slot,key)}
     try{
       if(await vault.load(next)!==key)throw Error('vault')
       await writeFile(tmp,JSON.stringify(next),{mode:0o600,flag:'wx'})
       await rename(tmp,file)
     }catch(e){
       await unlink(tmp).catch(()=>{})
       await vault.remove(next).catch(()=>{})
       throw e
     }
     if(prev)try{await vault.remove(prev)}catch{return 'cleanup'}
   },
   async clear(){
     const r=await record()
     if(!r)return
     await vault.remove(r)
     await unlink(file)
   }
 }
}
