import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../../',import.meta.url)))
const {outputFiles}=await build({stdin:{contents:"import {mountTour} from './examples/hand-tour/tour.js';mountTour(document)",resolveDir:process.cwd()},format:'iife',bundle:true,minify:true,write:false,loader:{'.glb':'binary','.bin':'binary'},target:'es2021'})
const template=await readFile('examples/hand-tour/page.html','utf8')
await mkdir('dist',{recursive:true})
await writeFile('dist/hand-tour.html',template.replace('/*LICENSE*/',await readFile('node_modules/three/LICENSE','utf8')).replace('/*TOUR*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
