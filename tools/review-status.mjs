import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {reviewCatalog} from './review-catalog.mjs'

const hash=createHash('sha256')
for(const dir of ['src','data','examples/hand-tour']){
 for(const name of (await readdir(dir)).sort()){
   hash.update(dir+'/'+name+'\0').update(await readFile(dir+'/'+name))
 }
}
const digest=hash.digest('hex')
const record=JSON.parse(await readFile('docs/approvals.json','utf8'))
const report=reviewCatalog(record,digest)
const {approved,edges,missing,baseline,additional}=report
const template=await readFile(new URL('./review-page.html',import.meta.url),'utf8')
const payload=JSON.stringify(report).replaceAll('<','\\u003c')
await mkdir('.work',{recursive:true})
await writeFile('.work/review.json',JSON.stringify(report,null,2))
await writeFile('.work/review.html',template.replace('<!--REVIEW-->',()=>payload))
console.log('已通过图谱关系 '+approved+' / '+edges+'，待核对项目 '+missing.length+'（原有 '+baseline+'，补列 '+additional+'）。')
console.log('用浏览器打开 .work/review.html 可筛选、追溯引用与导出 CSV。完整明细见 .work/review.json。')
if(missing.length&&process.argv.includes('--public'))throw Error('正式包未生成。审核尚未完成。')
