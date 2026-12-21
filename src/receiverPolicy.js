import receipt from '../data/public-receiver.json' with {type:'json'}
import {publicAtlas} from './shareLink.js'

// Use an offline receipt for the fixed public destination. Never send a probe.
export function publicReceiver(href='',version='',record=receipt){
 const same=href.split(/[?#]/)[0]===publicAtlas
 const value=same?version:record?.url===publicAtlas?record.version:null
 const parts=/^(\d+)\.(\d+)\.(\d+)(?:-preview\.\d+)?$/.exec(value)
 if(!parts)return null
 const [,major,minor,patch]=parts.map(Number)
 return {major,minor,patch,source:same?'本站版本':'公开站记录',version:value}
}

// Public links always point at the fixed atlas unless the author chooses
// another HTTPS address. Never use the sender version for an unrelated host.
export function publicDestination(href='',version='',record=receipt,now=Date.now()){
 const here=href.split(/[?#]/)[0]===publicAtlas
 const receiver=publicReceiver(href,version,record)
 if(!receiver)return {state:'unknown'}
 if(here)return {state:'current',receiver}
 const date=record.observed
 const time=Date.parse(date+'T00:00:00Z')
 if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==date||
   !/^[a-f0-9]{10}$/.test(record.build)||!Number.isFinite(now))return {state:'unknown'}
 // Receipt dates use a calendar day. Allow the next UTC date for time zones.
 const days=Math.floor((now-time)/86400000)
 if(days< -1||days>30)return {state:'stale',date}
 return {state:'record',receiver,date}
}

export function deckMode({receiver:r}){
 if(!r)return 'legacy'
 if(r.major>4||r.major===4&&r.minor>=12)return 'group'
 if(r.major===4)return 'exact'
 if(r.major===3&&(r.minor>8||r.minor===8&&r.patch>0))return 'holds'
 if(r.major===3&&r.minor===8)return 'v38'
 return 'legacy'
}
