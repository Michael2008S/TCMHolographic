import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {lobeInputs} from './lobe-alignment.mjs'

export async function lobePage(id,digest){
 const data={build:id,digest,lobes:lobeInputs()}
 const code=await build({entryPoints:['src/lobeViewer.js'],write:false,bundle:true,format:'iife',target:'es2021',minify:true,legalComments:'none'})
 const html=await readFile('src/lobeViewer.html','utf8')
 return html.replace('@BUILD@',id)
   .replace('@DATA@',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
   .replace('@JS@',()=>code.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
}
