import {parseScene} from './shareLink.js'
import {publicPart} from './publicScene.js'
import {shareTarget,receiverPolicy,recommendedChoice} from './shareTarget.js'
import {readingPath} from './relationPath.js'
import {nodeText,edgeReading,endpointText,pathReading,comparisonNote,readingLanguages,say} from './relationLanguage.js'
import {drawQr} from './localQr.js'
import {cardStyle,cardPlayer} from './relationViewer.js'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const languages=readingLanguages.map(([id])=>id)
const translated=fn=>languages.map(id=>'<span lang="'+id+'" data-copy="'+id+'">'+escape(fn(id))+'</span>').join('')
const word=(cn,en)=>translated(lang=>say(lang,cn,en))

// Decode a public graph URL and resolve it again against the built-in graph.
// Don't export the network inspector, its history, free text or personal data.
export function cardPath(hash,resolveTrial){
 const s=parseScene(hash)
 if(s?.kind!=='net'||!s.end||'#scene/1/'+publicPart({...s,kind:'network'})!==hash)return
 const path=readingPath(s.root,s.end)||resolveTrial?.(s.root,s.end)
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
function address(url,label,make){
 let qr=''
 try{
   const data=make(url)
   if(/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(data))qr='<img alt="QR" src="'+data+'">'
 }catch{} // A copyable address remains available without canvas support.
 return '<section class="address">'+qr+'<div><a href="'+escape(url)+'" target="_blank" rel="noreferrer">'+label+' ↗</a><code>'+escape(new URL(url).hash)+'</code></div></section>'
}
function addresses(hash,policy,make){
 const target=shareTarget(hash,policy||receiverPolicy('',recommendedChoice([shareTarget(hash)])))
 const {url}=target
 const endpoints=target.endpoints||(target.reduced&&target.locations)
 if(!endpoints)return address(url,word('在图谱中打开','Open in atlas'),make)
 const places={L:['左侧','Left'],R:['右侧','Right'],M:['正中','Midline']}
 const identify=(item,i)=>translated(lang=>say(lang,...(i?['终点','End']:['起点','Start']))+' · '+
   (item.place?say(lang,...places[item.place])+' · ':'')+nodeText(item.id,lang))
 const entries=endpoints.map((item,i)=>address(item.url,identify(item,i),make))
 if(url===endpoints[1].url)entries.reverse()
 if(target.locations)return '<p>'+word('分别定位两点。完整关系图编号见下方。','Locate each point separately. Full graph code below.')+'</p>'+entries.join('')+'<code>'+escape(hash)+'</code>'
 const network=word('完整网络需 4.2.1 或更新版','Full graph requires 4.2.1 or later')
 return '<p>'+word('旧版网络会混用侧别，请分别打开起点和终点。','Older graphs use one side for both stops. Open each stop separately.')+'</p>'+
   (target.reduced?entries.join('')+'<p>'+network+'</p><code>'+escape(hash)+'</code>':address(url,network,make)+entries.join(''))
}
export function relationCard(hash,lang,policy,make=makeQr,resolveTrial){
 const path=cardPath(hash,resolveTrial)
 if(!path)throw Error('此路径没有收录逐条讲稿。')
 if(!languages.includes(lang))lang='zh-CN'
 const {side}=parseScene(hash)
 const title=l=>[path.from,path.to].map(id=>endpointText(path,id,side,l)).join('  /  ')
 const note=path.pair||path.kind==='bridge'?translated(l=>comparisonNote(path,l)):''
 const minimum=path.kind==='spaced'?'4.6':'4.4'
 const brand=path.trial?word('观络　/　本机试读 · 未公开','Guanluo  /  Local trial · Unpublished'):word('观络　/　关系卡','Guanluo  /  Links')
 const destination=path.trial?word('链接只打开原关系图或对应位置，不能开启试读。','Links open only the original graph or location. The trial is not available by link.'):
   path.kind==='bridge'?word('旧版可查看原图，整段课需要 4.11 或更新版。','Older versions show the graph. The full lesson requires 4.11 or later.'):
   note?word('在图谱中讲解这两点需要 '+minimum+' 或更新版。','The two-point lesson in the atlas requires '+minimum+' or later.'):''
 const options=readingLanguages.map(([id,name])=>'<option value="'+id+'"'+(lang===id?' selected':'')+'>'+name+'</option>').join('')
 const menu=path.edges.map((e,i)=>'<button data-go="'+i+'">'+escape(e.id)+'</button>').join('')
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>${escape(title(lang))} · 观络</title><style>${cardStyle}</style></head>
 <body><main>
  <header class="brand"><b>${brand}</b><select class="js" id="language" aria-label="语言 / Language">${options}</select></header>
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
  <footer>${addresses(hash,policy,make)}
  <p>${word('此卡可离线阅读。查阅外部资料与在线图谱需联网。','Read this card offline. Sources and the online atlas require a connection.')}</p>
  ${destination?'<p>'+destination+'</p>':''}
  </footer>
 </main><script>${cardPlayer}</script></body></html>`
}
