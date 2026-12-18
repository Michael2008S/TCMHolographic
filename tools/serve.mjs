import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {retrieve} from './vector.mjs'
import {semantic} from './semantic.mjs'
import {classify} from './intent.mjs'
const address='127.0.0.1:4176'
const model=process.env.GUANLUO_MODEL?.trim()
if(model&&(!/^[a-z0-9._:/-]+$/i.test(model)||/cloud/i.test(model)))throw Error('请使用本机已安装的本地模型')
const raw=await readFile(new URL('../dist/index.html',import.meta.url),'utf8')
const native=model==='apple-local'
const html=model?raw.replace('<body>',native?'<body data-local-model="apple">':'<body data-local-model="true">'):raw
let busy=false
createServer(async(req,res)=>{
  if(req.headers.host!==address){res.writeHead(403);return res.end()}
  if(model&&req.method==='POST'&&(req.url==='/intent'||(native&&req.url==='/nodes'))){
    const length=Number(req.headers['content-length'])
    if(req.headers.origin!=='http://'+address||req.headers['content-type']!=='application/json'||!length||length>1024){
      res.writeHead(403);return res.end()
    }
    try{
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req)raw+=part
      const q=JSON.parse(raw).q
      if(typeof q!=='string'||!q.trim()||q.length>160)throw Error('invalid')
      if(busy){res.writeHead(429);return res.end()}
      busy=true
      let result
      try{result=req.url==='/nodes'?{ids:await retrieve(q)}:native?await semantic(q):await classify(q,model)}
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
}).listen(4176,'127.0.0.1',()=>console.log('http://127.0.0.1:4176'))
