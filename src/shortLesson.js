import {storySteps} from './extensionPacks.js'
import {publicAtlas} from './shareLink.js'
import {word} from './timeWords.js'

const prefix='#scene/1/short/1/'
export const startOf=scenes=>Math.max(0,scenes.findIndex(s=>s.start))
export {code as shortCode}
function code(scenes){
 storySteps({data:{scenes}})
 return prefix+startOf(scenes)+'/'+scenes.map(s=>[encodeURIComponent(s.key),s.seconds,s.view||'-',s.axis||'-',s.citation||'-'].join(',')).join('/')
}
export function shortInput(text,lang='zh-CN'){
 if(typeof text!=='string'||text.length>800)return
 const raw=text.trim()
 if(!raw.startsWith(prefix)&&!raw.startsWith(publicAtlas+prefix))return
 const hash=raw.startsWith('#')?raw:raw.slice(publicAtlas.length)
 const [index,...rows]=hash.slice(prefix.length).split('/')
 if(!/^[0-5]$/.test(index)||+index>=rows.length||rows.length>6)return
 try{
   const scenes=rows.map((v,i)=>{
     const [id,s,view,axis,citation]=v.split(',')
     return {key:decodeURIComponent(id),seconds:+s,...(view!=='-'?{view}:{}),...(axis!=='-'?{axis}:{}),
       ...(citation!=='-'?{citation}:{}),...(i===+index?{start:true}:{})}
   })
   if(code(scenes)!==hash)return
   const w=(a,b)=>word(a,b,lang)
   const title=w('同伴短课','Shared lesson')
   const source=w('公开镜头与内置出处 · 未含作者文字','Public shots and sources · Author text excluded')
   return {kind:'shortLesson',sequence:{title,route:title,source,steps:storySteps({data:{scenes}}),scenes,
     label:w('起点为第 '+(+index+1)+' 镜，确认后可编辑。','Starts at shot '+(+index+1)+'. Confirm to edit.'),
     ids:scenes.map(s=>s.key+(s.citation?' · '+s.citation:'')),note:w('仅预览，未保存。','Preview only. Not saved.')}}
 }catch{return}
}
