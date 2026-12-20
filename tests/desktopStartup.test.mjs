import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import startup from '../desktop/startup.cjs'
const {issue,waitForService}=startup
const meta={version:'3.6.0-preview.1',guanluoBuild:'1234abc567'}
const hello={ready:true,version:meta.version,id:meta.guanluoBuild}

test('启动错误按已知代码分组，诊断提示不拼接未知异常内容',()=>{
 for(const [code,group] of Object.entries({EADDRINUSE:'PORT',EACCES:'ACCESS',ENOSPC:'SPACE',ENOENT:'MISSING',ERR_ATLAS_MISMATCH:'VERSION',ETIMEDOUT:'TIMEOUT',ERR_CONNECTION_REFUSED:'PAGE',ENOMEM:'MEMORY',EXIT:'EXIT',constructor:'START'})){
   const info=issue({code,message:'/Users/private/name',stack:'api-key'})
   assert.equal(info.code,group)
   assert.doesNotMatch(JSON.stringify(info),/private|api-key/)
 }
 assert.equal(issue(null).code,'START')
 assert.equal(issue({code:'__proto__'}).code,'START')
 assert.match(issue({code:'PORT'}).detail,/4177/)
})
test('仅同版本同构建可加载，初始化失败、超时和进程退出只回报一次',async()=>{
 for(const [event,data,code] of [
   ['message',{...hello,id:'stale'},'VERSION'],['message',{...hello,version:'3.5'},'VERSION'],
   ['message',{ready:false,code:'EADDRINUSE'},'PORT'],['message',null,'START'],['error',{code:'EPERM'},'ACCESS'],['exit',1,'EXIT'],[null,null,'TIMEOUT']
 ]){
   const child=new EventEmitter(),losses=[]
   const started=waitForService(child,meta,e=>losses.push(e),15)
   if(event)child.emit(event,data)
   await assert.rejects(started,e=>issue(e).code===code)
   child.emit('exit',1)
   child.emit('message',hello)
   assert.deepEqual(losses,[])
 }
})
test('服务运行中丢失连接只通知一次，可用独立新进程重试',async()=>{
 const losses=[]
 for(let i=1;i<=2;i++){
   const child=new EventEmitter()
   const ready=waitForService(child,meta,e=>losses.push(issue(e).code))
   child.emit('message',hello)
   await ready
   child.emit('exit',1)
   child.emit('error',new Error('delayed'))
   assert.equal(losses.length,i)
   assert.equal(losses.at(-1),'EXIT')
 }
})
