import {pairIds,versePair} from './verseCatalog.js'
import {publicAtlas,shareBase} from './shareLink.js'
import {publicDestination} from './receiverPolicy.js'

const prefix='#scene/1/verses/1/'
export function verseHash(index){
 if(!Number.isInteger(index)||!pairIds[index])throw Error('未知对读')
 return prefix+pairIds[index]
}
export function parseVerse(hash){
 if(typeof hash!=='string'||!hash.startsWith(prefix))return null
 const index=pairIds.indexOf(hash.slice(prefix.length))
 return index===-1?null:{kind:'versePair',index}
}
export function verseTarget(index,mode,href=''){
 const group=verseHash(index)
 if(mode==='group')return publicAtlas+group
 if(mode==='here'&&shareBase(href)!==publicAtlas)return shareBase(href)+group
 if(mode!=='first'&&mode!=='second')throw Error('未知阅读入口')
 const {reading:r}=versePair(index,'zh-CN').lines[mode==='first'?0:1]
 return publicAtlas+'#scene/1/reading/'+r.key+'/'+(r.kind==='deep'?'plain':'sketch')
}
export function verseDefault({receiver:r}=publicDestination()){
 return r&&(r.major>4||r.major===4&&r.minor>=13)?'group':'first'
}
