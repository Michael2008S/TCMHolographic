import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
await preview(async({p,tap,ask,wait,shot})=>{
 await tap('#openPocket')
 await ask('先看肺部，再看剖面，最后沿肺经漫游')
 await tap('#voicePlan')
 await p.waitForFunction(()=>window.log.length>0)
 assert.match(await p.innerText('#projectLine'),/气道/)
 await wait(800)
 await shot('narrated')
 await tap('#projectPause')
 assert.equal(await p.evaluate(()=>window.log.at(-1)),'cancel')
 await tap('#projectNext')
 await p.locator('#projectSeek').fill('670')
 await tap('#projectPause')
 await p.waitForFunction(()=>window.log.at(-1).includes('空白'))
 await tap('#projectNext')
 await p.waitForFunction(()=>window.log.at(-1).includes('中府'))
 await tap('#projectSound')
 assert.equal(await p.evaluate(()=>window.log.at(-1)),'cancel')
 await tap('#projectStop')
 assert(!await p.isVisible('#projection'))
},{init:()=>{
 window.log=[]
 Object.defineProperty(window,'speechSynthesis',{value:{
   getVoices:()=>[{name:'本机中文',voiceURI:'test:zh',lang:'zh-CN',localService:true}],addEventListener(){},
   speak(u){window.log.push(u.text);this.speaking=true;window.spoken=u},
   cancel(){window.log.push('cancel');this.speaking=false}
 }})
 window.SpeechSynthesisUtterance=class{constructor(s){this.text=s}}
}})
