import {available,transcribe,attachSpeech} from './dictation.mjs'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {retrieve} from './vector.mjs'
import {teach} from './tutor.mjs'
import {semantic} from './semantic.mjs'
import {classify} from './intent.mjs'
const address='127.0.0.1:4176'
const model=process.env.GUANLUO_MODEL?.trim()
if(model&&(!/^[a-z0-9._:/-]+$/i.test(model)||/cloud/i.test(model)))throw Error('请使用本机已安装的本地模型')
const raw=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
const native=model==='apple-local'
const teacher=process.env.GUANLUO_TEACHER==='1'
const dictation=teacher&&native&&await available()
const generate=teacher?await (await import('../runtime/inference.mjs')).loadTeacher():null
const html=raw.replace('<body>','<body data-dictation="'+(dictation?'mac':'off')+'" data-local-model="'+(native?'apple':String(!!model))+'" data-teacher="'+(teacher?'qwen':'off')+'">')
let busy=false
const server=createServer(async(req,res)=>{
  if(req.headers.host!==address){res.writeHead(403);return res.end()}
  if(dictation&&req.method==='POST'&&req.url==='/dictate')return transcribe(req,res,address)
  if(req.method==='POST'&&((model&&req.url==='/intent')||(native&&req.url==='/nodes')||(teacher&&req.url==='/teach'))){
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
      if(busy){res.writeHead(429);return res.end()}
      busy=true
      let result
      const job=new AbortController()
      res.once('close',()=>{if(!res.writableEnded)job.abort()})
      try{result=req.url==='/teach'?await teach(q,previous,generate,AbortSignal.any([job.signal,AbortSignal.timeout(25000)])):req.url==='/nodes'?{ids:await retrieve(q)}:native?await semantic(q):await classify(q,model)}
      finally{busy=false}
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
      res.end(JSON.stringify(result))
    }catch{res.writeHead(400);res.end()}
    return
  }
  if(req.method==='GET'&&['/','/index.html'].includes(req.url)){
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
    res.end(html)
  }else{res.writeHead(404);res.end()}
})
if(dictation)attachSpeech(server,address)
server.listen(4176,'127.0.0.1',()=>console.log('http://127.0.0.1:4176'))
