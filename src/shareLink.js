import {frameFor} from './teachingFrames.js'
import {channels,codes} from './routes.js'
import {catalog,rhythmTitle} from './structures.js'
import {limbFor} from './limbs.js'
import {levels} from './transparency.js'
import {readings} from './readings.js'
import {checkedPlan,shotKey} from './shotOptions.js'
import {publicStep,shotId} from './wristShot.js'
import {title} from './storyboard.js'
import {publicPart,publicTarget} from './publicScene.js'
import {themes} from './themes.js'

// Public links describe only catalog objects. Never serialize a bookmark,
// camera, text query, user-selected files, provider settings or speech.
const prefix='#scene/1/'
export const publicAtlas='https://michael2008s.github.io/TCMHolographic/atlas.html'
const labels=new Map(catalog.map(([id,name])=>[id,name]))
const regionNames=new Map([['-',''],['hand','手部'],['foot','足部'],['face','头面'],['chest','胸腔'],['abdomen','腹部']])
const presetIds=new Map([['mix','综合透视'],['bone','骨骼肌肉'],['flow','血管走行'],['organ','内脏观察']])
const placement={M:'正中',L:'左侧',R:'右侧'}
const millis=t=>Math.round(t*1000)
const number=(s,limit)=>/^(0|[1-9]\d{0,3})$/.test(s)&&Number(s)<=limit
const layerNames=['auto','none','all','twelve',...codes]

function packLayers(state){
 if(!state||state.symbol&&state.symbol!=='off')return ''
 for(const [id,name] of presetIds){
   if(Object.entries(levels(name)).every(([key,value])=>value===state[key]))return '~'+id+'.'+(state.meridian||'auto')
 }
 return ''
}
function fromLayers(token){
 const pair=token.split('.')
 if(pair.length!==2||!presetIds.has(pair[0])||!layerNames.includes(pair[1]))return
 return {name:presetIds.get(pair[0]),meridian:pair[1]}
}
function unpack(parts){
 const [kind,key,a,b,c]=parts
 const len=parts.length
 if(kind==='home'&&len===1)return {kind,label:'身体探索'}
 if(kind==='all'&&len===2&&['12','14'].includes(key))return {kind,central:key==='14',label:key==='14'?'十四经脉':'十二经脉'}
 if(kind==='route'&&len===4&&codes.includes(key)){
   const r=channels[key],point=a==='-'?null:r.points.findIndex(p=>p.id===a)
   if(point===-1||!(r.midline?b==='M':['L','R'].includes(b)))return
   const name=point===null?r.name:r.points[point].name+' '+a
   return {kind,id:key,point,side:b,label:placement[b]+' · '+name}
 }
 if(kind==='parts'&&len===5&&regionNames.has(a)&&['L','R'].includes(b)){
   const ids=key.split(',')
   if(ids.length>catalog.length||new Set(ids).size!==ids.length||!ids.every(id=>labels.has(id)))return
   if(['hand','foot'].includes(a)&&limbFor(ids)!==a)return
   let slice=null
   if(c!=='-'){
     if(!/^[xyz]\d{1,2}$/.test(c)||!number(c.slice(1),98))return
     slice={axis:c[0],depth:+c.slice(1)}
   }
   const first=ids.length===1?labels.get(ids[0]):rhythmTitle(ids)||regionNames.get(a)||ids.slice(0,2).map(id=>labels.get(id)).join('、')+(ids.length>2?'等':'')
   const label=(limbFor(ids)?placement[b]+' · ':'')+first+(slice?' · 剖面':'')
   return {kind,ids,closeup:a==='-'?'':a,side:b,slice,label}
 }
 if(kind==='reading'&&len===3&&['plain','original','sketch'].includes(a)){
   const item=readings.find(r=>r.key===key)
   if(item)return {kind,reading:{key,tab:a,clip:null},label:'原典 · '+item.line}
 }
 if(kind==='hour'&&len===2&&number(key,1439))return {kind,minute:+key,label:'传统时辰 · '+Math.floor(key/60)+' 时 '+key%60+' 分'}
 if(kind==='show'&&len===5&&number(a,5)&&number(b,1000)){
   const theme=themes.find(t=>t.id===key)
   if(!theme?.steps[+a])return
   const extra=c==='-'?[]:c.split(',')
   if(extra.length>6||new Set(extra).size!==extra.length||!extra.every(id=>labels.has(id)))return
   return {kind,steps:theme.steps,index:+a,t:b/1000,extra,label:theme.title+' · 第 '+(+a+1)+' 镜'}
 }
 if(kind==='shot'&&len===5&&number(c,1000)){
   const side=['L','R','M'].includes(b)?b:undefined
   const [step]=checkedPlan([shotKey({kind:key,id:a,side})],[{index:0,seconds:6,view:['organ','part'].includes(key)?b:'auto',axis:key==='slice'?b:'z'}])
   if((step.axis||step.view||step.side||'auto')!==b)return
   return {kind,steps:[step],index:0,t:c/1000,extra:[],label:'单镜 · '+title(step)}
 }
 return publicTarget(parts)
}
export function parseScene(hash){
 if(typeof hash!=='string'||hash.length>490||!hash.startsWith(prefix)||!/^[A-Za-z0-9.,+/_~-]+$/.test(hash.slice(prefix.length)))return null
 const tokens=hash.slice(prefix.length).split('~')
 if(tokens.length>2)return null
 try{
   const s=unpack(tokens[0].split('/'))
   if(!s)return null
   if(tokens.length===2){
     if(tokens[1].startsWith('hold.')){
       const f=frameFor(s,tokens[1].slice(5))
       if(!f)return null
       s.frame=f.id
       s.label+=' · 定格'+f.label
       return s
     }
     const layer=fromLayers(tokens[1])
     if(!layer||!['home','all','route','parts'].includes(s.kind)||s.slice)return null
     s.xray={...levels(layer.name),meridian:layer.meridian}
     s.label+=' · '+layer.name
   }
   return s
 }catch{return null}
}

