import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
await preview(async({p,tap,ask,shot})=>{
 await tap('#startAsk')
 const check=async (q,re)=>{
   await ask(q)
   assert.match(await p.innerText('#pocketAnswer'),re,q)
 }
 const start=async()=>{
   await tap('#pocketClear')
   await check('用25秒讲解右侧列缺和太渊的关系',/定位右侧列缺.*定位右侧太渊/)
 }
 await start()
 await check('换到左边',/定位左侧列缺.*定位左侧太渊.*25 秒/s)
 await check('用25秒讲解后者',/定位左侧太渊/)
 await shot('left-after-side')
 await start()
 await check('倒过来讲',/定位右侧太渊.*定位右侧列缺/)
 await check('用25秒讲解前者',/定位右侧太渊/)
 await start()
 await check('改成30秒',/约 30 秒/)
 await check('倒过来讲',/定位右侧太渊.*定位右侧列缺/)
 await check('换到左边',/定位左侧太渊.*定位左侧列缺.*30 秒/s)
 await check('倒过来讲，再换到右边，改成25秒',/定位右侧列缺.*定位右侧太渊.*25 秒/s)
 await check('用25秒讲解前者',/定位右侧列缺/)
 await tap('#pocketClear')
 await check('讲解右侧扶突和迎香的关系',/定位右侧扶突.*定位左侧迎香/)
 await check('反过来讲',/定位左侧迎香.*定位右侧扶突/)
 await check('用25秒讲解前者',/定位左侧迎香/)
})
