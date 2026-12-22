import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {decode} from './endpointReceiver.mjs'
import {describeShare,publicAtlas} from '../src/shareLink.js'
import receipt from '../data/public-receiver.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}

for(const same of [false,true])await preview(async({p,tap,wait,shot})=>{
 const observed=Date.parse(receipt.observed+'T12:00:00Z')
 await p.clock.setFixedTime(new Date(observed))
 const level=id=>p.getAttribute('#'+id,'data-level')
 const open=async(root,end)=>{
   const {hash}=describeShare({kind:'network',root,end,side:'R',mode:'2d'})
   await p.evaluate(hash=>location.hash=hash,hash)
   await tap('#shareNetwork')
   return publicAtlas+hash
 }
 const url=await open('LU7','LU9')
 assert.equal(await level('sentFeatures'),same?'course':'graph')
 assert.equal(await p.inputValue('#sceneURL'),url)
 assert.equal(await decode(p.locator('#shareQR')),url)
 await tap('#checkReceiver summary')
 const versions=await p.locator('#receiverVersion option').evaluateAll(rows=>rows.map(row=>row.value.split('-')[0]))
 assert.equal(versions.filter(v=>v==='4.16.1').length,1)
 assert.equal(await p.inputValue('#receiverVersion'),pkg.version)
 assert.equal(await level('predictedFeatures'),'course')
 assert.match(await p.innerText('#predictedFeatures'),/用整段创作/)
 await wait(360);await shot('same-link-'+(same?'current':'recorded'))
 for(const [version,expected] of [['4.0.0','graph'],['4.4.0','graph'],['4.6.0','course'],['4.12.0','course'],['4.12.1','course'],['4.13.0','course'],['','unknown']]){
   await p.selectOption('#receiverVersion',version)
   assert.equal(await level('predictedFeatures'),expected)
   assert.equal(await p.inputValue('#sceneURL'),url)
 }
 assert.equal(await decode(p.locator('#shareQR')),url)
 await p.selectOption('#receiverVersion',pkg.version)
 await p.selectOption('#shareReceiver','end')
 assert.equal(await level('sentFeatures'),'location')
 assert.equal(await level('predictedFeatures'),'location')
 assert.equal(await level('fullFeatures'),'course')
 assert.equal(await decode(p.locator('#shareQR')),publicAtlas+'#scene/1/route/LU/LU9/R')
 await tap('#keepScene')
 assert.equal(await p.inputValue('#sceneURL'),url)
 await tap('#closeShare');await tap('#netClose')
 const cross=await open('LI20','LI18')
 assert.equal(await level('sentFeatures'),same?'course':'location')
 assert.equal(await p.inputValue('#receiverVersion'),pkg.version)
 await p.selectOption('#shareReceiver','exact')
 assert.equal(await p.inputValue('#sceneURL'),cross)
 assert.equal(await level('sentFeatures'),same?'course':'crossing')
 await tap('#checkReceiver summary')
 await p.selectOption('#receiverVersion','4.2.0')
 assert.equal(await level('predictedFeatures'),'crossing')
 await p.selectOption('#receiverVersion','4.2.1')
 assert.equal(await level('predictedFeatures'),'graph')
 await p.selectOption('#receiverVersion','4.6.0')
 assert.equal(await level('predictedFeatures'),'course')
 await tap('#closeShare');await tap('#netClose')
 await open('LU7','LU10')
 assert.equal(await level('sentFeatures'),'graph')
 assert(!await p.isVisible('#relationMaker'))
 await tap('#closeShare');await tap('#netClose')
 await p.clock.setFixedTime(new Date(observed+31*86400000))
 await open('LU7','LU9')
 assert.equal(await level('sentFeatures'),same?'course':'unknown')
 assert.match(await p.innerText('#shareScope'),same?/本站版本/:/记录已过期/)
 assert.equal(await level('predictedFeatures'),'course')
 await tap('#closeShare');await tap('#netClose')
 await p.evaluate(()=>location.hash='#scene/1/route/LU/LU7/R')
 if(await p.isVisible('#shareScene'))await tap('#shareScene')
 else{await tap('#layerBtn');await tap('#shareLayer')}
 assert(!await p.isVisible('#shareCapabilities'))
},{viewport:{width:same?320:390,height:same?570:730},...(same?{url:publicAtlas,offline:true,setup:p=>p.route(/^https?:/,r=>
 r.request().url()===publicAtlas?r.fulfill({path:'dist/index.html',contentType:'text/html'}):r.abort())}:{})})
