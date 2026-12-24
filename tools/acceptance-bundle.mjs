// Build from the exact local previews created by the three kit commands.
// Only these generated files are eligible. Exclude downloaded observations,
// .work profiles, logs, credentials, extra notes and local approval records.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFile,mkdir,mkdtemp,writeFile,rename,rm,cp} from 'node:fs/promises'
import {join,dirname} from 'node:path'
import pkg from '../package.json' with {type:'json'}
import {readingCards,readingCard} from './reading-trial.mjs'
import {contributionPage,sampleContribution} from './contribution-page.mjs'
import {spacePage} from './space-audit.mjs'
import {groupPage} from './group-page.mjs'
import {groupJSON} from './review-groups.mjs'
import {buildInfo} from './build-info.mjs'
import {reviewSnapshot} from './review-snapshot.mjs'
import {prepareEdition,candidateFiles} from './edition-release.mjs'
import qrcode from 'qrcode-generator'
import {cultureBook} from '../src/cultureBook.js'
import {wristHash} from '../src/wristLink.js'
import {stopCode} from '../src/courseStop.js'
import {cases} from './functional-cases.mjs'
import {selections as candidates} from './field-candidates.mjs'

const files=[
 ...readingCards.map(([name])=>'acceptance/trial/'+name+'.html'),
 'acceptance/index.html','acceptance/functional.html','acceptance/acceptance.md','acceptance/culture-418.md','acceptance/culture-420.md','acceptance/culture-422.md','acceptance/culture-424.md','acceptance/culture-426.md','acceptance/culture-430.md','acceptance/culture-432.md','acceptance/culture-434.md','acceptance/culture-436.md','acceptance/culture-428.md',
 'acceptance/review.md','acceptance/atlas.html',
 ...['groups.html','groups.json','contribution.html','contribution.json','space.html','surface.html','lobe-fit.html','first-pass.html','review.html','wrist.html','review.json','wrist.json','atlas.html',
    'adapter.md','speech.md','LICENSE','NOTICE','THIRD_PARTY_NOTICES.md','supplementary-models.md',
    '课堂讲稿复核清单.md','病机与图谱复核清单.md','data/teaching-graph.json'].map(name=>'review/'+name)
]
const python=process.platform==='win32'?'python':'python3'
const sha=data=>createHash('sha256').update(data).digest('hex')
const contents=new Map()
for(const file of files)contents.set(file,await readFile('release/'+file))
const text=file=>contents.get(file).toString('utf8')
const atlas=text('acceptance/atlas.html'),{version,id}=buildInfo(atlas,pkg.version)
for(const card of readingCards){
 const path='acceptance/trial/'+card[0]+'.html'
 check(text(path)===readingCard(card,version,id),path)
}
const current=await reviewSnapshot()
const {digest}=current
const report=JSON.parse(text('review/review.json')),wrist=JSON.parse(text('review/wrist.json'))
function check(condition,file){
 if(!condition)throw Error('验收材料不匹配 '+file+'，请运行 npm run acceptance:bundle 重新生成。')
}
check(atlas===(await readFile('dist/index.html','utf8'))&&atlas.includes(digest),'atlas')
check(JSON.stringify(report)===JSON.stringify(current)&&wrist.build===id&&wrist.digest===digest,'review')
check(text('review/contribution.json')===sampleContribution(current,id),'review/contribution.json')
check(text('review/contribution.html')===await contributionPage(current,id),'review/contribution.html')
check(text('review/space.html')===await spacePage(id,digest),'review/space.html')
check(text('review/groups.json')===groupJSON(current,id),'review/groups.json')
check(text('review/groups.html')===await groupPage(current,id),'review/groups.html')
check(atlas.includes('<body>')&&text('review/atlas.html')===atlas.replace('<body>','<body data-review-kit="'+digest+'">'),'review/atlas')
for(const file of ['acceptance/index.html','acceptance/functional.html']){
  check(text(file).includes('id="build">'+id+'</span>')&&text(file).includes('id="version">'+version+'</span>'),file)
}
for(const file of ['review/lobe-fit.html','review/first-pass.html','review/review.html','review/wrist.html'])check(text(file).includes(id),file)
for(const file of ['review/speech.md','review/adapter.md'])check(text(file).startsWith('# 观络 '+version+' · '),file)

