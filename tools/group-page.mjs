import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {selections} from './field-candidates.mjs'
import {groupManifest} from './review-groups.mjs'

export async function groupPage(report,id){
 const info={catalog:groupManifest(report,id),reviewKeys:report.rows.map(r=>r.key)}
 const payload=JSON.stringify(info).replaceAll('<','\\u003c')
 const template=await readFile(new URL('./group-page.html',import.meta.url),'utf8')
 // Study validation needs the exact choice order, names and hash tie-breaker.
 // Do not duplicate the mesh references or the whole lesson catalogue.
 const choices=Object.fromEntries(Object.entries(selections).map(([kind,list])=>[kind,list.map(({name,hash})=>({name,hash}))]))
 const plugin={name:'check-targets',setup(builder){
   builder.onLoad({filter:/field-candidates\.mjs$/},()=>({contents:'export const selections='+JSON.stringify(choices),loader:'js'}))
 }}
 const script=(await build({entryPoints:['tools/group-ui.mjs'],plugins:[plugin],bundle:true,write:false,format:'iife',target:'es2021'})).outputFiles[0].text
 return template.replace('/*CLIENT*/',()=>script.replace(/<\/script/gi,'<\\/script')).replace('<!--GROUPS-->',()=>payload)
}
