import {word,readingWords,timeLang} from './timeWords.js'
import {verseGuide} from './verseGuide.js'
import {versePair} from './verseCatalog.js'
import {verseHash,verseTarget,verseDefault} from './verseLink.js'
import {readingLink,edition} from './readings.js'
import {digitRows,digitStudy} from './verseDigits.js'
import {pairIds} from './verseCatalog.js'
import {passageCode} from './culturePosition.js'
import {publicAtlas} from './shareLink.js'
import {drawQr} from './localQr.js'

export function verseQr(url){
 return drawQr(document.createElement('canvas'),url,378).toDataURL('image/png')
}
const styles=`*{box-sizing:border-box}body{max-width:940px;margin:0 auto;padding:clamp(16px,5vw,48px);color:#163f3b;background:#fbfaf3;font:16px/1.65 system-ui,sans-serif;overflow-wrap:anywhere}
header{border-top:4px solid #1c5a52;padding-top:16px;display:flex;justify-content:space-between;gap:1em;align-items:center}
h1,blockquote,h2{font-family:serif;line-height:1.45;margin:.4em 0}h1{font-size:clamp(25px,5vw,38px)}h2{font-size:20px}p{margin:.55em 0}
main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:15px;margin:20px 0}
article{border:1px solid #b9cabe;border-radius:12px;padding:18px;background:white;display:flex;flex-direction:column}
blockquote{font-size:clamp(23px,4.2vw,30px);letter-spacing:.05em;color:#213931}mark{background:#fff0c7;color:#914429;text-decoration:underline;text-underline-offset:.18em}
small,summary,code{font-size:14px}a,summary{color:#14665c;text-underline-offset:.22em}
figure{margin:auto 0 0;border-top:1px solid #d3ded6;display:flex;gap:12px;align-items:center;font-size:14px;padding-top:12px}
aside{background:#e9f1e8;padding:14px 20px;border-left:3px solid #386e60}aside p{margin:3px 0 12px}
img{width:112px;height:auto;image-rendering:pixelated}code{display:block;user-select:all;padding:9px;background:#e8efe8}
footer{margin-top:18px;border-top:1px solid #99ada1;padding:12px 0;font-size:14px}
@media(max-width:490px){header{display:block}article{padding:14px}figure{flex-wrap:wrap}}
@media print{@page{size:A4;margin:12mm}body{font-size:11pt;background:white;padding:0}main{grid-template-columns:1fr 1fr}article,aside,footer{break-inside:avoid}img{width:25mm}blockquote{font-size:17pt}h1{font-size:20pt}h2{font-size:15pt}p{margin:.35em 0}}`
export function verseSheet(index,lang=timeLang(),mode=verseDefault(),make=verseQr){
 if(!['zh-CN','zh-Hant','en'].includes(lang))throw Error('未知语言')
 const code=verseHash(index)
 const {question,title,lines}=versePair(index,lang)
 const guide=verseGuide(index,lang)
 const t=(cn,en)=>word(cn,en,lang)
 const image=(url,label)=>{
   const data=make(url)
   if(!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(data))throw Error('二维码无效')
   return '<img alt="'+label+'" src="'+data+'">'
 }
 const anchor=(url,text)=>'<a href="'+url+'" target="_blank" rel="noreferrer">'+text+'</a>'
 // Only the fixed catalogue enters this static page. Never include the
 // dialogue, an answer, a bookmark, a user-selected host, or an external image.
 const cards=lines.map(({reading:r,name,mark,plain},n)=>{
   const url=verseTarget(index,n?'second':'first')
   const [before,after]=r.line.split(mark)
   const open=r.kind==='deep'?t('打开文字说明','Open text note'):t('打开人体图解','Open body view')
   return '<article><small>0'+(n+1)+'　'+name+'</small><blockquote lang="zh-Hant">'+before+'<mark>'+mark+'</mark>'+after+'</blockquote>'+
     '<p>'+plain+'</p><p><small>'+anchor(readingLink(r),r.heading)+' · '+t('第 '+r.start+' 字起','from character '+r.start)+'</small></p>'+
     '<figure>'+image(url,open)+'<figcaption>'+readingWords(r,lang).hint+'<br>'+anchor(url,open)+'</figcaption></figure></article>'
 }).join('')
 const group=mode==='group'?anchor(verseTarget(index,'group'),image(verseTarget(index,'group'),t('打开整组','Open both'))):''
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+
   `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">`+
   '<title>'+title+' · '+t('观络','Guanluo')+'</title><style>'+styles+'</style></head><body><header><div><small>'+t('观络 · 观察中医的文化脉络','Guanluo · Explore the cultural threads of Chinese medicine')+'</small>'+
   '<h1>'+title+'</h1><h2>'+question+'</h2></div>'+group+'</header><main>'+cards+'</main>'+
   '<aside><b>'+t('编者导读','Reading note')+'</b><p>'+guide.words+'</p><b>'+t('图上怎么看','Reading the diagram')+'</b><p>'+guide.drawing+'</p></aside>'+
   '<footer>'+edition.book+' · '+edition.volume+' · '+edition.chapter+'<p>'+
   t('字序含标点和夹注，只按此整理稿计算。两句按字义选编，白话、译文和图解待复核。图文可离线阅读，外部链接和人体图谱需联网。','Character counts include punctuation and notes in this transcription. Pairing is editorial. Translations and diagrams await review. Read offline. Links and atlas views require a connection.')+'</p>'+
   t('在观络 4.13 或以上的分享面板粘贴整组编号。','Paste the pair code into Share on Guanluo 4.13 or later.')+'<code>'+code+'</code></footer></body></html>'
}

export function digitSheet(at,scope,lang=timeLang()){
 if(!['zh-CN','zh-Hant','en'].includes(lang)||!['all','single','pair'].includes(scope))throw Error('未知导出范围')
 const study=digitStudy(at,lang),rows=digitRows(lang,2)
 const order=scope==='single'?[at]:scope==='pair'?[at,rows.findIndex(r=>r.id===study.peer)]:[at,(at+1)%3,(at+2)%3]
 const w=(a,b)=>word(a,b,lang)
 const title=w('手还是足','Hand or foot?')+' · '+order.map(i=>i+1).join(' → ')
 const cards=order.map(i=>{
   const {id,reading:r,question,note}=rows[i]
   const code=passageCode({pair:pairIds[2],gloss:id,plain:false,sources:0})
   return '<article><small>'+(i+1)+' / 3 · '+edition.chapter+' · '+r.heading+'</small>'+
     '<blockquote lang="zh-Hant">'+r.line+'</blockquote><h2>'+question+'</h2><p>'+note+'</p>'+
     '<a rel="noreferrer" href="'+readingLink(r)+'">'+w('核对原文','Check source')+' ↗</a>'+
     '<a rel="noreferrer" href="'+publicAtlas+code+'">'+w('在 4.22+ 定位本句','Open in 4.22+')+'</a><code>'+code+'</code></article>'
 }).join('')
 return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
   '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; base-uri \'none\'">'+
   '<title>'+title+'</title><style>'+styles+'</style><h1>'+title+'</h1><main>'+cards+'</main><footer>'+
   w('编者导读待核。离线可读，外链需联网。旧版请直接读本页，在新版分享面板粘贴对应编号。','Editorial notes pending review. Read offline. Links need a connection. Paste a code in Share on 4.22+.')+'</footer></html>'
}
