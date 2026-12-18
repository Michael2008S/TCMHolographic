import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
const dir='release/pwa/'
await mkdir(dir,{recursive:true})
const icons=[]
for(const size of [192,512]){
 const src='icon-'+size+'.png'
 if(process.platform==='darwin')execFileSync('sips',['-z',String(size),String(size),'desktop/icon.png','--out',dir+src])
 else execFileSync('magick',['desktop/icon.png','-resize',size+'x'+size,dir+src])
 icons.push({src,type:'image/png',sizes:size+'x'+size})
}
const manifest={name:'观络 · 中医人体图谱',short_name:'观络',lang:'zh-CN',id:'./',start_url:'./',scope:'./',display:'standalone',background_color:'#080f15',theme_color:'#080f15',icons}
await writeFile(dir+'app.webmanifest',JSON.stringify(manifest))
const panel=await readFile('src/install.html','utf8')
const html=(await readFile('dist/index.html','utf8'))
 .replace('</head>','<link rel="manifest" href="./app.webmanifest"><meta name="apple-mobile-web-app-title" content="观络"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="./icon-192.png"><link rel="icon" href="./icon-192.png"></head>')
 .replace('<button id="models"','<button class="utility" id="installAtlas">安装</button><button id="models"')
 .replace(/<\/body>\s*<\/html>\s*$/,()=>panel+'</body></html>')
await writeFile(dir+'index.html',html)
const files=['index.html','app.webmanifest',...icons.map(i=>i.src)]
const hash=createHash('sha256')
for(const file of files)hash.update(await readFile(dir+file))
const worker=await readFile('tools/offline.js','utf8')
await writeFile(dir+'sw.js','const files='+JSON.stringify(files)+', revision="'+hash.update(worker).digest('hex')+'"\n'+worker)
console.log('已生成 '+dir)
