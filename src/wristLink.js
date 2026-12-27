import {publicAtlas,shareBase} from './shareLink.js'
import {wristPartners} from './coursePrompts.js'
import {receiverRelease} from './releaseFamilies.js'
import {verseTarget} from './verseLink.js'
import {word,timeLang} from './timeWords.js'

// Version 1 identifies a fixed editorial stop, never an arbitrary route,
// question, scene or source supplied by another person.
const stops=['R03','G78','G29','G31','G30','G83']
const prefix='#scene/1/wrist/1/'
const order=reverse=>reverse?[...stops].reverse():stops
const paired='#scene/1/wrist/2/'
export function wristHash({side,reverse,step,companion}){
 if(!['R','L'].includes(side)||typeof reverse!=='boolean'||!Number.isInteger(step)||step<0||step>=stops.length)throw Error('无效的腕后文化卡')
 if(companion!==undefined){
   if(!wristPartners(reverse,step,companion))throw Error('无效的腕后对照')
   return paired+side+'/'+(reverse?'back':'read')+'/'+order(reverse)[step]+'/'+order(reverse)[companion]
 }
 return prefix+side+'/'+(reverse?'back':'read')+'/'+order(reverse)[step]
}
export function parseWrist(hash){
 if(typeof hash!=='string'||(!hash.startsWith(prefix)&&!hash.startsWith(paired))||hash.length>40)return null
 const [side,mode,id,peer]=hash.slice(prefix.length).split('/')
 const reverse=mode==='back',step=order(reverse).indexOf(id)
 if(step<0||!['R','L'].includes(side))return null
 const value={kind:'wristLesson',side,reverse,step}
 if(hash.startsWith(paired)){
   value.companion=order(reverse).indexOf(peer)
   if(!wristPartners(reverse,step,value.companion))return null
 }
 return wristHash(value)===hash?value:null
}
export function wristMode({receiver:r}={},pairedCard=false){
 // Only verified 5.x receivers support both card formats. A teaching
 // milestone alone does not identify a supported receiver release.
 if(r?.major===5&&receiverRelease([r.major,r.minor,r.patch].join('.')))return 'step'
 if(r?.major!==4)return 'first'
 if(r.minor<15)return r.minor>=13?'group':'first'
 if(pairedCard&&(r.minor<24||r.minor===24&&!(r.patch>=1)))return 'single'
 return 'step'
}
export function wristTarget(place,mode,here=''){
 const hash=wristHash(place)
 if(mode==='single')return publicAtlas+wristHash({...place,companion:undefined})
 if(mode==='step')return publicAtlas+hash
 if(mode==='here'&&shareBase(here)!==publicAtlas)return shareBase(here)+hash
 if(['first','second','group'].includes(mode))return verseTarget(0,mode)
 throw Error('未知的腕后接收方式')
}
export function wristHint(place,mode,lang=timeLang()){
 const w=(a,b)=>word(a,b,lang)
 const label=(place.side==='R'?w('右侧','Right'):w('左侧','Left'))+' · '+
   (place.reverse?w('反读','Reverse'):w('正读','Forward'))+' · '+
   w('第 '+(place.step+1)+' 幅','Step '+(place.step+1))+' · '+order(place.reverse)[place.step]+(place.companion==null?'':w(' · 对照第 '+(place.companion+1)+' 幅',' · Compare step '+(place.companion+1)))
 if(place.companion!=null)return {label,note:((mode==='step'||mode==='here')?w('双幅编号需 4.24.1 或更新版本。','Paired code requires 4.24.1+.'):w('兼容链接不保留对照，请另发双幅编号，需 4.24.1。','Fallback omits the comparison. Send the paired code for 4.24.1+.'))}
 const exact=w('4.15 起可在分享面板粘贴本幅编号。','From 4.15, paste the step code into Share.')
 const follow=place.reverse?w('4.14 可从大肠经到列缺的关系路径反读，选择腕侧和步骤。','In 4.14, follow the path from the Large Intestine channel to LU7, then choose wrist and step.'):
   w('4.14 请在“两根手指”选择腕侧，再选对应步骤。','In 4.14, choose the wrist in Two fingers, then the step.')
 const line=mode==='second'?w('次指','index finger'):w('大指','thumb')
 const note=mode==='step'||mode==='here'?w('支持 4.15 的站点会直接打开这一幅。','A 4.15+ site opens this step directly.'):
   mode==='group'?w('链接打开两句。4.13 可对读，请用离线卡看本幅。','This link opens both lines in 4.13+. In 4.13, use the offline card for the step.')+follow:
   w('链接只打开“'+line+'”一句。请同时发送离线卡查看两句和本幅。','The link opens only the '+line+' line. Send the offline card for both lines and this step.')
 return {label,note:note+' '+exact}
}

// Keep the copyable message deterministic. Pasting it can only reopen the
// local catalogue. Never follow a URL extracted from arbitrary prose.
export function handoff(place,mode,lang){
 const code=wristHash(place),{label,note}=wristHint(place,mode,lang)
 const target=wristTarget(place,mode)
 return ['观络 · '+label,note,target,code].join('\n')
}
export function readHandoff(s){
 if(!s.startsWith('观络 · '))return null
 // Some share targets append the URL field even when it is in the text.
 // Never trust or follow it. Match the entire regenerated payload below.
 const code=s.match(/#scene\/1\/wrist\/2\/[LR]\/(?:read|back)\/[GR]\d{2}\/[GR]\d{2}/)?.[0]??s.match(/#scene\/1\/wrist\/1\/[LR]\/(?:read|back)\/[GR]\d{2}/)?.[0]
 const place=parseWrist(code)
 if(!place)return null
 for(const lang of ['zh-CN','zh-Hant','en'])for(const mode of ['first','second','group','step','single']){
   const message=handoff(place,mode,lang)
   const url=wristTarget(place,mode)
   for(const sep of ['\n','',' ','\r\n']){
     const text=message.replaceAll('\n',sep)
     if(s===text||['\n','\r\n',' ',''].some(join=>s===text+join+url))return place
   }
 }
 return null
}
