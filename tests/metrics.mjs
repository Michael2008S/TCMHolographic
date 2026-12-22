import {cpus,freemem,totalmem,loadavg} from 'node:os'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const exec=promisify(execFile)
const cpu=()=>cpus().reduce(([idle,sum],{times})=>[idle+times.idle,sum+Object.values(times).reduce((a,b)=>a+b,0)],[0,0])
export function measure(){
 const samples=[]
 let last=cpu(),busy=false
 async function sample(){
   if(busy)return
   busy=true
   const [idle,total]=cpu()
   const row={at:Date.now(),free:freemem(),total:totalmem(),load:loadavg()[0],
      usage:total>last[1]?1-(idle-last[0])/(total-last[1]):null}
   last=[idle,total]
   samples.push(row)
   try{
     const {stdout}=await exec('ps',['-A','-o','rss=,comm='],{timeout:3000})
     const chrome=stdout.split('\n').filter(s=>/Chrome|Chromium/.test(s))
     row.chrome=chrome.length
     row.chromeRSSKiB=chrome.reduce((s,line)=>s+parseInt(line,10),0)
     if(process.platform==='darwin')row.swap=(await exec('sysctl',['-n','vm.swapusage'],{timeout:2000})).stdout.trim()
   }catch{/* Optional counters can be unavailable under sandbox policies. */}
   busy=false
 }
 const timer=setInterval(sample,10000)
 timer.unref()
 return ()=>{clearInterval(timer);return samples}
}

export function durations(groups){
 return Object.fromEntries(groups.map(g=>[g.group,g.tests.reduce((n,t)=>n+t.ms,0)]))
}

export function pressure(load=loadavg()[0],cores=cpus().length,free=freemem()){
 return load>cores*2&&free<256*1024**2
}