function pack(s){
 const layers=packLayers(s.layers?.xray)
 switch(s.kind){
   case 'home':return 'home'+layers
   case 'all':return 'all/'+(s.central?'14':'12')+layers
   case 'route':{
     const {id,point,side}=s.path
     return ['route',id,point==null?'-':channels[id]?.points[point]?.id,side].join('/')+layers
   }
   case 'anatomy':{
     const {selected,closeup,closeSide,slice}=s.anatomy
     return ['parts',selected.join(','),closeup||'-',closeSide||'L',slice?slice.axis+slice.depth:'-'].join('/')+(slice?'':layers)
   }
   case 'clock':return 'hour/'+s.minute
   case 'reading':return ['reading',s.reading.key,s.reading.tab].join('/')
   case 'projection':{
     const {steps,index,t,extra}=s.plan
     const theme=themes.find(t=>t.steps.length===steps.length&&t.steps.every((v,i)=>{
       const w=steps[i]
       return shotKey(w)===shotKey(v)&&v.view===w.view&&v.axis===w.axis
     }))
     if(theme)return ['show',theme.id,index,millis(t),extra?.join(',')||'-'].join('/')
     // A private conversation may compose several scenes. Share this shot alone.
     const step=publicStep(steps[index],extra)
     const {kind,view,axis,side}=step
     return ['shot',kind,shotId(step),view||axis||side||'auto',millis(t)].join('/')
   }
 }
}
export function describeShare(s){
 if(!s)return null
 const part=publicPart(s)??pack(s)
 if(!part)return null
 const hash=prefix+part+(s.frame?'~hold.'+s.frame:'')
 const item=parseScene(hash)
 if(!item)return null
 const simplified=!!(s.layers?.xray&&!item.xray||s.anatomy?.plate||item.kind==='shot')
 return {hash,label:item.label,simplified:!!simplified&&item.kind!=='study',linkOnly:!!item.linkOnly}
}

// Never copy a local filesystem path, loopback address or URL credentials.
export function shareBase(href){
 try{
   const u=new URL(href)
   if(u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.includes('.')&&
      !/(?:^|\.)(localhost|local|internal)$/.test(u.hostname)&&!/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)&&
      u.origin.length+u.pathname.length<=220)return u.origin+u.pathname
 }catch{}
 return publicAtlas
}
export function readSharedText(text){
 if(typeof text!=='string'||text.length>800)return null
 const str=text.trim()
 if(str.startsWith('#'))return parseScene(str)
 try{
   const url=new URL(str)
   if(url.protocol==='https:'&&!url.username&&!url.password&&!url.search)return parseScene(url.hash)
 }catch{}
 return null
}
