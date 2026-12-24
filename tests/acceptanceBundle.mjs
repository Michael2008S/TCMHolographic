import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFile,mkdtemp,readdir,rm} from 'node:fs/promises'
import {join,resolve,basename,relative,sep,posix} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {preview} from './preview.mjs'
import {cases} from '../tools/functional-cases.mjs'
import {candidates} from '../tools/field-candidates.mjs'
import {archive} from '../tools/acceptance-bundle.mjs'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
// Use the actual extracted sample. Test each page of the mixed selection,
// including transitions from a model to a text page and the quiz.
async function checkSample(p,scope,shot){
 const keys=['mesh/wrist.54/R','mesh/cardiac.4','mesh/pulmonary.25','symbol/qi','motion/qi-compare','observation/noon','check/noon']
 assert.deepEqual(scope.keys,keys)
 for(const width of [320,1280]){
   await p.setViewportSize({width,height:width===320?568:840})
   await p.reload()
   assert.equal(await p.getAttribute('body','data-edition'),scope.edition)
   assert(await p.isDisabled('#back'))
   for(const [i,key] of keys.entries()){
     if(i)await p.click('#next')
     const article=p.locator('article:visible')
     assert.equal(await article.count(),1)
     assert((await article.locator('small').innerText()).endsWith(key))
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     if(key.startsWith('mesh/')){
       await article.locator('canvas').waitFor()
       await article.locator('[data-action=right]').click()
       await article.locator('[data-action=reset]').click()
     }else assert.equal(await p.locator('canvas').count(),0)
     if(key==='check/noon'){
       await article.locator('button[data-result=yes]').click()
       assert(await article.locator('p[data-result=yes]').isVisible())
     }
     if(i===0||i===4){
       await p.evaluate(()=>scrollTo(0,0))
       await shot('acceptance-reader-'+width+'-'+i)
     }
     const [file]=await Promise.all([p.waitForEvent('download'),p.click('#savePage')])
     assert.equal(file.suggestedFilename(),'观络-专题-'+scope.edition.slice(0,12)+'-'+(i+1)+'.txt')
     const lines=(await readFile(await file.path(),'utf8')).split('\n')
     assert.equal(lines[0],'观络 · 待审样稿 · 不得分发')
     assert.equal(lines[1],'观络 '+scope.version+' · '+scope.edition)
     assert.deepEqual(lines.filter(line=>keys.includes(line)),[key])
     assert.equal(lines[5],await article.locator('h1').textContent())
     assert.equal(lines.some(line=>line.startsWith('参考答案 · ')),key==='check/noon')
     const sources=await article.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))
     assert(sources.length>0)
     assert.deepEqual(lines.filter(line=>line.startsWith('https://')),sources)
   }
   assert(await p.isDisabled('#next'))
   assert.equal(await p.evaluate(()=>localStorage.length),0)
   console.log('验收样稿断网逐页导出和来源一致',width,keys.length)
 }
}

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
 // 49 payload files and the checksum manifest itself.
 assert.equal(files.size,52)
 assert.equal(await readFile(join(tmp,'acceptance/culture-436.md'),'utf8'),await readFile('docs/culture-436.md','utf8'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-434.md'),'utf8'),await readFile('docs/culture-434.md','utf8'))
 assert(files.has('acceptance/culture-432.md'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-432.md'),'utf8'),await readFile('docs/culture-432.md','utf8'))
 assert(files.has('acceptance/culture-430.md'))
 assert(files.has('acceptance/culture-426.md'))
 assert(files.has('acceptance/culture-428.md'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-424.md'),'utf8'),await readFile('docs/culture-424.md','utf8'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-426.md'),'utf8'),await readFile('docs/culture-426.md','utf8'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-428.md'),'utf8'),await readFile('docs/culture-428.md','utf8'))
 assert(files.has('acceptance/culture-422.md'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-422.md'),'utf8'),await readFile('docs/culture-422.md','utf8'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-420.md'),'utf8'),await readFile('docs/culture-420.md','utf8'))
 assert(files.has('acceptance/culture-418.md'))
 assert.equal(await readFile(join(tmp,'acceptance/culture-418.md'),'utf8'),await readFile('docs/culture-418.md','utf8'))
 for(const key of ['first','read','save','next','week']){
   const html=await readFile(join(tmp,'acceptance/trial/'+key+'.html'),'utf8')
   assert(html.includes(expected.id)&&html.includes(expected.version))
   assert.doesNotMatch(html,/<script|https?:|金色|拇指|青色|<a /)
 }
 for(const name of files){
   if(!name.endsWith('.md'))continue
   const md=await readFile(join(tmp,name),'utf8')
   if(name==='acceptance/review.md'){
     for(const page of ['lobe-fit','surface'])assert(md.includes('](../review/'+page+'.html)'))
   }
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
     ['acceptance/wrist-reader.html','article',6],['acceptance/mitral-reader.html','article',2],
     ['acceptance/cage-reader.html','article',2],['acceptance/pulmonary-reader.html','article',2],
     ['acceptance/functional.html','article',cases.length],['acceptance/index.html','fieldset',7],
     ['review/contribution.html','#results li',13],['review/space.html','select#where',1],['review/groups.html','#list button',13],['review/surface.html','#task',1],['review/lobe-fit.html','#fitCanvas',1],['review/edition/review.html','nav button',scope.keys.length],['review/first-pass.html','section',5],['acceptance/atlas.html','#startAsk',1]]){
     await p.locator('a[href="'+href+'"]').first().click()
     await p.waitForURL(new URL(href,url).href)
     await p.waitForSelector(selector)
     assert.equal(await p.locator(selector).count(),count)
     if(href.endsWith('-reader.html')){
       assert.equal(await p.locator('article:visible').count(),1)
       await p.locator('nav button').nth(2).click()
       assert.match(await p.innerText('output'),/^2 \//)
       assert.equal(await p.locator('img').count(),2)
     }
     if(href==='review/space.html'){
       // Closed native selects do not paint the individual options.
       const where=p.locator(selector)
       assert(await where.isEnabled())
       await p.waitForFunction(()=>document.querySelector('#where')?.options.length===39)
       assert.equal(await where.locator('option').count(),39)
       assert.equal(await where.inputValue(),'FJ2943')
       await where.selectOption('FJ2940')
       assert.match(await p.innerText('#reason'),/斜向投影/)
       await where.selectOption({index:38})
       assert.equal(await where.evaluate(el=>el.selectedIndex),38)
     }
     if(href==='acceptance/index.html'){
       const model=candidates.model.findIndex(c=>c.hash.endsWith('pulmonary/L/25/0'))+1
       assert(model>0)
       for(const i of [0,1])await p.locator('select[data-field=model]').nth(i).selectOption(String(model))
       const links=await p.locator('#priorities a').evaluateAll(list=>list.map(a=>a.getAttribute('href')))
       const key='parts/study-pulmonary',ref='../review/review.html#'+key
       assert(links.includes(ref)&&links.includes('../review/lobe-fit.html'))
       assert(links.includes('atlas.html#scene/1/study/pulmonary/L/25/1'))
       assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
       await p.goto(new URL(ref,p.url()).href)
       assert((await p.innerText('#view code')).startsWith(key))
     }
     if(href==='review/edition/review.html')await checkSample(p,scope,shot)
     await p.goto(url)
   }
   assert.deepEqual(requests,[])
 },{url,offline:true,phone:false,viewport:{width:320,height:568},
   setup:p=>p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})})
}finally{await rm(tmp,{recursive:true,force:true})}
