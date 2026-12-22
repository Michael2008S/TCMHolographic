import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {groupManifest} from './review-groups.mjs'
import {contribution} from './contribution.mjs'
export const sampleContribution=(report,id)=>JSON.stringify(contribution(groupManifest(report,id)),null,2)+'\n'
export async function contributionPage(report,id){
 const catalog=groupManifest(report,id)
 const template=await readFile(new URL('contribution.html',import.meta.url),'utf8')
 const script=await build({entryPoints:['tools/contribution-ui.mjs'],bundle:true,write:false,minify:true,target:'es2021',legalComments:'none'})
 return template.replace('@CATALOG@',()=>JSON.stringify(catalog).replaceAll('<','\\u003c'))
   .replace('@JS@',()=>script.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
}
