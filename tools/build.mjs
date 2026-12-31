import {publicProgress} from '../src/reviewProgress.js'
import {adaptiveColors} from './ink-palette.mjs'
import {build,transform} from 'esbuild'
import {checkedCatalog} from './themes.mjs'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const formal=process.argv.includes('--public')
const index=process.argv.indexOf('--draft')
const kit=process.argv.includes('--review-kit')
if(kit&&(formal||index!==-1))throw Error('复核包与正式包、主题草稿需分别生成')
const review=kit?await import('./review-kit.mjs'):null
if(index!==-1&&(formal||!process.argv[index+1]))throw Error('草稿仅用于指定文件的独立预览')
const {items,item}=await checkedCatalog(index===-1?null:process.argv[index+1])
const plugins=item?[{name:'theme-draft',setup(plugin){
  plugin.onLoad({filter:/[\\/]data[\\/]themes\.json$/},()=>({contents:JSON.stringify(items),loader:'json'}))
}}]:[]
const {reviewSnapshot,publicIndex}=await import('./review-snapshot.mjs')
const report=formal?(await import('./review-status.mjs')).report:await reviewSnapshot()
const publicReview=item?null:publicIndex(report)
const define={__PUBLIC_REVIEW__:JSON.stringify(publicReview)}
const read=p=>readFile(p,'utf8')
for(const [description,file] of [['anatomy','anatomy.bin'],['atlas','atlas.bin'],['za-wrist','za-wrist.bin'],['hand-muscles','hand-muscles.bin'],['za-lobes','za-lobes.bin'],['za-field','za-field.bin'],['paths','lung-meridian.glb']]){
 const {sha256}=JSON.parse(await read('data/'+description+'.json'))
 if(createHash('sha256').update(await readFile('data/'+file)).digest('hex')!==sha256)throw Error('数据版本不匹配 '+file)
}
// The review and acceptance archives must contain the same offline atlas.
// Keep the optional local control bridge out of both distributable kits.
const localBridge=!formal&&!kit&&!process.argv.includes('--acceptance-kit')
const bundle=async(plugins,allowBridge=localBridge)=>(await build({plugins,define:{...define,__ALLOW_AGENT_BRIDGE__:JSON.stringify(allowBridge)},entryPoints:['src/app.js'],format:'iife',bundle:true,write:false,loader:{'.css':'text','.html':'text','.glb':'binary','.bin':'binary'},target:'es2021',charset:'utf8',minify:true,legalComments:'none'})).outputFiles[0].text
const sheets=['style','home','compact','welcome','sharing','sceneAnswer','rhythm','mapPanel','network','almanac','creative','field','courseRoom']
const rawCss=adaptiveColors((await Promise.all(sheets.map(s=>read('src/'+s+'.css')))).join('\n'))+await read('src/ink.css')
const css=(await transform(rawCss,{loader:'css',minify:true,charset:'utf8',target:['safari15','chrome96'],legalComments:'none'})).code
const page=async(js,style='<style>'+css+'</style>')=>(await read('src/shell.html')).replace('<style>/*CSS*/</style>',()=>style).replace('<!--LICENSE-->','<!-- Three.js and qrcode-generator\nCopyright (c) 2009 Kazuhiko Arase (qrcode-generator)\n'+await read('node_modules/three/LICENSE')+' -->').replace('/*JS*/',()=>js.replace(/<\/script/gi,'<\\/script'))
const template=await page(await bundle(plugins))
const {version}=JSON.parse(await read('package.json'))
const id=createHash('sha256').update(version).update(template).digest('hex').slice(0,10)
const stamp=template=>template.replaceAll('@@VERSION@@',version).replaceAll('@@SHORT@@',version.split('.').slice(0,2).join('.')).replaceAll('@@BUILD@@',id)
const html=stamp(template)
if(process.argv.includes('--web')){
 if(formal||kit||item)throw Error('在线构建仅用于预览')
 const {splitGeometry,writeChunks,webGeometry}=await import('./mesh-chunks.mjs')
 const {manifest,chunks}=await splitGeometry()
 const {webPaths,webStyle}=await import('./web-paths.mjs')
 const catalog=await webPaths()
 const {webSeminars}=await import('./web-seminars.mjs')
 await mkdir('.work/web',{recursive:true})
 const online=stamp(await page(catalog.wrap(await bundle([webGeometry(manifest),catalog.plugin,await webSeminars()],false)),await webStyle(css)))
 await writeChunks('release/pwa/',chunks)
 await writeFile('.work/web/index.html',online)
 // V2 Plus is a distinct public client. Share the same catalogue, immutable
 // models, receiver protections and edition, while retaining its own runtime.
 const {popupRuntime}=await import('./popup/frozen.mjs')
 const popup=stamp(await page(catalog.wrap(await bundle([webGeometry(manifest),catalog.plugin,await popupRuntime()],false))))
 await writeFile('.work/web/popup.html',popup)
 await writeFile('release/pwa/review-progress.json',JSON.stringify(publicProgress(publicReview,version,id),null,2)+'\n')
 const first=Buffer.byteLength(online)+chunks.get(manifest.model.file).length+chunks.get(manifest.regions[0].file).length
 console.log('在线图谱首屏与三维模型合计 '+(first/1048576).toFixed(2)+' MiB，其他 '+(chunks.size-2)+' 个区域按需载入')
}
if(review){
 await review.writeReviewKit(html,id)
}else{
 await mkdir(item?'.work/themes':'dist',{recursive:true})
 const output=item?'.work/themes/'+item.id+'.html':formal?'dist/approved.html':'dist/index.html'
 const temp=output+'.'+process.pid+'.tmp'
 await writeFile(temp,html)
 await rename(temp,output)
 console.log('观络 · '+output+'  '+(Buffer.byteLength(html)/1048576).toFixed(2)+' MB')
}
console.log('观络 v'+version+' · 构建 '+id)