// Rebuild the marked review example from this exact snapshot. Do not copy
// anything from the operator's private edition workspace or release folder.
const {surfacePage}=await import('./surface-audit.mjs')
check(text('review/surface.html')===await surfacePage(id,digest),'review/surface')
const {lobePage}=await import('./lobe-kit.mjs')
check(text('review/lobe-fit.html')===await lobePage(id,digest),'review/lobe-fit')
const sample=await prepareEdition(current,['mesh/wrist.54/R','mesh/cardiac.4','mesh/pulmonary.25','qi','noon'],version)
for(const [name,value] of candidateFiles(sample))contents.set('review/edition/'+name,Buffer.from(value))
// In the complete ZIP these offline pages live beside the field worksheet.
const keys=new Set(report.rows.map(r=>r.key))
for(const list of Object.values(candidates))for(const item of list)for(const [,key] of item.reviews)check(keys.has(key),key)
const form=text('acceptance/index.html')
check(form.includes('<body>'),'acceptance/index.html')
contents.set('acceptance/index.html',Buffer.from(form.replace('<body>','<body data-review-kit>')))
const guide=text('acceptance/review.md').replace(/`review\/(lobe-fit|surface)\.html`/g,'[review/$1.html](../review/$1.html)')
contents.set('acceptance/review.md',Buffer.from(guide))
const editionDoc=await readFile('docs/edition.md','utf8')
contents.set('review/edition.md',Buffer.from(editionDoc.replace(/\[([^\]]+)\]\(edition-approvals\.json\)/g,'$1（源码 docs/edition-approvals.json）')))
for(const [name,code] of [['wrist',wristHash({side:'R',reverse:true,step:2})],['mitral',stopCode('cardiac',3,2)],['cage',stopCode('cage',0,1)],['pulmonary',stopCode('pulmonary',2,1)]]){
 const sample=cultureBook(code,'zh-CN',url=>{
   const qr=qrcode(0,'M')
   qr.addData(url,'Byte');qr.make()
   return qr.createDataURL(6)
 })
 contents.set('acceptance/'+name+'-reader.html',Buffer.from(sample))
}
const template=await readFile('tools/acceptance-home.html','utf8')
const home=template.replace('@ID@',id).replace('@VERSION@',version).replace('@CASES@',cases.length)
  .replace('@APPROVED@',report.approved).replace('@EDGES@',report.edges)
contents.set('index.html',Buffer.from(home))
const sums=[...contents].map(([file,bytes])=>sha(bytes)+'  '+file+'\n').join('')
contents.set('SHA256SUMS.txt',Buffer.from(sums))
const name='GuanLuo-'+version+'-'+id+'-acceptance'
export const directory='release/'+name
export const archive=directory+'.zip'
await mkdir('.work',{recursive:true})
const tmp=await mkdtemp('.work/acceptance-')
try{
 for(const [file,data] of contents){
   const path=join(tmp,file)
   await mkdir(dirname(path),{recursive:true})
   await writeFile(path,data)
 }
 execFileSync(python,['-m','zipfile','-c','kit.zip','index.html','SHA256SUMS.txt','acceptance','review'],{cwd:tmp})
 execFileSync(python,['-m','zipfile','-t','kit.zip'],{cwd:tmp})
 await rename(join(tmp,'kit.zip'),archive)
 await cp(tmp,directory,{recursive:true})
 const hash=sha(await readFile(archive))
 await writeFile(archive+'.sha256',hash+'  '+name+'.zip\n')
 console.log('离线验收入口',directory+'/index.html')
 console.log('验收压缩包',archive,hash)
}finally{
 await rm(tmp,{recursive:true,force:true})
}
