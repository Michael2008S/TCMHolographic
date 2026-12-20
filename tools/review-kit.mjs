import {mkdir,writeFile,copyFile} from 'node:fs/promises'
import {contentDigest,report,reviewHtml} from './review-status.mjs'
import {inspectWrist,wristPage} from './wrist-inspection.mjs'
import {focusPage} from './review-focus.mjs'
import {sceneCatalog,sceneLinks} from '../src/inspection.js'

export async function writeReviewKit(html,id){
 if(await contentDigest()!==report.digest)throw Error('构建期间内容发生变化。请重新生成复核包。')
 const scenes=sceneCatalog()
 const {digest}=report
 const rows=report.rows.map(r=>({...r,targets:sceneLinks(r.key,scenes)}))
 const folder='release/review/'
 await mkdir(folder+'data',{recursive:true})
 // Use a closed list of files. Never copy local records or signing material.
 for(const name of ['LICENSE','NOTICE','THIRD_PARTY_NOTICES.md','课堂讲稿复核清单.md','病机与图谱复核清单.md','data/teaching-graph.json']){
   await copyFile(name,folder+name)
 }
 const app=html.replace('<body>','<body data-review-kit="'+digest+'">')
 if(app===html)throw Error('复核版入口缺失')
 await writeFile(folder+'atlas.html',app)
 await writeFile(folder+'review.html',reviewHtml({...report,rows,build:id}))
 const wrist=inspectWrist()
 await writeFile(folder+'wrist.json',JSON.stringify({build:id,digest,...wrist},null,2))
 await writeFile(folder+'wrist.html',wristPage(wrist,id))
 await writeFile(folder+'first-pass.html',focusPage(report,rows,id))
 await writeFile(folder+'review.json',JSON.stringify(report,null,2))
 console.log('离线复核包 · '+rows.filter(r=>r.targets.length).length+' 项可直接打开画面 · '+folder+'review.html')
}
