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
   text.value=passageCode(current())
   text.setAttribute('aria-label',b.textContent)
   result.replaceChildren(word('本次生成的位置 · 在 4.22+ 分享面板粘贴。旧版请分享整组。','Captured here · Paste in Share on 4.22+. For older readers share the group.'),text)
   text.focus();text.select()
 }
 host.append(b,result)
}
