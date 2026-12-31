import {preview} from './preview.mjs'
import {codes} from '../src/routes.js'
import {framingKeys} from '../src/film.js'
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const targets={portrait:[390,664],landscape:[844,390],desktop:[1440,900]}
// Keep this clock in its own browser. The continuous tours below use real time.
if(!process.argv[2]||process.argv[2]==='portrait')await preview(async({p,tap})=>{
 await tap('#tourHome')
 await p.waitForSelector('#filmSpot')
 const samples=await p.evaluate(async()=>{
   const get=id=>document.getElementById(id)
   const seek=get('seek'),route=get('routePicker'),spot=get('filmSpot'),label=get('filmChange')
   const next=ms=>new Promise(done=>{
     window.filmClock+=ms
     requestAnimationFrame(()=>done([!spot.hidden,label.hidden?'':label.textContent]))
   })
   const jump=value=>{
     seek.value=String(value)
     seek.dispatchEvent(new Event('input',{bubbles:true}))
   }
   const rows=[]
   window.filmClock=performance.now()+300
   for(const [code,anchor] of [['ST',6],['ST',8],['BL',40],['BL',54]]){
     if(route.value!==code){
       route.value=code
       route.dispatchEvent(new Event('change',{bubbles:true}))
     }
     const ticks=[...get('ticks').children].map(el=>parseFloat(el.style.left)*10)
     const midpoint=i=>Math.round((ticks[i-1]+ticks[i])/2)
     jump(midpoint(anchor-1))
     const before=await next(100)
     // 1 ms keeps the last drawing on screen at every supported refresh rate.
     jump(midpoint(anchor))
     const enterHeld=await next(1),transfer=await next(100)
     jump(midpoint(anchor+1))
     const exitHeld=await next(1),after=await next(100)
     rows.push({code,anchor,frames:[before,enterHeld,transfer,exitHeld,after]})
   }
   return rows
 })
 for(const {code,anchor,frames} of samples){
   const gap=[false,'图谱换段 · '+code+anchor+' → '+code+(anchor+1)]
   const active=[true,'']
   assert.deepEqual(frames,[active,active,gap,gap,active],code+anchor+' 换段提示和光点须与绘制同步')
 }
},{viewport:{width:390,height:664},init:()=>{
 const request=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>request(t=>fn(window.filmClock??t))
}})

for(const [profile,[width,height]] of Object.entries(targets)){
 if(process.argv[2]&&process.argv[2]!==profile)continue
 await preview(async({p,tap,shot})=>{
   await tap('#tourHome')
   await p.waitForSelector('#filmSpot')
   if(process.env.SPEED!=='1'){await tap('#speed');await tap('#speed')}
   await p.evaluate(selectors=>{
     const $=id=>document.getElementById(id)
     const rect=el=>el.getBoundingClientRect()
     const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
     // Choosing the playback speed through the UI takes time on slow devices.
     // Rewind and render the initial pose before starting the measured tour.
     if($('routePicker').value!=='LU')throw Error('巡览未从肺经开始')
     $('seek').value='0'
     $('seek').dispatchEvent(new Event('input',{bubbles:true}))
     const watch={
       id:document.querySelector('meta[name=guanluo-build]').content,
       width:innerWidth,height:innerHeight,speed:$('speed').textContent,
       records:{},errors:[],done:false
     }
     window.filmAudit=watch
     const frame=()=>{
       const value=+$('seek').value,code=$('routePicker').value,spot=$('filmSpot')
       const row=watch.records[code]??={min:value,max:0,frames:0,near:0,far:0,gap:0,labels:0,transfers:{},unmarked:0}
       row.frames++;row.max=Math.max(row.max,value)
       const bounds=rect($('atlas'))
       const controls=selectors.flatMap(selector=>{
         const el=document.querySelector(selector)
         if(!el||el.hidden||getComputedStyle(el).visibility==='hidden')return []
         const r=rect(el)
         return r.width&&r.height?[[selector,r]]:[]
       })
       const bar=rect($('motion')),menu=rect($('cinema'))
       if(overlap(bar,menu)&&watch.errors.length<16)watch.errors.push([code,value,'transport','cinema'])
       const test=(name,r)=>{
         function fail(reason){
           if(watch.errors.length<16)watch.errors.push([code,value,name,reason,Math.round(r.x),Math.round(r.y)])
         }
         if(r.left<bounds.left||r.top<bounds.top||r.right>bounds.right||r.bottom>bounds.bottom)fail('超出画布')
         for(const [id,b] of controls)if(overlap(r,b))fail(id)
         controls.push([name,r])
       }
       if(value!==1000){
         if(!spot.hidden){row[spot.dataset.surface]++;test('光点',rect(spot))}
         else row.gap++
         const label=$('filmChange')
         if(!label.hidden){
           const k=label.textContent
           row.transfers[k]=(row.transfers[k]||0)+1
           if(!spot.hidden||!label.getBoundingClientRect().width){
             if(watch.errors.length<16)watch.errors.push([code,value,'分段与光点冲突',k])
           }
         }else if(spot.hidden)row.unmarked++
         for(const btn of document.querySelectorAll('#labels button:not([hidden])')){
           row.labels++;test(btn.getAttribute('aria-label'),rect(btn))
         }
       }
       if(code==='LU'&&row.frames===1)$('play').click()
       if(value===1000&&code==='LR'){watch.done=true;return}
       requestAnimationFrame(frame)
     }
     requestAnimationFrame(frame)
   },framingKeys)
   for(const id of ['LU','ST','BL','KI','GB','LR']){
     await p.waitForFunction(id=>{
       const list=['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR']
       const k=document.querySelector('#routePicker').value
       return list.indexOf(k)>list.indexOf(id)||k===id&&+document.querySelector('#seek').value>343
     },id,{timeout:160000})
     await shot('film-'+profile+'-'+id)
   }
   await p.waitForFunction(()=>window.filmAudit.done,null,{timeout:95000})
   const result=await p.evaluate(()=>window.filmAudit)
   await writeFile('.work/next/film-'+profile+'.json',JSON.stringify(result,null,2))
   console.log(profile,result)
   assert.equal(result.speed,process.env.SPEED==='1'?'1×':'2×')
   assert.equal(result.width,width)
   assert.equal(result.height,height)
   assert.deepEqual(Object.keys(result.records),codes.slice(0,12))
   for(const [code,row] of Object.entries(result.records)){
     assert(row.max>=965&&row.min===0&&row.near+row.far>=24,code+' 覆盖不足')
     const labels=({ST:['ST6 → ST7','ST8 → ST9'],BL:['BL40 → BL41','BL54 → BL55']})[code]||[]
     assert.deepEqual(Object.keys(row.transfers),labels.map(s=>'图谱换段 · '+s),code)
     assert(row.unmarked===0,code+' 存在无提示的意外中断')
   }
   assert.deepEqual(result.errors,[])
 },{phone:profile!=='desktop',viewport:{width,height}})
}
