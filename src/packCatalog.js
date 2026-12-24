import {availableShots,shotKey} from './shotOptions.js'
import {traditionalText} from './chineseScript.js'

// V1's requires field denotes the pack format's base version. All the 3.x
// readers match that literal. Compute the actual catalogue requirement from
// validated keys instead of trusting a claim in the imported file.
function introduced({kind,id,side,hands}){
 if(kind==='belongs'||kind==='chain'&&side)return '4.2'
 if(kind==='fork'&&hands)return '4.1'
 if(kind==='chain'||/^(detail|solo)$/.test(kind)&&id.startsWith('ankle.'))return '4.0'
 if(kind==='frame'&&/^cage\.(9|23)\./.test(id))return '4.26'
 if(kind==='frame'&&id.startsWith('pulmonary.19.'))return '4.20'
 if(kind==='frame')return id.endsWith('.solo')?'4.1':'3.9'
 if(kind==='detail'||kind==='solo'){
   const [group,num]=id.split('.')
   if(group==='wrist'&&+num>=54||group==='pulmonary'&&+num>=22)return '3.8'
   if(group==='wrist'&&+num>=40)return '3.6'
 }
 if(!side&&(['organ','point','route','fork'].includes(kind)||kind==='slice'&&originalSlices.has(id)))return '3.0'
 return '3.4'
}
const originalSlices=new Set('chest lungs colon digestive spleen heart small bladder kidneys gall liver'.split(' '))
const levels=new Map(availableShots().map(s=>[shotKey(s),introduced(s)]))
export function shotMinimum(key){
 const level=levels.get(key)
 if(!level)throw Error('未收录的镜头编号')
 return level
}
export function catalogRequirement(pack){
 const items=pack.kind==='story'?pack.data.scenes:pack.kind==='resource'?pack.data.entries:[]
 if(!items.length)return null
 const selected=items.map(({key,citation,start,origin,pauseAt,uid,own})=>own?'4.34.1':citation==='w0b'?'4.33':uid?'4.32':/^(h|t1|g(22|34|37))/.test(citation)?'4.31':pauseAt!=null?'4.30':citation?.startsWith('g')?'4.29':origin?'4.28.1':start?'4.28':citation?'4.27':shotMinimum(key))
 const version=selected.reduce((a,b)=>a.localeCompare(b,'en',{numeric:true})>0?a:b)
 const indices=selected.flatMap((v,i)=>v===version?[i+1]:[])
 return {version,indices}
}
export function catalogHint(pack,lang='zh-CN'){
 const info=catalogRequirement(pack)
 if(!info)return ''
 const {version,indices}=info
 const kind=pack.kind==='story'
 const en=lang==='en',prefix=en?(kind?'Shots':'Entries'):(kind?'镜头':'条目')
 const list=indices.slice(0,6).join(en?', ':'、')+(indices.length>6?'…':'')
 const text=en?prefix+' '+list+' · Requires atlas catalogue '+version+' or later.':prefix+' '+list+' · 需用观络 '+version+' 或更新版的镜头目录。'
 return lang==='zh-Hant'?traditionalText(text):text
}
