import {chromium} from './chrome.mjs'
const options={channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']}

export async function groupBrowser(group){
 // Keep real service-worker lifetimes, offline reload and continuous film isolated.
 if(['site','film','workbench'].includes(group))return null
 return chromium.launchServer({...options,host:'127.0.0.1'})
}
export function openBrowser(endpoint){
 if(!endpoint)return chromium.launch(options)
 if(!/^ws:\/\/127\.0\.0\.1:\d+\/[a-z0-9-]+$/i.test(endpoint))throw Error('预览浏览器须位于本机')
 return chromium.connect(endpoint,{timeout:15000})
}

// Recycle after four groups. Each script still connects separately and
// creates fresh contexts. Local-only groups never acquire a server.
export function lanePools(launch=groupBrowser){
 const pools=new Map()
 async function close(dir){
   const slot=pools.get(dir)
   pools.delete(dir)
   if(slot)await slot.server.close()
 }
 return {
   async get(dir,group){
     if(['site','film','workbench'].includes(group)){
       await close(dir)
       return null
     }
     if(pools.get(dir)?.count>=4)await close(dir)
     if(!pools.has(dir))pools.set(dir,{count:0,server:await launch(group)})
     const slot=pools.get(dir)
     slot.count++
     return slot.server
   },
   close:()=>Promise.all([...pools.keys()].map(close))
 }
}
