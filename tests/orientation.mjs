import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,wait,shot})=>{
 const portrait={width:390,height:844},landscape={width:844,height:390}
 const camera=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.library.v1.visits')).saved[0].scene.camera)
 const rotate=async(size,name)=>{
   await p.setViewportSize(size);await wait(880);await shot(name)
 }
 await tap('#beginWalk')
 await tap('#walkAdvance')
 await rotate(landscape,'rotate-wrist')
 await tap('#walkFree')
 await tap('#saveScene')
 assert((await camera()).target[0]>.34,'从胸前进入腕部的引导失去焦点')
 await tap('#projectStop');await tap('#home')
 await tap('#beginWalk')
 await tap('#walkAdvance');await tap('#walkAdvance');await tap('#walkAdvance')
 await rotate(portrait,'rotate-hand')
 await tap('#walkAdvance')
 const {target,zoom}=await camera()
 assert(target[0]>.47&&zoom>2,'横屏切回竖屏应保留手部特写')
 await tap('#walkAdvance')
 await tap('#resumeVisit')
 await rotate(landscape,'rotate-replay')
 await tap('#saveScene')
 assert((await camera()).target[0]>.47,'保存恢复后旋转也应保留手部特写')
 assert.equal(await p.inputValue('#projectSeek'),'840')
},{phone:true,viewport:{width:390,height:844}})
