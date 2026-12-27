import {wristSources} from '../src/wristQuiz.js'
import {progressPage} from './progress-page.mjs'
import {buildInfo} from './build-info.mjs'
import pkg from '../package.json' with {type:'json'}
import {readFile,readdir,writeFile,copyFile,mkdir} from 'node:fs/promises'
import {constants as fileFlags} from 'node:fs'
import {copySeminars} from './web-seminars.mjs'
import {writeWorker} from './web-assets.mjs'
import {siteAnalytics} from './site-analytics.mjs'
import {buildGuidePage} from './guide-page.mjs'
import {verifyGuideRelease} from './guide-release-check.mjs'
const withAnalytics=await siteAnalytics(process.env.GUANLUO_GA4_ID,process.env.GUANLUO_GA4_SITES)
const out='release/site/'
await mkdir(out,{recursive:true})
const read=f=>readFile(f,'utf8')
const write=(f,x)=>writeFile(out+f,x)
const assets=['icon-192.png','icon-512.png','app.webmanifest']
for(const f of assets)await copyFile('release/pwa/'+f,out+f)
await copyFile('cover.jpg',out+'cover.jpg')
const atlas=await read('release/pwa/index.html')
const progress=progressPage(JSON.parse(await read('release/pwa/review-progress.json')),buildInfo(atlas,pkg.version))
await write('review-progress.json',JSON.stringify(progress.data,null,2)+'\n')
await write('progress.html',progress.html)
const panel=(await read('src/install.html'))
const head='<meta name="description" content="观络 · 观察中医的文化脉络。从《灵枢》的两句原文出发，转动人体看拇指与食指。待审预览，仅供科普体验。"><meta name="theme-color" content="#061318"><link rel="manifest" href="./app.webmanifest"><link rel="icon" href="./icon-192.png"><meta name="apple-mobile-web-app-title" content="观络"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="apple-touch-icon" href="./icon-192.png">'
const styles=`<style>
:root{--ink:#edf8f6}
#installAtlas,.enter{border:1px solid #488579;border-radius:25px;padding:8px 17px;text-decoration:none;color:var(--jade);white-space:nowrap}
#installAtlas:hover,.enter:hover{background:#17433f}
.actions{display:flex;align-items:center;gap:12px;margin-top:26px;pointer-events:auto;flex-wrap:wrap}
.actions #start{margin:0}.enter{padding:12px 22px;font-weight:600}
#installation footer{position:static;display:flex}
#installation button{color:white}
#installation #promptApp{color:#092023}
#installation p{font-size:16px}
@media(max-width:760px){header{gap:10px}.brand{gap:4px;letter-spacing:0;font-size:20px}#installAtlas{padding:6px 10px}.actions{margin-top:10px;gap:8px}.enter{font-size:13px;padding:8px 13px}}
@media(any-pointer:coarse){header button,#start,.enter{min-height:44px}#art{touch-action:none}#installation footer{inset:auto}#installation p{line-height:1.6}}
@media(max-width:370px){#voice{display:none}#more{margin-left:auto}}
</style>`
const home=(await read('dist/hand-tour.html'))
 .replace('观络 · 肺经的两条路线','观络 · 观察中医的文化脉络 | 待审预览')
 .replace('</head>',head+styles+'</head>')
 .replace('手太阴肺经</span>','中医人体图谱 · 待审预览</span>')
 .replace('<div id="handReadings"></div>',()=>'<div id="handReadings">'+wristSources('zh-CN',true)+'</div>')
 .replace('图解出处 ↗</button></header>','读原文</button><button id="installAtlas">安装</button></header>')
 .replace('<button id="start"','<div class="actions"><button id="start"')
 .replace('正在载入</button></section>','正在载入</button><a class="enter" href="./atlas.html">探索完整图谱</a></div></section>')
 .replace('拖动旋转 · 点击复位','单指旋转 · 双指缩放 · 复位')
 .replace('概念预览','待审预览')
 .replace('<button id="close">','<p>仅供科普，未经医学与空间定位复核。请勿输入个人病情或据此诊疗。</p><p><a href="./progress.html">复核进度</a> · <a href="./credits.txt">素材与许可</a> · <a href="https://github.com/Michael2008S/TCMHolographic">开源项目</a></p><button id="close">')
 .replace(/<\/body>\s*<\/html>\s*$/,()=>panel+'</body></html>')
if(!home.includes('#scene/1/reading/LU-fork/plain')||!home.includes('class="enter"')||!home.includes('id="installation"'))throw Error('首页模板改变')
await write('index.html',withAnalytics(home))
await write('atlas.html',withAnalytics(atlas))
// Plain-text credits are cached offline. Relative links from the source
// repository would point to absent pages on the public site.
const notices=(await read('THIRD_PARTY_NOTICES.md')).replace(/\[([^\]]+)\]\(\.\/([^)]+)\)/g,
 (_,title,file)=>file==='LICENSE'?title+'（许可全文见下方）':title+'（见配套源码中的 '+file+'）')
await write('credits.txt',[await read('NOTICE'),notices,await read('LICENSE'),await read('node_modules/three/LICENSE')].join('\n\n'))
const guide=await buildGuidePage()
// Keep guide-v1.html standalone without analytics or Service Worker precache.
await copyFile('release/guide/'+guide.file,out+guide.file)
// Copy optional on-demand static audio clips without adding them to precache.
const audioFiles=(await readdir('speech/static-audio').catch(()=>[])).filter(f=>/^tts-[0-9a-f]{16}\.mp3$/.test(f))
for(const f of audioFiles)await copyFile('speech/static-audio/'+f,out+f,fileFlags.COPYFILE_FICLONE)
const files=['index.html',await copySeminars(atlas,out),'atlas.html','credits.txt','progress.html','review-progress.json',...assets]
if(process.env.GUANLUO_GA4_ID?.trim()){
 await write('ga.html','<!doctype html><meta charset="utf-8"><meta name="referrer" content="no-referrer"><title>观络访问统计</title><body></body>')
 files.push('ga.html')
}
await writeWorker(out,files)
await verifyGuideRelease(out)
await write('.nojekyll','')
console.log('待审体验站已生成',out)
