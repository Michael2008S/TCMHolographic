// Development-only probe. Drive the same timeline input used when scrubbing
// the app. tests/film.mjs still covers every frame of continuous playback.
import assert from 'node:assert/strict'
import {writeFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {codes} from '../src/routes.js'

const routes=codes.slice(0,12)
await preview(async({p,tap})=>{
 await tap('#tourHome')
 await p.waitForSelector('#filmSpot')
 const rows=await p.evaluate(async ids=>{
   const get=id=>document.getElementById(id)
   const route=get('routePicker'),seek=get('seek'),spot=get('filmSpot')
   const frame=()=>new Promise(done=>requestAnimationFrame(()=>done()))
   const rows=[]
   for(const id of ids){
     if(route.value!==id){
       route.value=id
       route.dispatchEvent(new Event('change',{bubbles:true}))
     }
     for(const value of [0,350,650,965]){
       seek.value=String(value)
       seek.dispatchEvent(new Event('input',{bubbles:true}))
       await frame()
       await frame()
       const r=spot.getBoundingClientRect(),bounds=get('atlas').getBoundingClientRect()
       const visible=r.width>0&&r.height>0&&r.left>=bounds.left&&r.top>=bounds.top&&r.right<=bounds.right&&r.bottom<=bounds.bottom
       rows.push({x:r.x,y:r.y,hidden:spot.hidden,id:route.value,tick:+seek.value,visible:!spot.hidden&&visible,transfer:!get('filmChange').hidden})
     }
   }
   return rows
 },routes)
 await writeFile('.work/next/keyframes.json',JSON.stringify(rows,null,2))
 assert.deepEqual(rows.map(r=>[r.id,r.tick]),routes.flatMap(id=>[0,350,650,965].map(t=>[id,t])))
 for(const row of rows)assert.notEqual(row.visible,row.transfer,JSON.stringify(row))
 console.log('竖屏关键帧',rows.length)
},{viewport:{width:390,height:664}})
