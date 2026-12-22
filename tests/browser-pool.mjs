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
