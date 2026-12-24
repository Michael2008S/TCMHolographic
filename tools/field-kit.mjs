import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {selections} from './field-candidates.mjs'
import pkg from '../package.json' with {type:'json'}
import {readingCards,readingCard} from './reading-trial.mjs'
import {buildInfo} from './build-info.mjs'

const html=await readFile('dist/index.html','utf8')
const {version,id}=buildInfo(html,pkg.version)
const staticCatalogue={name:'field-targets',setup(builder){
 builder.onLoad({filter:/field-candidates\.mjs$/},()=>({contents:'export const selections='+JSON.stringify(selections),loader:'js'}))
}}
const script=(await build({entryPoints:['tools/field-form.mjs'],plugins:[staticCatalogue],bundle:true,format:'iife',write:false,target:'es2020'})).outputFiles[0].text
const checklist=(await build({entryPoints:['tools/functional-ui.mjs'],bundle:true,format:'iife',write:false,target:'es2020'})).outputFiles[0].text
const functional=await readFile('tools/functional-page.html','utf8')
const sheet=await readFile('tools/field-sheet.html','utf8')
const folder='release/acceptance/'
await mkdir(folder+'trial',{recursive:true})
for(const card of readingCards)await writeFile(folder+'trial/'+card[0]+'.html',readingCard(card,version,id))
const cards=readingCards.map(([key,label])=>'<a href="trial/'+key+'.html" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join('　')
await copyFile('docs/acceptance.md',folder+'acceptance.md')
await copyFile('docs/culture-424.md',folder+'culture-424.md')
await copyFile('docs/culture-426.md',folder+'culture-426.md')
await copyFile('docs/culture-436.md',folder+'culture-436.md')
await copyFile('docs/culture-434.md',folder+'culture-434.md')
await copyFile('docs/culture-432.md',folder+'culture-432.md')
await copyFile('docs/culture-430.md',folder+'culture-430.md')
await copyFile('docs/culture-428.md',folder+'culture-428.md')
await copyFile('docs/culture-422.md',folder+'culture-422.md')
await copyFile('docs/culture-420.md',folder+'culture-420.md')
await copyFile('docs/culture-418.md',folder+'culture-418.md')
// The standalone field worksheet does not contain the review site or
// developer guides. Retain the labels and the filenames of the full kit.
const guide=(await readFile('docs/review.md','utf8'))
 .replace(/\[([^\]]+)\]\((?:supplementary-models|review-center)\.md\)/g,'$1')
await writeFile(folder+'review.md',guide)
await writeFile(folder+'atlas.html',html)
await writeFile(folder+'functional.html',functional.replace('@VERSION@',version).replace('@ID@',id).replace('@SCRIPT@',()=>checklist))
await writeFile(folder+'index.html',sheet.replace('@CARDS@',cards).replace('@VERSION@',version).replace('@ID@',id).replace('@SCRIPT@',()=>script))
console.log('匿名试用与真机验收 ·',version,id,folder+'index.html')
