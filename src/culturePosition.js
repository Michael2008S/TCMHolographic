import {publicAtlas} from './shareLink.js'
import {drawQr} from './localQr.js'
import {pairIds} from './verseCatalog.js'
import {checkedPlaces} from './versePlaces.js'
import {seasonPlace,checkedSeason} from './seasonPlaces.js'
import {word} from './timeWords.js'

// Only public catalogue coordinates. Parse and re-encode to reject aliases,
// unknown IDs, extra fields, malformed numbers and appended text.
const prefix='#scene/1/passage/1/'
export function passageCode(item){
 if(Object.hasOwn(item,'season')){
   const p=checkedSeason(item)
   return prefix+['s',p.season,p.section,p.at,p.step,p.via===undefined?p.term??'-':'t'+p.via,p.anchor,...(p.peer===undefined?[]:['p'+p.peer])].join('/')
 }
 const [p]=checkedPlaces([item])
 return prefix+['v',p.pair,p.gloss||'-',p.side||'-',p.mode||(p.plain?'plain':'text'),p.sources].join('/')
}
export function parsePassage(raw){
 if(typeof raw!=='string'||!raw.startsWith(prefix)||raw.length>150)return null
 const [kind,a,b,c,d,e,,other]=raw.slice(prefix.length).split('/')
 try{
   if(kind==='s'){
     const via=e?.startsWith('t')?Number(e.slice(1)):undefined
     const place=seasonPlace(+a,b,+c,+d,via!==undefined||e==='-'?null:+e,via,other===undefined?undefined:Number(other.slice(1)))
     if(passageCode(place)===raw)return {kind:'seasonPlace',place}
   }
   if(kind==='v'){
     const place={pair:a,plain:d==='plain',sources:+e,...(b==='-'?{}:{gloss:b}),...(c==='-'?{}:{side:c}),...(['source','diagram'].includes(d)?{mode:d}:{})}
     if(passageCode(place)===raw)return {kind:'versePair',index:pairIds.indexOf(a),place}
   }
 }catch{/* Reject a stale passage without navigating. */}
 return null
}
export function sharePassage(host,current){
 const b=document.createElement('button'),result=document.createElement('div')
 b.type='button'
 b.textContent=word('生成当前阅读编号','Get current reading code')
 b.onclick=()=>{
   const text=document.createElement('input')
   text.readOnly=true;text.style.maxWidth='100%'
   const item=current()
   text.value=passageCode(item)
   const url=publicAtlas+text.value
   text.setAttribute('aria-label',b.textContent)
   const min=item.peer===undefined?'4.22+':'4.23+'
   result.replaceChildren(word(item.section?'本次篇章与观察站':'本次对读与词位',item.section?'Passage and stop':'Reading and word')+' · '+min+word(' 分享面板可粘贴。旧版请用整组或静态读本。',' · Paste in Share. For older versions use a group or static reader.'),text)
   const link=document.createElement('a')
   link.href=url;link.textContent=url;link.style.overflowWrap='anywhere'
   link.rel='noreferrer';link.target='_blank'
   result.append(link)
   try{
     const canvas=drawQr(document.createElement('canvas'),url,312)
     canvas.style.maxWidth='100%';canvas.style.height='auto'
     canvas.setAttribute('aria-label',word('本次阅读二维码','Reading QR'))
     result.append(canvas)
   }catch{result.append(word('二维码不可用，请复制链接。','QR unavailable. Copy the link.'))}
   const status=document.createElement('small')
   status.setAttribute('role','status')
   for(const share of [false,true]){
     const button=document.createElement('button')
     button.type='button'
     button.textContent=share?word('系统分享','Share'):word('复制链接','Copy link')
     button.onclick=async()=>{
       try{
         if(share)await navigator.share({url})
         else await navigator.clipboard.writeText(url)
         status.textContent=share?'':word('已复制','Copied')
       }catch(e){
         if(e.name!=='AbortError')status.textContent=word('请长按链接复制，或复制编号。','Copy the link or code manually.')
       }
     }
     result.append(button)
   }
   result.append(status)
   text.focus();text.select()
 }
 host.append(b,result)
}
