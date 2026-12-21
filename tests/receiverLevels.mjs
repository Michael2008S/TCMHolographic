import assert from 'node:assert/strict'
import {describeShare} from '../src/shareLink.js'
import {shareTarget} from '../src/shareTarget.js'
import {receiverFeatures} from '../src/receiverPreview.js'

// Check the controls rendered by the original code of the receiving build.
export async function checkLevels(browser,url,version){
 const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:700}})
 const rows=[],errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 try{
   await p.goto(url,{timeout:95000})
   await p.waitForSelector('#loading[hidden]',{state:'attached'})
   assert.equal(await p.getAttribute('[name=guanluo-version]','content'),version)
   for(const [root,end] of [['LU7','LU9'],['LU8','LU7'],['GV22','GV20'],['LU7','LU10'],['LU7','LU'],['LU7','肺'],['LU','肺'],['LU','LI'],['LI19','LI20'],['LU7','大肠'],['LU','大肠'],['LI20','LU']]){
     const {hash}=describeShare({kind:'network',root,end,side:'R',mode:'2d'})
     const expected=receiverFeatures(shareTarget(hash),version)
     await p.evaluate(hash=>location.hash=hash,hash)
     await p.waitForSelector('#network[open] #netList [data-relation]')
     const play=await p.isVisible('#netCourse'),card=await p.isVisible('#netCard'),compose=await p.isVisible('#netCompose')
     if(expected.level!=='crossing')assert.deepEqual([play,card,compose],[expected.play,expected.card,expected.compose],[version,root,end,play,card,compose,expected.text].join(' '))
     rows.push({version,root,end,hash,level:expected.level,play,card,compose})
     await p.tap('#netClose')
     await p.waitForSelector('#network[open]',{state:'detached'})
   }
   assert.deepEqual(errors,[])
   return rows
 }finally{await p.close()}
}
