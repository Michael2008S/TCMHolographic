import {parseScene} from './shareLink.js'
import {publicPart} from './publicScene.js'
import {shareTarget} from './shareTarget.js'
import {readingPath} from './relationPath.js'
import {edgeReading,endpointText,pathReading,adjacentNote,readingLanguages,say} from './relationLanguage.js'
import {drawQr} from './localQr.js'
import {cardStyle,cardPlayer} from './relationViewer.js'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const languages=readingLanguages.map(([id])=>id)
const translated=fn=>languages.map(id=>'<span lang="'+id+'" data-copy="'+id+'">'+escape(fn(id))+'</span>').join('')
const word=(cn,en)=>translated(lang=>say(lang,cn,en))

// Decode a public graph URL and resolve it again against the built-in graph.
// Don't export the network inspector, its history, free text or personal data.
export function cardPath(hash){
 const s=parseScene(hash)
 if(s?.kind!=='net'||!s.end||'#scene/1/'+publicPart({...s,kind:'network'})!==hash)return
 const path=readingPath(s.root,s.end)
 if(!path||path.edges.some(e=>!edgeReading(e,'zh-CN')))return
 return path
}
function pageOf(edge,index,path,side){
 const rows=new Map(languages.map(lang=>[lang,pathReading(path,edge,side,lang)]))
 const line=name=>translated(lang=>rows.get(lang)[name])
 const {id,url,locator}=rows.get('zh-CN')
 return `<article data-page="${index}">
  <header><b>${escape(id)}</b><span>${word('图谱原始方向','Source direction')}</span></header>
  <div class="figure">
    <div class="node start">${line('a')}</div>
    <div class="verb">${line('verb')}</div>
    <div class="arrow" aria-hidden="true"><i></i></div>
    <div class="node goal">${line('b')}</div>
  </div>
  <p class="meaning">${line('text')}</p>
  <p class="limit">${line('limit')}</p>
  <details><summary>${word('资料与原文定位','Source and locator')}</summary>
    <a href="${escape(url)}" target="_blank" rel="noreferrer" lang="zh-CN">${escape(locator)} ↗</a></details>
 </article>`
}
function makeQr(url){
 return drawQr(document.createElement('canvas'),url,400).toDataURL('image/png')
}
export function relationCard(hash,lang,policy,make=makeQr){
 const path=cardPath(hash)
 if(!path)throw Error('此路径没有收录逐条讲稿。')
 if(!languages.includes(lang))lang='zh-CN'
 const {url}=shareTarget(hash,policy)
 let qr=''
 try{
   const data=make(url)
   if(/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(data))qr='<img alt="QR" src="'+data+'">'
 }catch{} // Retain a clickable address and copyable ID without canvas support.
 const {side}=parseScene(hash)
 const title=l=>[path.from,path.to].map(id=>endpointText(path,id,side,l)).join('  /  ')
 const note=path.kind==='neighbors'?translated(adjacentNote):''
 const options=readingLanguages.map(([id,name])=>'<option value="'+id+'"'+(lang===id?' selected':'')+'>'+name+'</option>').join('')
 const menu=path.edges.map((e,i)=>'<button data-go="'+i+'">'+escape(e.id)+'</button>').join('')
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>${escape(title(lang))} · 观络</title><style>${cardStyle}</style></head>
 <body><main>
  <header class="brand"><b>${word('观络　/　关系卡','Guanluo  /  Links')}</b><select class="js" id="language" aria-label="语言 / Language">${options}</select></header>
  <h1>${translated(title)}</h1>
  <p class="intro">${word('按原文方向读箭头，反向查找时箭头不翻转。','Arrows follow the source, even when the path is read in reverse.')}</p>
  ${note?'<p class="intro">'+note+'</p>':''}
  <nav id="links" class="js">${menu}</nav>
  <div id="pages">${path.edges.map((edge,i)=>pageOf(edge,i,path,side)).join('')}</div>
  <section class="js" id="controls">
   <div id="status" aria-live="polite"><span id="position"></span>
    <b>${word('看起点','Start')}</b><b>${word('读关系','Link')}</b><b>${word('核对终点','End')}</b>
   </div>
   <input id="timeline" type="range" min="0" max="${path.edges.length*3-1}" value="0" aria-label="进度 / Progress">
   <div class="buttons"><button id="back">${word('上一步','Back')}</button>
    <button id="play" aria-pressed="false"><b>${word('播放','Play')}</b><b hidden>${word('暂停','Pause')}</b><b hidden>${word('重播','Replay')}</b></button>
    <button id="next">${word('下一步','Next')}</button></div>
  </section>
  <aside>${word('待复核科普 · 关系、位置与译文仅供学习，不用于诊疗。','For learning only. Links, positions and translations are pending review.')}</aside>
  <footer>${qr}<div><a href="${escape(url)}" target="_blank" rel="noreferrer">${word('在图谱中打开','Open in atlas')} ↗</a>
  <p>${word('此卡可离线阅读。查阅外部资料与在线图谱需联网。','Read this card offline. Sources and the online atlas require a connection.')}</p>
  ${note?'<p>'+word('旧版可打开关系图。两点对读需要 4.4 或更新版。','Older versions open the graph. The two-point lesson requires 4.4 or later.')+'</p>':''}
  <code>${escape(hash)}</code></div></footer>
 </main><script>${cardPlayer}</script></body></html>`
}
