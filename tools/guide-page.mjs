// After npm run build -- --web. Only publish the standalone HTML alongside
// the existing hash-addressed Pages meshes. No install worker or analytics.
import {readFile,readdir,mkdir,writeFile,copyFile} from 'node:fs/promises'
import {constants as fileFlags} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildInfo} from './build-info.mjs'
import {verifyGuideRelease} from './guide-release-check.mjs'
import {publicGuide} from '../src/guideDelivery.js'
import pkg from '../package.json' with {type:'json'}

export async function buildGuidePage(){
 const source=await readFile('.work/web/index.html','utf8')
 const file=new URL(publicGuide).pathname.split('/').pop()
 const {id:build}=buildInfo(source,pkg.version)
 const meshes=[...new Set(source.match(/mesh-[a-z]+-[0-9a-f]{16}\.bin/g))]
 if(!meshes.length||!source.includes(file)||source.includes('data-models=')||source.includes('api.deepseek.com')||source.includes('data-agent-bridge=')||source.includes('/agent-bridge'))throw Error('请检查公开构建')
 const html=source.replace('<head>','<head><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">')
 await mkdir('release/guide/local',{recursive:true})
 await writeFile('release/guide/'+file,html)
 await writeFile('release/guide/receipt.json',JSON.stringify({build,url:publicGuide,meshes},null,2)+'\n')
 // A local mirror for the same fresh-profile phone test before publication.
 await copyFile('release/guide/'+file,'release/guide/local/index.html')
 for(const mesh of meshes)await copyFile('release/pwa/'+mesh,'release/guide/local/'+mesh)
 const audioFiles=(await readdir('speech/static-audio').catch(()=>[])).filter(f=>/^tts-[0-9a-f]{16}\.mp3$/.test(f))
 for(const f of audioFiles)await copyFile('speech/static-audio/'+f,'release/guide/local/'+f,fileFlags.COPYFILE_FICLONE)
 await verifyGuideRelease('release/guide/local',{htmlFile:'index.html'})
 console.log('接收页',file,build,meshes.length,'个模型文件')
 return {file,build,meshes}
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 await buildGuidePage()
}
