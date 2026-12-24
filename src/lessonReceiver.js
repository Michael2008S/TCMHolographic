import {storySteps,validatePack} from './extensionPacks.js'
import {describeShare,publicAtlas} from './shareLink.js'
import {shareTarget} from './shareTarget.js'
import {publicDestination} from './receiverPolicy.js'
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

export const lessonMinimum=scenes=>scenes.some(s=>s.citation==='w0b')?33:scenes.some(s=>/^(h|t1|g(22|34|37))/.test(s.citation))?31:scenes.some(s=>s.citation?.startsWith('g'))?29:28
export function delivery(pack,site=publicDestination()){
 const scenes=validatePack(pack).data.scenes
 const hash=code(scenes)
 const {major=0,minor=0}=site.receiver||{}
 const minimum=lessonMinimum(scenes)
 const same=major>4||major===4&&minor>=minimum
 const start=startOf(scenes)
 const frame=!scenes[start].key.startsWith('reading:')&&describeShare({kind:'projection',plan:{steps:[storySteps(pack)[start]],index:0,t:0,extra:[]}})
 const fallback=frame&&shareTarget(frame.hash)
 const [a,b,c=0]=fallback?.minimum?.split('.').map(Number)||[]
 const supports=major>a||major===a&&(minor>b||minor===b&&(site.receiver.patch??0)>=c)
 return {hash,start,full:same,url:same?publicAtlas+hash:supports?fallback.url:null,minimum:fallback?.minimum}
}

import {atlasFamilies,localMinor} from './releaseFamilies.js'
import {citationFor} from './lessonSources.js'
export const receiverVersions=atlasFamilies.filter(v=>+v.split('.')[1]>=28&&+v.split('.')[1]<=localMinor)

import {catalogRequirement} from './packCatalog.js'

export function missingReaderDetails(scenes,receiver,lang){
 if(receiver&&(receiver.major>4||receiver.major===4&&(receiver.minor>32||receiver.minor===32&&receiver.patch>=1)))return ''
 const w=(a,b)=>word(a,b,lang)
 const missing=[]
 if(scenes.some(s=>/^h\d+$/.test(s.citation)))missing.push(w('时辰配属来源和独立昼夜节律栏','time references and separate circadian reading'))
 if(scenes.some(s=>s.key.startsWith('topic:term.')))missing.push(w('节气观察任务','solar term activity'))
 return missing.length?w('旧版或未知版本可能缺少','Older or unknown versions may miss ')+missing.join(' / ')+w('。请另送本版完整离线读本。','. Send the complete offline reader too.'):''
}

// Predict file and code compatibility separately. This never changes the public destination.
export function receiverPreview(draft,shown,version,lang='zh-CN'){
 const w=(a,b)=>word(a,b,lang)
 const raw=validatePack(draft),published=validatePack(shown)
 const target=receiverVersions.includes(version)?version:null
 const [,minor,patch=0]=target?target.split('.').map(Number):[]
 const site=target?{receiver:{major:4,minor,patch}}:{receiver:null}
 const link=delivery(raw,site)
 const decoded=shortInput(link.hash,lang)?.sequence.scenes
 if(!decoded)throw Error(w('编号无法完整还原','Code could not be restored'))
 const file=(name,pack,privateFile)=>{
   const minimum=catalogRequirement(pack).version
   const readable=target&&target.localeCompare(minimum,'en',{numeric:true})>=0
   return {name,minimum,mode:readable?'file':'reader',scenes:pack.data.scenes,
     fields:Object.keys(pack).filter(k=>k!=='data').concat(privateFile?['draft']:[])}
 }
 return [
   {name:w('公开编号','Public code'),minimum:'4.'+lessonMinimum(decoded),
    mode:link.full?'all':link.url?'first':'reader',scenes:decoded,fields:[],
    warning:missingReaderDetails(decoded,site.receiver,lang),start:link.start+1,url:link.url},
   file(w('署名包','Attributed pack'),published,false),
   file(w('私人备份 · 仅本人','Private backup · Personal only'),raw,true)
 ].map((row,index)=>{
   const fields=[...new Set([...row.fields,...row.scenes.flatMap(s=>Object.keys(s))])]
   const omitted=['author','note','paraphrase','origin','uid','pauseAt','peer'].filter(k=>!fields.includes(k))
   const visible=row.mode==='reader'?[]:row.mode==='first'?[{key:row.scenes[link.start].key}]:row.scenes
   const visibleFields=row.mode==='reader'?[]:row.mode==='first'?['key']:fields
   const lost=fields.filter(k=>!visibleFields.includes(k))
   const lines=visible.map((s,i)=>{
     const r=citationFor(s,lang,visible)
     return [row.mode==='first'?row.start:i+1,s.key,s.start?'★':'',s.seconds&&s.seconds+'s',r?.quote,r?.ref,s.note,s.paraphrase].filter(Boolean).join(' · ')
   })
   const fallback=version==='offline'?w('请打开另附的 HTML 读本。离线无法访问外链。','Open the separate HTML reader. External links require a connection.'):
     !target?w('版本未知，无法确认可读镜头。请另送读本。','Unknown version. Send the reader too.'):
     row.mode==='first'?w('单镜链接只给起点画面，整课请另送读本。','The fallback link opens a single view. Send the reader for the lesson.'):
     row.mode==='reader'?w('此版本不能完整打开，请另送读本。','Send the reader for this version.'):index===2?w('仅限本人。','Personal use only.'):''
   return {...row,fields,omitted,visible,visibleFields,lost,lines,fallback}
 })
}
