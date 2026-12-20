import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import pkg from '../package.json' with {type:'json'}
import {publicProgress} from '../src/reviewProgress.js'
import {buildInfo} from '../tools/build-info.mjs'
import {reviewSnapshot,publicIndex} from '../tools/review-snapshot.mjs'
import {preview} from './preview.mjs'

const {version}=pkg
const {id}=buildInfo(await readFile('dist/index.html','utf8'),version)
const expected=publicProgress(publicIndex(await reviewSnapshot()),version,id)
for(const dir of ['pwa','site']){
 assert.deepEqual(JSON.parse(await readFile('release/'+dir+'/review-progress.json','utf8')),expected)
}
assert.match(await readFile('release/site/index.html','utf8'),/href="\.\/progress\.html"/)
for(const phone of [false,true])await preview(async({p,tap,shot})=>{
 const check=async selector=>{
   assert.equal(await p.locator('.publicCounts tbody tr').count(),expected.groups.length)
   for(const {id,total,pending} of expected.groups){
     assert.deepEqual(await p.locator('[data-area="'+id+'"] td').allTextContents(),[total,total-pending,pending].map(String))
   }
   assert.equal(await p.innerText('.publicCounts code'),expected.digest)
   assert(await p.locator(selector).evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await tap('#help')
 await tap('#reviewProgress summary')
 await check('#manual')
 const pending=p.waitForEvent('download')
 await tap('#progressFile')
 const file=await pending
 assert.equal(file.suggestedFilename(),'guanluo-'+version+'-'+id+'-progress.json')
 assert.deepEqual(JSON.parse(await readFile(await file.path(),'utf8')),expected)
 assert(await p.isVisible('#reviewProgress[open]'))
 await p.locator('.publicCounts table').scrollIntoViewIfNeeded()
 await shot('progress-app-'+p.viewportSize().width)
 await p.goto(new URL('../release/site/progress.html',import.meta.url).href)
 await check('html')
 assert.equal(await p.locator('script,iframe,form,img').count(),0)
 assert.equal(await p.getAttribute('nav a[download]','href'),'./review-progress.json')
 await shot('progress-site-'+p.viewportSize().width)
},{phone,...phone?{viewport:{width:320,height:568}}:{}})
