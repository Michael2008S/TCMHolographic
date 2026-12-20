import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFile,mkdtemp,readdir,rm} from 'node:fs/promises'
import {join,resolve,basename,relative,sep,posix} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {preview} from './preview.mjs'
import {cases} from '../tools/functional-cases.mjs'
import {archive} from '../tools/acceptance-bundle.mjs'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const expected=buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
const tmp=await mkdtemp(resolve('.work','acceptance-extract-'))
const packet=await readFile(archive)
const python=process.platform==='win32'?'python':'python3'
try{
 assert.equal(await readFile(archive+'.sha256','utf8'),hash(packet)+'  '+basename(archive)+'\n')
 execFileSync(python,['-m','zipfile','-e',archive,tmp])
 const files=new Set(['SHA256SUMS.txt'])
 for(const row of (await readFile(join(tmp,'SHA256SUMS.txt'),'utf8')).trim().split('\n')){
   const [digest,name]=row.split('  ')
   assert(!files.has(name))
   assert.equal(hash(await readFile(join(tmp,name))),digest,name)
   files.add(name)
 }
 const unpacked=await readdir(tmp,{recursive:true,withFileTypes:true})
 const paths=unpacked.filter(d=>d.isFile()).map(d=>relative(tmp,join(d.parentPath,d.name)).split(sep).join('/'))
 assert.equal(files.size,26)
 for(const name of files){
   if(!name.endsWith('.md'))continue
   const md=await readFile(join(tmp,name),'utf8')
   if(name==='review/THIRD_PARTY_NOTICES.md')assert.match(md,/\]\(\.\/supplementary-models\.md\)/)
   for(const [,href] of md.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)){
     if(/^https?:\/\//.test(href))continue
     assert(files.has(posix.join(posix.dirname(name),href)),name+' → '+href)
   }
 }
 const scope=JSON.parse(await readFile(join(tmp,'review/edition/scope.json'),'utf8'))
 const blank=JSON.parse(await readFile(join(tmp,'review/edition/blank.json'),'utf8'))
 const sample=await readFile(join(tmp,'review/edition/review.html'),'utf8')
 assert.equal(scope.keys.length,7)
 assert.equal(scope.edition,blank.edition)
 assert.equal(scope.digest,JSON.parse(await readFile(join(tmp,'review/review.json'),'utf8')).digest)
 assert(sample.includes(scope.edition)&&sample.includes('待审样稿')&&!sample.includes('decisions.json'))
 assert(blank.subjects.every(s=>Object.values(s.decisions).every(v=>v.decision==='pending'&&!v.reviewer&&!v.reference)))
 assert(!paths.some(name=>name.endsWith('decisions.json')))
 assert.deepEqual(new Set(paths),files)
 for(const folder of ['acceptance','review']){
   const html=await readFile(join(tmp,folder,'atlas.html'),'utf8')
   assert.deepEqual(buildInfo(html,pkg.version),expected)
 }
 const url=pathToFileURL(join(tmp,'index.html')).href
 const requests=[]
 await preview(async({p,shot})=>{
   assert.match(await p.innerText('header'),new RegExp(expected.id))
   assert.equal(await p.locator('article').count(),3)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   const links=await p.locator('a').evaluateAll(elements=>elements.map(e=>e.href))
   for(const href of links){
     assert.equal(new URL(href).protocol,'file:')
     assert(files.has(relative(tmp,fileURLToPath(href)).split(sep).join('/')),href)
   }
   await shot('acceptance-320')
   await p.setViewportSize({width:1280,height:840})
   await p.reload()
   await p.evaluate(()=>document.fonts.ready.then(()=>true))
   assert.equal(await p.locator('header').count(),1)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('footer').getBoundingClientRect().bottom<=innerHeight))
   await shot('acceptance-1280')
   for(const [href,selector,count] of [
     ['acceptance/functional.html','article',cases.length],['acceptance/index.html','fieldset',7],
     ['review/edition/review.html','nav button',scope.keys.length],['review/first-pass.html','section',5],['acceptance/atlas.html','#startAsk',1]]){
     await p.locator('a[href="'+href+'"]').first().click()
     await p.waitForURL(new URL(href,url).href)
     await p.waitForSelector(selector)
     assert.equal(await p.locator(selector).count(),count)
     await p.goto(url)
   }
   assert.deepEqual(requests,[])
 },{url,offline:true,phone:false,viewport:{width:320,height:568},
   setup:p=>p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})})
}finally{await rm(tmp,{recursive:true,force:true})}
