import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {reviewCatalog} from './review-catalog.mjs'

export async function contentDigest(){
  const hash=createHash('sha256')
  for(const dir of ['src','data','examples/hand-tour']){
   for(const name of (await readdir(dir)).sort()){
     hash.update(dir+'/'+name+'\0').update(await readFile(dir+'/'+name))
   }
  }
  return hash.digest('hex')
}
const digest=await contentDigest()
const record=JSON.parse(await readFile('docs/approvals.json','utf8'))
export const report=reviewCatalog(record,digest)
const {approved,edges,missing,baseline,additional}=report
const template=await readFile(new URL('./review-page.html',import.meta.url),'utf8')
const script=(await build({entryPoints:['tools/review-client.mjs'],bundle:true,write:false,format:'iife',target:'es2021'})).outputFiles[0].text
export function reviewHtml(source){
 const payload=JSON.stringify(source).replaceAll('<','\\u003c')
 return template.replace('/*CLIENT*/',()=>script.replace(/<\/script/gi,'<\\/script')).replace('<!--REVIEW-->',()=>payload)
}
await mkdir('.work',{recursive:true})
await writeFile('.work/review.json',JSON.stringify(report,null,2))
await writeFile('.work/review.html',reviewHtml(report))
console.log('已通过图谱关系 '+approved+' / '+edges+'，待核对项目 '+missing.length+'（原有 '+baseline+'，补列 '+additional+'）。')
console.log('用浏览器打开 .work/review.html 可筛选、追溯引用、记录本机意见并导出。完整明细见 .work/review.json。')
if(missing.length&&process.argv.includes('--public'))throw Error('正式包未生成。审核尚未完成。')
