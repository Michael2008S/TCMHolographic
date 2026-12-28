// After npm run build -- --web. Only publish the standalone HTML alongside
// the existing hash-addressed Pages meshes. No install worker or analytics.
import {readFile,readdir,mkdir,writeFile,copyFile} from 'node:fs/promises'
import {constants as fileFlags} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {buildInfo} from './build-info.mjs'
import {verifyGuideRelease} from './guide-release-check.mjs'
import {copySeminars} from './web-seminars.mjs'
import {gzipAsset} from './web-compression.mjs'
import {legacyGuide} from '../src/guideDelivery.js'
import pkg from '../package.json' with {type:'json'}

export async function buildGuidePage(){
 const source=await readFile('.work/web/index.html','utf8')
 const file=new URL(legacyGuide).pathname.split('/').pop()
 const {id:build}=buildInfo(source,pkg.version)
 const meshes=[...new Set(source.match(/mesh-[a-z]+-[0-9a-f]{16}\.bin/g))]
 if(!meshes.length||!source.includes(file)||source.includes('data-models=')||source.includes('api.deepseek.com')||source.includes('data-agent-bridge=')||source.includes('/agent-bridge'))throw Error('请检查公开构建')
 const html=source.replace('<head>','<head><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">')
 await mkdir('release/guide/local',{recursive:true})
 await writeFile('release/guide/'+file,html)
 await writeFile('release/guide/receipt.json',JSON.stringify({build,url:legacyGuide,meshes},null,2)+'\n')
 // A local mirror for the same fresh-profile phone test before publication.
 await copySeminars(html,'release/guide/local')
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
 if(process.argv.includes("--mobile"))await buildMobileReceiver()
 if(process.argv.includes('--v2-plus'))await buildPopupGuide()
}

// Local, independent distribution. Never replace the existing public receiver.
export async function buildMobileReceiver(){
 const {createHash}=await import('node:crypto')
 const {build}=await import('esbuild')
 const out='release/guide-v3/'
 await mkdir(out,{recursive:true})
 const {splitGeometry}=await import('./mesh-chunks.mjs')
 const {manifest:geometry}=await splitGeometry()
 const region=key=>geometry.regions.find(g=>g.records.some(([id])=>id===key))
 const groups={body:geometry.model,hand:region('hands'),chest:region('diaphragm'),cage:region('ribs'),reference:region('spine')}
 const player=await build({entryPoints:['src/mobileGuide.js'],bundle:true,write:false,minify:true,
   charset:'utf8',target:'es2021',define:{__MOBILE_MESH__:JSON.stringify(groups)}})
 const templatePlayer=await readFile('src/mobileGuide.html','utf8')
 const source=templatePlayer.replace('/*PLAYER*/',()=>player.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 if(source.includes('api.deepseek.com')||source.includes('/agent-bridge'))throw Error('非公开接收端')
 // Extended guides fall back to this directory's full atlas. Its relative
 // import must resolve even when the V3 directory is deployed on its own.
 await copySeminars(await readFile('release/guide/local/index.html','utf8'),out)
 await copyFile('release/guide/local/index.html',out+'atlas.html')
 const data=gzipAsset(source)
 if(data.length>600*1024)throw Error('移动播放器超过 600 KiB')
 const sha=createHash('sha256').update(data).digest('hex')
 const file='player-'+sha.slice(0,16)+'.bin'
 await writeFile(out+file,data)
 const boot=await build({entryPoints:['src/receiverBoot.js'],bundle:true,write:false,minify:true,
   charset:'utf8',define:{__RECEIVER__:JSON.stringify({file,bytes:data.length,sha})}})
 const template=await readFile('src/receiverBoot.html','utf8')
 const html=template.replace('/*BOOT*/',()=>boot.outputFiles[0].text)
 if(Buffer.byteLength(html)>20480)throw Error('启动页超过 20 KiB')
 const {meshes}=JSON.parse(await readFile('release/guide/receipt.json'))
 const manifest=JSON.parse(await readFile('src/staticAudioManifest.json'))
 for(const name of [...meshes,...new Set(Object.values(manifest).map(hash=>'tts-'+hash+'.mp3'))]){
   await copyFile('release/guide/local/'+name,out+name)
 }
 await writeFile(out+'index.html',html)
 console.log('独立接收端',out,Buffer.byteLength(html),data.length)
}

export async function buildPopupGuide(out='release/guide-v2-plus/'){
 const {build}=await import('esbuild')
 const {createHash}=await import('node:crypto')
 const {execFileSync}=await import('node:child_process')
 const {sourceEdition}=await import('../src/readingEdition.js')
 await mkdir(out,{recursive:true})
 const source=await readFile('.work/web/popup.html','utf8')
 const info=buildInfo(source,pkg.version)
 if(info.id!==JSON.parse(await readFile('release/guide/receipt.json')).build||
    !source.includes('guide-v2-plus/')||!source.includes('guide-v3/')||
    /data-models=|data-agent-bridge=|api\.deepseek\.com|\/agent-bridge/.test(source))throw Error('请核对 V2 Plus 公开构建及版本')
 const html=source.replace('<head>','<head><meta name="referrer" content="no-referrer"><meta name="robots" content="noindex">')
 const data=gzipAsset(html)
 const sha=createHash('sha256').update(data).digest('hex')
 const file='atlas-'+sha.slice(0,16)+'.bin'
 const excerpts=Object.fromEntries(sourceEdition('zh-CN').filter(x=>['w0','w1','t1d0','t1d2'].includes(x.id)).map(x=>[x.id,[x.quote,x.ref]]))
 const boot=await build({entryPoints:['src/guidePopup.js'],bundle:true,minify:true,write:false,charset:'utf8',
   define:{__ATLAS__:JSON.stringify({file,sha,bytes:data.length}),__EXCERPTS__:JSON.stringify(excerpts)}})
 // A small poster from the repository's atlas preview, only until WebGL renders.
 const poster=execFileSync('ffmpeg',['-v','error','-i','dist/预览.png','-vf','crop=iw*0.56:ih*0.9:iw*0.08:ih*0.1,scale=280:-2','-frames:v','1','-f','mjpeg','pipe:1'])
 const css=await readFile('src/guideUI.css','utf8')
 const page=(await readFile('src/guidePopup.html','utf8')).replace('/*DIALOG*/',()=>css)
   .replace('data-guide-popup>',()=>`data-guide-popup style="--preview:url(data:image/jpeg;base64,${poster.toString('base64')})">`)
   .replace('/*BOOT*/',()=>boot.outputFiles[0].text)
 const {meshes}=JSON.parse(await readFile('release/guide/receipt.json'))
 const manifest=JSON.parse(await readFile('src/staticAudioManifest.json'))
 for(const name of [...meshes,...new Set(Object.values(manifest).map(hash=>'tts-'+hash+'.mp3'))]){
   await copyFile('release/guide/local/'+name,out+name)
 }
 await writeFile(out+file,data)
 await writeFile(out+'index.html',page)
 console.log('V2 Plus 弹窗接收页',out,Buffer.byteLength(page),data.length)
}
