// The separate popup receiver already shipped with a distinct playback runtime.
// Keep it byte-for-byte equal to d3b4390417352714353fe74e7e67d27885c8354a.
// This plugin is scoped to the V2 Plus bundle. The atlas and V3 use src/ as usual.
import {readFile} from 'node:fs/promises'
import {basename,dirname,resolve} from 'node:path'
import {createHash} from 'node:crypto'
const published={
 'voice.js':'7b12ca1f9805587317bd39c83642e285db572051c3eb0906c13759aef40442af',
 'staticSpeech.js':'4b0a83548ee08d710c443666b14810278de03ecd5cbe88b5413240f44482a604'
}
export async function popupRuntime(){
 const originals=new Map()
 for(const [file,hash] of Object.entries(published)){
   const data=await readFile(new URL('./'+file,import.meta.url))
   if(createHash('sha256').update(data).digest('hex')!==hash)throw Error('V2 Plus 已发布播放组件校验失败 '+file)
   originals.set(resolve('src',file),data)
 }
 return {name:'published-popup-runtime',setup(build){
   const found=new Set()
   build.onLoad({filter:/[\\/](voice|staticSpeech)\.js$/},({path})=>{
     if(!originals.has(path))return
     found.add(basename(path))
     return {contents:originals.get(path),resolveDir:dirname(path),loader:'js'}
   })
   build.onEnd(result=>{
     if(!result.errors.length&&found.size!==originals.size)throw Error('V2 Plus 缺少原版组件')
   })
 }}
}
