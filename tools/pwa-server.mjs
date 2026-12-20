import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {execFile} from 'node:child_process'
import {pathToFileURL} from 'node:url'
const mime={'review-progress.json':'application/json','index.html':'text/html; charset=utf-8','app.webmanifest':'application/manifest+json','sw.js':'text/javascript','icon-192.png':'image/png','icon-512.png':'image/png'}
export function serve(root,port=4196){
 const server=createServer(async(req,res)=>{
  const file=req.url.split('?')[0].slice(1)||'index.html'
  const chunk=/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(file)
  if(!chunk&&!Object.hasOwn(mime,file)||req.headers.host!=='127.0.0.1:'+server.address().port){res.writeHead(404);return res.end()}
  try{
   const data=await readFile(new URL(file,root))
   res.writeHead(200,{'Content-Type':chunk?'application/octet-stream':mime[file],'Cache-Control':'no-cache'})
   res.end(data)
  }catch{res.writeHead(500);res.end()}
 })
 return server.listen(port,'127.0.0.1')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const server=serve(new URL(process.argv[2]||'../release/pwa/',import.meta.url))
 server.on('error',()=>{console.error('无法启动，请检查 4196 端口是否被占用。');process.exitCode=1})
 server.once('listening',()=>{
  const url='http://127.0.0.1:4196/'
  console.log('请打开 '+url+' ，点击安装并等待离线就绪。按 Control+C 停止。')
  if(process.platform==='darwin')execFile('/usr/bin/open',[url])
 })
}
