import {first,last,dateOf,day,at,read} from './timeAtlasCycles.js'
export const vaultName='guanluo.time.observations.1'
export const areas=['全身','头面','肩背','胸部','腹部','腰部','上肢','下肢']
export const sources=['本人自述','设备读数','检查报告']
export const feelings=['未记录','偏冷','适中','偏热']
const encoder=new TextEncoder(),decoder=new TextDecoder()
const check=ok=>{if(!ok)throw Error('invalid')}
const bytes=n=>crypto.getRandomValues(new Uint8Array(n))
function base64(buf){
 const a=new Uint8Array(buf)
 let str=''
 for(let i=0;i<a.length;i+=8192)str+=String.fromCharCode(...a.subarray(i,i+8192))
 return btoa(str)
}
const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const validText=(s,n)=>typeof s==='string'&&s.length<=n
const choice=(n,arr)=>Number.isInteger(n)&&n>=0&&n<arr.length
export function record({id,ms,area,source,feel,sleep,note}){
 check(typeof id==='string'&&/^[a-f0-9-]{36}$/.test(id)&&Number.isSafeInteger(ms)&&ms%60000===0&&ms>=first&&ms<=last)
 check(choice(area,areas)&&choice(source,sources)&&choice(feel,feelings))
 check(sleep===null||Number.isFinite(sleep)&&sleep>=0&&sleep<=24)
 check(validText(note,280)&&(note.trim()||feel||area||sleep!==null))
 return {id,ms,area,source,feel,sleep,note}
}
function validate({name,rows}){
 check(validText(name,24)&&Array.isArray(rows)&&rows.length<=5000)
 const items=rows.map(record)
 check(new Set(items.map(r=>r.id)).size===rows.length)
 return {name,rows:items.sort((a,b)=>b.ms-a.ms)}
}
export async function unlock(pass,raw){
 check(validText(pass,256)&&pass.trim().length>=8)
 let salt,cipher,iv
 if(raw!==null){
   check(validText(raw,4400000))
   const input=JSON.parse(raw)
   check(input.v===1)
   salt=unpack(input.salt);iv=unpack(input.iv);cipher=unpack(input.data)
   check(salt.length===16&&iv.length===12)
 }else salt=bytes(16)
 const k=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const data=cipher?validate(JSON.parse(decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher)))):{name:'',rows:[]}
 async function seal(input){
   const iv=bytes(12),value=validate(input)
   const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(value)))
   const raw=JSON.stringify({v:1,salt:base64(salt),iv:base64(iv),data:base64(box)})
   check(raw.length<=4400000)
   return {raw,value}
 }
 return {data,seal}
}
export function replaceStored(store,previous,next){
 if(store.getItem(vaultName)!==previous)throw Error('changed')
 if(next===null)store.removeItem(vaultName)
 else store.setItem(vaultName,next)
}
export function windowRows(rows,ms,days){
 const end=at(dateOf(ms),'00:00')+day
 return rows.filter(r=>r.ms>=end-days*day&&r.ms<end)
}
export function review(rows,ms,days){
 const selected=windowRows(rows,ms,days),byDate=new Map(),terms=new Set()
 for(const r of selected){
   const date=dateOf(r.ms)
   terms.add(read(r.ms).term.name)
   if(!byDate.has(date))byDate.set(date,[])
   byDate.get(date).push(r)
 }
 const recent=selected.filter(r=>r.sleep!==null)
 return {selected,byDate,terms,sleep:recent.length?(recent.reduce((s,r)=>s+r.sleep,0)/recent.length).toFixed(1):null}
}
