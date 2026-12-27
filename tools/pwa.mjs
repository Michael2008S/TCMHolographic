import {copyFile,readFile,readdir,writeFile,mkdir} from 'node:fs/promises'
import {constants as fileFlags} from 'node:fs'
import {copySeminars} from './web-seminars.mjs'
import {writeWorker} from './web-assets.mjs'
const dir='release/pwa/'
await mkdir(dir,{recursive:true})
const icons=[]
for(const size of [192,512]){
 const src='icon-'+size+'.png'
 // Commit both sizes alongside desktop/icon.png so CI needs no image tools.
 await copyFile('desktop/pwa/'+src,dir+src)
 icons.push({src,type:'image/png',sizes:size+'x'+size})
}
const manifest={name:'观络 · 中医人体图谱',short_name:'观络',lang:'zh-CN',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#080f15',theme_color:'#080f15',icons}
await writeFile(dir+'app.webmanifest',JSON.stringify(manifest))
const panel=await readFile('src/install.html','utf8')
const html=(await readFile('.work/web/index.html','utf8'))
 .replace('</head>','<link rel="manifest" href="./app.webmanifest"><meta name="apple-mobile-web-app-title" content="观络"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="./icon-192.png"><link rel="icon" href="./icon-192.png"></head>')
 .replace('<button id="models"','<button class="utility" id="installAtlas">安装</button><button id="models"')
 .replace(/<\/body>\s*<\/html>\s*$/,()=>panel+'</body></html>')
await writeFile(dir+'index.html',html)
const audioFiles=(await readdir('speech/static-audio').catch(()=>[])).filter(f=>/^tts-[0-9a-f]{16}\.mp3$/.test(f))
for(const f of audioFiles)await copyFile('speech/static-audio/'+f,dir+f,fileFlags.COPYFILE_FICLONE)
const files=['index.html',await copySeminars(html,dir),'review-progress.json','app.webmanifest',...icons.map(i=>i.src)]
await writeWorker(dir,files)
console.log('已生成 '+dir+(audioFiles.length?'（含 '+audioFiles.length+' 条按需语音切片）':''))
