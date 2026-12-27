import {fetchWeather} from './timeAtlasWeather.js'
// Desktop disallows direct renderer egress. Accept a station code or rounded point only.
export async function serveWeather(req,res,address,token,load=fetchWeather){
 const length=Number(req.headers['content-length'])
 if(!token||req.headers['x-guanluo']!==token||req.headers.origin!=='http://'+address||
    req.method!=='POST'||req.headers['content-type']!=='application/json'||!(length>0&&length<=120)){
   res.writeHead(403);return res.end()
 }
 const controller=new AbortController()
 res.once('close',()=>controller.abort())
 try{
   let raw=''
   for await(const part of req)raw+=part
   const {provider,lat,lon}=JSON.parse(raw)
   const result=await load({provider,lat,lon},AbortSignal.any([controller.signal,AbortSignal.timeout(10000)]))
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':'application/json'})
   res.end(JSON.stringify(result))
 }catch{res.writeHead(502);res.end()}
}
