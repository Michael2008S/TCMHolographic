import {deckMode,publicDestination} from './receiverPolicy.js'
import {checkedDeck} from './viewDeck.js'
import {deckHash,deckTargets} from './deckLink.js'
import {publicAtlas,parseScene} from './shareLink.js'
import {studyView} from './studyViews.js'
import {activeLanguage,studyText} from './studyLanguages.js'
import {makerText} from './creatorLanguages.js'
import {zaUrl,zaLicense,zaPart} from './zaParts.js'
import {drawQr} from './localQr.js'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const anchor=(href,label)=>'<a target="_blank" rel="noreferrer" href="'+escape(href)+'">'+escape(label)+'</a>'
const png=url=>drawQr(document.createElement('canvas'),url,375).toDataURL('image/png')
function image(data,alt,cls){
 if(!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(data))throw Error('图片无效')
 return '<img class="'+cls+'" src="'+data+'" alt="'+escape(alt)+'">'
}
const css=`*{box-sizing:border-box}body{margin:auto;padding:clamp(14px,4vw,42px);max-width:1100px;background:#fbf9f0;color:#182e30;font:16px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}header,article,footer{break-inside:avoid}
header{border-top:3px solid #1b6764;display:flex;gap:12px;justify-content:space-between;align-items:center}header div,main>*{min-width:0}small,a,summary{color:#075e5d}a{text-underline-offset:3px}h1,h2{font-family:serif;line-height:1.35;margin:.35em 0}h1{font-size:clamp(23px,3vw,38px)}h2{font-size:21px}p{margin:.48em 0}code{font:14px/1.4 monospace;overflow-wrap:anywhere;user-select:all}
main{display:grid;gap:22px 18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));margin:24px 0}article{border-top:1px solid #99aca0;padding-top:.6em}
.photo{width:100%;display:block;border-radius:10px;background:#10242c}aside{display:flex;gap:12px;align-items:center;font-size:14px}.qr{width:clamp(112px,23vw,148px);image-rendering:pixelated}aside div{min-width:0}b{color:#975015}details,footer{font-size:14px}summary{padding:9px 0;cursor:pointer}footer{border-top:1px solid #719e94;padding-top:.65em}
@media(max-width:500px){header{display:block}header .qr{width:154px}aside .qr{width:118px}}
@media print{@page{size:A4;margin:10mm}body{padding:0;background:white;font-size:9pt}h1{font-size:18pt}h2{font-size:12pt}main{grid-template-columns:1fr 1fr;gap:3mm 6mm;margin:3mm 0}article{padding-top:1mm}.photo{width:auto;max-width:100%;height:45mm;margin:auto}.qr,aside .qr{width:25mm}aside,code,details,footer{font-size:8pt}p{margin:1mm 0}h1,h2{margin:1mm 0}header,aside{gap:2mm}aside p{margin:0}footer{padding-top:2mm}summary{padding:0}details:not([open]){display:none}}`
export function deckSheet(input,images,mode=deckMode(publicDestination()),lang=activeLanguage(),make=png,index=0){
 const deck=checkedDeck(input)
 if(!['zh-CN','zh-Hant','en'].includes(lang)||images.length!==deck.views.length)throw Error('对照不完整')
 const t=(cn,en)=>makerText(cn,en,lang)
 const title=label=>label.split(' · ').map(s=>s==='单看'?t('单看','Isolated'):studyText(s,lang)).join(' · ')
 const hash=deckHash(deck)
 if(mode==='here')mode=deckMode(publicDestination())
 // Rebuild only fixed, public links. A custom site or a file path must not
 // leak into the downloaded page even if the sender chose it in the dialog.
 const targets=deckTargets(deck,mode==='group'?'exact':mode)
 const group=mode==='group'
 const link=group?publicAtlas+hash:targets[index].url
 const linkTitle=group?t('整组链接','Group link'):t('单幅链接','View link')+' '+(index+1)+' / '+targets.length
 const views=deck.views.map(studyView)
 const needsZa=views.some(v=>zaPart(v.part)||v.scene.id==='wrist'&&!v.scene.solo)
 const main=views.find(v=>v.hash===deck.origin)
 const intro=t('观察中医的文化脉络','Explore the cultural threads of Chinese medicine')
 const heading=t('观络 · 人体对照','Guanluo · Anatomy comparison')
 const explainer=t('按顺序看金色部件。切换阶段保持同一视角，切换单看会重新取景，图上尺寸不宜直接比较。','Follow the highlighted part in order. Phase changes keep the same framing. Isolation refits the view, so apparent sizes may differ.')
 const codeTip=t('4.12 起可在分享面板粘贴整组编号。公开站如未更新，请用本机图谱。','Paste the group code in Share on 4.12 or later. Use a local atlas if the public site is older.')
 const shared=targets.some((target,i)=>targets.some((t,j)=>i!==j&&t.url===target.url))
 const warn=shared?t('多幅共用同一个旧版链接，查看差异请看本页配图或打开整组。','Some views have the same legacy link. Compare the pictures here or open the full set.'):''
 const heart=main.phase?.group==='heart'
 const note=heart?t('单看一个瓣膜时，两个关闭阶段的外观可能相同。请对照每幅图下方的两组瓣膜状态。','An isolated valve can look identical when closed in two phases. Check both valve groups under each picture.'):''
 const sections=views.map((v,i)=>{
   const target=targets[i],label=title(v.label),original=v.hash===deck.origin
   const tag=original?t('原画面','Original'):v.scene.side!==main.scene.side?t('对侧','Opposite side'):
     v.scene.solo!==main.scene.solo?t('切换背景','Context changed'):t('切换阶段','Phase changed')
   const scope=target.reduced?t('兼容链接会简化画面。','Simplified link. ')+title(parseScene(new URL(target.url).hash).label)+(target.withoutFrame?t(' · 无定格',' · no phase'):''):
     t('保留此幅','Full view')
   const marks=v.part.items.map(m=>[m.source,m.fma,m.name].filter(Boolean).join(' / ')).join(' · ')
   return '<article><small>'+String(i+1).padStart(2,'0')+'　'+tag+'</small><h2>'+escape(label)+'</h2>'+
    image(images[i],label,'photo')+(heart?'<small>'+escape(studyText(v.phase.tip,lang))+'</small>':'')+'<aside>'+image(make(target.url),t('单幅二维码','Link to this view'),'qr')+
    '<div>'+anchor(target.url,t('在图谱打开','Open in atlas'))+'<p>'+escape(scope)+'</p><code>'+escape(new URL(target.url).hash)+'</code></div></aside>'+
    '<details><summary>'+t('资料和模型编号','Sources and model IDs')+'</summary>'+v.sources.map(s=>anchor(s.url,s.label)).join(' · ')+
    '<p>'+escape(marks)+'</p><code>'+escape(v.hash)+'</code></details></article>'
 }).join('')
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`+
  '<title>'+heading+'</title><style>'+css+'</style></head><body><header><div><small>'+intro+'</small><h1>'+heading+' · '+escape(title(main.part.label))+'</h1><p>'+explainer+'</p>'+
  '<p>'+anchor(link,linkTitle)+'　'+codeTip+'</p><code>'+escape(hash)+'</code></div>'+image(make(link),group?t('整组二维码','Group QR'):t('单幅二维码','View QR'),'qr')+'</header>'+
  ((note||warn)?'<p class="notice">'+note+' <b>'+warn+'</b></p>':'')+'<main>'+sections+'</main><footer><b>'+t('教学示意 · 模型、位置与形变待复核','Illustrative only · models, positions and deformation pending review')+'</b><p>'+
  t('离线可看图文。外部资料及在线图谱需联网。','Read offline. Sources and the online atlas require a connection.')+
  '</p><p>'+anchor('https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html','BodyParts3D')+' © The Database Center for Life Science · '+anchor('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+
  (needsZa?' · '+anchor(zaUrl,'Z-Anatomy · Lluís Vinent Juanico')+' · '+anchor(zaLicense,'CC BY-SA 4.0'):'')+
   ' · '+(needsZa?t('网格经选取、配准和着色，腕部另经裁剪。','Selected, aligned and coloured meshes. Wrist detail also cropped.'):t('网格经选取、配准和着色。','Selected, aligned and coloured meshes.'))+'</p></footer></body></html>'
}
