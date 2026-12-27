import {installedDictation,transcribe,attachSpeech} from './dictation.mjs'
import {serveWeather} from '../src/timeAtlasWeatherService.js'
import {createServer} from 'node:http'
import {readFile,stat,mkdir,writeFile} from 'node:fs/promises'
import {retrieve} from './vector.mjs'
import {direct} from '../src/director.js'
import {teach} from './tutor.mjs'
import {semantic} from './semantic.mjs'
import {classify} from './intent.mjs'
import {manager} from './models.mjs'
import {speechService} from '../speech/host.mjs'
import {localName} from './ollama.mjs'
import {buildInfo} from './build-info.mjs'
import {deepseekSettings} from './deepseek-settings.mjs'
import {attachAgentBridge} from './agent-bridge.mjs'
import {createMcpHttpHandler} from './mcp-http.mjs'
import {randomBytes} from 'node:crypto'
const cloudOnly=process.argv.includes('--deepseek-only')
const bridgeEnabled=process.argv.includes('--enable-agent-bridge')||process.env.GUANLUO_AGENT_BRIDGE==='1'
const customBridgeToken=process.env.GUANLUO_BRIDGE_TOKEN?.trim()||''
const bridgeToken=bridgeEnabled?(customBridgeToken||randomBytes(24).toString('hex')):''
if(bridgeEnabled&&!customBridgeToken){
  await mkdir(new URL('../.work/',import.meta.url),{recursive:true})
  await writeFile(new URL('../.work/agent-bridge.token',import.meta.url),bridgeToken,{mode:0o600})
}
// Pass an allowlist even after saving or clearing credentials in the UI.
const {DEEPSEEK_API_KEY,GUANLUO_DEEPSEEK_MODEL}=process.env
const settings=await deepseekSettings(undefined,cloudOnly?{DEEPSEEK_API_KEY,GUANLUO_DEEPSEEK_MODEL}:process.env)
const port=Number(process.env.GUANLUO_PORT||4176)
if(!Number.isInteger(port)||port<1||port>65535)throw Error('GUANLUO_PORT 须为 1 至 65535 的端口号。')
const address='127.0.0.1:'+port
const model=cloudOnly?'':process.env.GUANLUO_MODEL?.trim()
if(model&&!localName(model))throw Error('请使用本机已安装的本地模型')
const pageFile=new URL('../dist/index.html',import.meta.url)
const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'))
let raw,stamp,info
async function refresh(){
 const file=await stat(pageFile)
 const next=[file.ino,file.size,file.mtimeMs].join('.')
 if(next===stamp)return
 const html=await readFile(pageFile,'utf8')
 info=buildInfo(html,version)
 raw=html;stamp=next
}
await refresh()
const native=model==='apple-local'
const models=cloudOnly?{token:randomBytes(24).toString('hex'),provider:'offline'}:await manager({force:process.env.GUANLUO_TEACHER==='1'})
const speech=cloudOnly?null:await speechService(address,models.token)
const installed=(native||process.argv.includes('--dictation'))?await installedDictation():[]
const dictation=installed.includes('zh-CN')
function page(){
 return raw.replace('<body>','<body data-ai="'+(cloudOnly?'deepseek':'mixed')+'" data-sleep-flash="'+settings.plans.sleepFlash+'" data-planners="'+settings.plans.providers.join(',')+'" data-speech="'+(speech?.state().ready?'kokoro':'system')+'" data-models="'+models.token+'"'+(bridgeEnabled?' data-control-path="/agent-bridge" data-agent-bridge="'+bridgeToken+'"':'')+' data-dictation-languages="'+installed.join(',')+'" data-dictation="'+(dictation?'mac':'off')+'" data-local-model="'+(native?'apple':String(!!model))+'" data-teacher="'+models.provider+'">')
}
let busy=false
const server=createServer(async(req,res)=>{
  if(req.headers.host!==address||(process.env.GUANLUO_SECRET&&req.headers['x-desktop-session']!==process.env.GUANLUO_SECRET)){res.writeHead(403);return res.end()}
  if(bridgeEnabled&&req.url==='/mcp')return mcpHttp.handle(req,res)
  if(bridgeEnabled&&req.url.startsWith('/agent-bridge/'))return agentBridge.handle(req,res)
  if(req.url==='/time/weather')return serveWeather(req,res,address,models.token)
  if(req.url==='/settings/deepseek')return settings.handle(req,res,address,models.token)
  if(req.url==='/time/guide'||req.url==='/agent/step'||req.url==='/chat'||req.url==='/plan'||req.url==='/guide')return settings.plans.handle(req,res,address,models.token)
  if(!cloudOnly&&req.url.startsWith('/models/'))return models.handle(req,res,address,busy)
  if(speech&&req.url.startsWith('/speech/'))return speech.handle(req,res)
  if(installed.length&&req.method==='POST'&&req.url==='/dictate')return transcribe(req,res,address,installed)
  if(req.method==='POST'&&((model&&req.url==='/intent')||(native&&req.url==='/nodes')||(models.generate&&['/teach','/direct'].includes(req.url)))){
    const length=Number(req.headers['content-length'])
    if(req.headers.origin!=='http://'+address||req.headers['content-type']!=='application/json'||!length||length>1024){
      res.writeHead(403);return res.end()
    }
    try{
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req)raw+=part
      const {q,previous}=JSON.parse(raw)
      if(typeof q!=='string'||!q.trim()||q.length>160)throw Error('invalid')
      if(busy||models.busy){res.writeHead(429);return res.end()}
      busy=true
      let result
      const job=new AbortController()
      res.once('close',()=>{if(!res.writableEnded)job.abort()})
      try{result=req.url==='/direct'?await direct(q,models.generate,AbortSignal.any([job.signal,AbortSignal.timeout(9000)])):req.url==='/teach'?await teach(q,previous,models.generate,AbortSignal.any([job.signal,AbortSignal.timeout(25000)])):req.url==='/nodes'?{ids:await retrieve(q)}:native?await semantic(q):await classify(q,model)}
      finally{busy=false}
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(result))
    }catch{res.writeHead(400);res.end()}
    return
  }
  if(req.method==='GET'&&/^\/tts-[0-9a-f]{16}\.mp3$/.test(req.url)){
    try{
      const clip=await readFile(new URL('../speech/static-audio'+req.url,import.meta.url))
      res.writeHead(200,{'Content-Type':'audio/mpeg','Cache-Control':'public, max-age=31536000, immutable'})
      return res.end(clip)
    }catch{res.writeHead(404);return res.end()}
  }
  if(req.method==='GET'&&['/','/index.html'].includes(req.url)){
    try{await refresh()}catch{
      res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'})
      return res.end('页面与服务版本不一致或构建文件缺失。请重新启动观络服务。')
    }
    res.setHeader('X-Guanluo-Build',info.id)
    res.setHeader('X-Guanluo-Version',version)
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; frame-src blob:; style-src 'unsafe-inline'; img-src data: blob:; media-src blob:; connect-src 'self' ws://"+address+"; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    res.end(page())
  }else{res.writeHead(404);res.end()}
})
const agentBridge=bridgeEnabled?attachAgentBridge(server,address,bridgeToken):null
const mcpHttp=bridgeEnabled?createMcpHttpHandler({bridge:agentBridge,address,bridgeToken}):null
if(dictation)attachSpeech(server,address)
server.requestTimeout=3600000
server.once('error',error=>{
 if(process.connected&&process.send){
   const code=['EADDRINUSE','EACCES','EPERM','ENOMEM'].includes(error.code)?error.code:'START'
   process.send({ready:false,code},()=>process.exit(1))
   return
 }
 if(error.code!=='EADDRINUSE')throw error
 console.error('端口 '+port+' 已被占用。请关闭旧服务后重启，或用 GUANLUO_PORT 指定其他端口。')
 process.exitCode=1
})
server.listen(port,'127.0.0.1',()=>{
 console.error('观络 v'+version+' · 构建 '+info.id)
 console.log('http://'+address)
 process.send?.({ready:true,...info,...(bridgeEnabled?{bridgeEnabled,bridgeToken}:{})})
})
if(process.send)process.once('disconnect',()=>process.exit())
