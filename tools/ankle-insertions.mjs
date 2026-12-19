import atlas from '../data/atlas.json' with {type:'json'}
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

// Artist-selected targets in model mm, snapped to named mesh vertices.
export function insertions(){
 const bytes=gunzipSync(readFileSync('data/atlas.bin'))
 const result={L:{},R:{}}
 for(const key of ['legs','feet','calf']){
   const g=atlas.groups[key]
   let start=g.offset
   for(const [id,,name,count] of g.items){
     const side=name.startsWith('Left')?'L':'R'
     const targets={soleus:[[172,-703,-19]],calcaneus:[[185,-779,-46],[203,-780,-19]],fibula:[[199,-751,0],[198,-757,-9]],talus:[[202,-757,17]]}[name.toLowerCase().split(' ').slice(1).join(' ')]
     if(targets)result[side][name.split(" ")[1].toLowerCase()]=targets.map(([x,y,z])=>{
       const vertices=Array.from({length:count},(_,i)=>[0,2,4].map(k=>bytes.readInt16LE(start+6*i+k)/32))
       const dist=([u,v,w])=>Math.hypot(Math.abs(u)-x,v-y,w-z)
       return vertices.reduce((a,b)=>dist(a)<dist(b)?a:b)
     })
     start+=6*count
   }
 }
 return result
}
if(process.argv.includes('--print'))console.log(JSON.stringify(insertions(),null,2))
