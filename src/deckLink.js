import {parseStop} from './courseStop.js'
import {parseWrist,readHandoff} from './wristLink.js'
import {parsePassage} from './culturePosition.js'
import {parseVerse} from './verseLink.js'
import {deckMode} from './receiverPolicy.js'
import {checkedDeck,deckChoices} from './viewDeck.js'
import {publicAtlas,readSharedText,shareBase,parseScene} from './shareLink.js'
import {shareTarget,receiverPolicy} from './shareTarget.js'

// A deliberately separate envelope from the single-scene parser. Each mark
// is relative to the named origin, never to the previous view or list index.
// New catalogue orderings cannot silently turn an inhale into an exhale.
const prefix='#scene/1/deck/1/'
const study='#scene/1/study/'
const lookup=new Map()
function marks(origin){
 if(lookup.has(origin))return lookup.get(origin)
 const choices=deckChoices(origin)
 if(!choices)return
 const main=parseScene(origin)
 const options=new Map([['original',origin]])
 for(const hash of choices.slice(1)){
   const scene=parseScene(hash)
   const key=scene.side!==main.side?'side':scene.solo!==main.solo?'scope':scene.frame
   if(!key||options.has(key))throw Error('对照条件重复')
   options.set(key,hash)
 }
 lookup.set(origin,options)
 return options
}
export function allViews(origin){
 return checkedDeck({format:'guanluo-views/1',origin,views:deckChoices(origin)})
}
export function deckHash(input){
 const {origin,views}=checkedDeck(input)
 const keys=new Map([...marks(origin)].map(([k,h])=>[h,k]))
 return prefix+origin.slice(study.length)+'/'+views.map(v=>keys.get(v)).join(',')
}
export function parseDeck(hash){
 if(typeof hash!=='string'||hash.length>180||!hash.startsWith(prefix)||!/^[a-zA-Z0-9~./,]+$/.test(hash.slice(prefix.length)))return null
 try{
   const i=hash.lastIndexOf('/')
   const origin=study+hash.slice(prefix.length,i),options=marks(origin)
   if(!options)return null
   const views=hash.slice(i+1).split(',').map(k=>options.get(k))
   const value=checkedDeck({format:'guanluo-views/1',origin,views})
   return deckHash(value)===hash?value:null
 }catch{return null}
}
// Pasting only reads the fragment. Never follow the address, trust a supplied
// title, or include a receiver's host or path in a reshared link.
export function readPublicInput(text){
 if(typeof text!=='string'||text.length>800)return null
 const s=text.trim()
 if(s.startsWith('观络 · '))return readHandoff(s)
 let hash=s
 if(!s.startsWith('#')){
   try{
     const u=new URL(s)
     if(u.protocol!=='https:'||u.username||u.password||u.search||/\s/.test(s))return null
     hash=u.hash
   }catch{return null}
 }
 if(/^#scene\/1\/lesson\/[12]\//.test(hash))return parseStop(hash)
 if(hash.startsWith('#scene/1/wrist/'))return parseWrist(hash)
 if(hash.startsWith('#scene/1/passage/'))return parsePassage(hash)
 if(hash.startsWith('#scene/1/verses/'))return parseVerse(hash)
 if(!hash.startsWith('#scene/1/deck/'))return readSharedText(s)
 const deck=parseDeck(hash)
 return deck?{kind:'deck',deck}:null
}
export const receivesDeck=receiver=>deckMode({receiver})==='group'
export function deckTargets(input,mode='group',here=''){
 const deck=checkedDeck(input)
 if(mode==='group'||mode==='here'){
   const base=mode==='here'?shareBase(here):publicAtlas
   return [{url:base+deckHash(deck),minimum:'4.12',group:true}]
 }
 if(!['exact','holds','v38','legacy'].includes(mode))throw Error('未知接收版本')
 // 3.8.1 added holds to the existing studies. The ankle arrived later.
 return deck.views.map(v=>shareTarget(v,receiverPolicy('',mode==='holds'?(parseScene(v).frame?'exact':'v38'):mode)))
}
