import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {compileThemes} from '../src/themes.js'
import {edges,nodes} from '../src/graph.js'
import {title} from '../src/storyboard.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const catalog=join(root,'data/themes.json'),folder=join(root,'.work/themes')
export function draft(point,id){
 const edge=edges.find(e=>e.relation==='归属'&&e.from===point)
 if(!edge)throw Error('请使用已有的经穴编号，如 ST36')
 const name=nodes.get(point).name,channel=nodes.get(edge.to).name
 const item={
   id,title:name+'和'+channel,intro:'沿'+channel+'图示看循行顺序，再单独观察'+name+'的标记。位置仅为图解示意。',
   credit:'观络项目 · 用既有图谱关系编排的示例',license:'Apache-2.0',review:'pending',
   scenes:[{key:'route:'+edge.to,seconds:14,refs:[edge.id]},{key:'point:'+point,seconds:6,refs:[edge.id]}]
 }
 compileThemes([item])
 return item
}
export async function checkedCatalog(file,registry=catalog){
 const current=JSON.parse(await readFile(registry,'utf8'))
 const existing=compileThemes(current)
 if(!file)return {items:current,compiled:existing}
 const data=await readFile(file)
 if(data.length>16384)throw Error('草稿应小于 16 KB')
 const item=JSON.parse(data.toString('utf8'))
 if(item.review!=='pending')throw Error('新专题必须保留 pending')
 const items=[...current,item],compiled=compileThemes(items)
 return {items,compiled,item}
}
export async function register(file,registry=catalog){
 const {items,item}=await checkedCatalog(file,registry)
 const temp=registry+'.'+process.pid+'.tmp'
 await writeFile(temp,JSON.stringify(items,null,2)+'\n',{flag:'wx'})
 await rename(temp,registry)
 return item.id
}
async function cli([op='check',value,id]){
 if(op==='new'){
   const item=draft(value,id)
   await mkdir(folder,{recursive:true})
   const file=join(folder,item.id+'.json')
   await writeFile(file,JSON.stringify(item,null,2)+'\n',{flag:'wx'})
   console.log('已创建草稿',file)
 }else if(op==='check'){
   const {compiled}=await checkedCatalog(value)
   for(const t of compiled){
     console.log(t.id,t.title,'·',t.review,'·',t.seconds+' 秒')
     t.steps.forEach((step,i)=>console.log('  ',title(step),'·',t.scenes[i].refs.join(' ')))
   }
 }else if(op==='pack'&&value){
   const result=spawnSync(process.execPath,['tools/build.mjs','--draft',value],{cwd:root,stdio:'inherit'})
   if(result.status!==0)process.exitCode=result.status||1
 }else if(op==='add'&&value){
   const added=await register(value)
   console.log('已登记待审专题',added,'· 运行 npm test 和 npm run build 复核')
 }else throw Error('用法见 docs/contribute-theme.md')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 cli(process.argv.slice(2)).catch(err=>{console.error('主题操作失败 · '+err.message);process.exitCode=1})
}
