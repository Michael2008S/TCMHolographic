import {stat,readFile,writeFile,mkdir} from 'node:fs/promises'
import {budgetPlan,reportBytes} from './web-budget.mjs'

const result={}
for(const [dir,html] of [['release/pwa','index.html'],['release/site','atlas.html']]){
 const page=await readFile(dir+'/'+html)
 const plan=budgetPlan(html,page,await readFile(dir+'/sw.js','utf8'))
 const sizes=new Map(await Promise.all(plan.names.map(async name=>[name,(await stat(dir+'/'+name)).size])))
 const r=result[dir]=reportBytes(html,plan,sizes)
 console.log(dir+'/'+html+'　页面 '+r.page+' 字节　首屏 '+r.first+' 字节　完整离线 '+r.offline+' 字节')
 console.log('距 5 MB '+r.remainingMB+' 字节　距 5 MiB 上限 '+r.remainingMiB+' 字节')
}
await mkdir('.work/next',{recursive:true})
await writeFile('.work/next/web-budget.json',JSON.stringify(result,null,2)+'\n')
if(Object.values(result).some(r=>r.remainingMiB<=0))throw Error('图谱首屏必须小于 5 MiB，详见 docs/preview-validation.md')
