import {readFile} from 'node:fs/promises'
import {sha256} from './edition-approval.mjs'

const read=async file=>(await readFile(new URL(file,import.meta.url),'utf8')).replaceAll('\r\n','\n')
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const policyHash=value=>"'sha256-"+Buffer.from(sha256(value),'hex').toString('base64')+"'"
const boundary='仅供科普阅读，不用于诊断、治疗或操作定位。资料链接需联网，题目结果不会保存。'
const label=draft=>draft?'待审样稿 · 不得分发':'专题读本'
function plain(entry,stamp,draft){
 const {key,name,text,fields,quiz,sources}=entry
 const result=['观络 · '+label(draft),stamp,key,boundary,'',name,text]
 for(const [title,body] of fields)result.push('',title,body)
 if(quiz)result.push('',...quiz.answers.map((s,i)=>(i+1)+' · '+s),'参考答案 · '+quiz.answers[quiz.correct],quiz.right,quiz.hint)
 result.push('','资料与出处')
 for(const {locator,url} of sources)result.push(locator,url)
 return result.join('\n')+'\n'
}
function question(q){
 const buttons=q.answers.map((v,i)=>'<button aria-pressed="false" data-result="'+(i===q.correct?'yes':'no')+'">'+esc(v)+'</button>').join('')
 return '<div class="quiz" role="group" aria-label="理解题">'+buttons+
   '<div aria-live="polite"><p hidden data-result="yes">'+esc(q.right)+'</p><p hidden data-result="no">'+esc(q.hint)+'</p></div></div>'
}
function modelPanel(model){
 if(!model)return ''
 return '<div class="object" hidden></div><div class="objectControls" role="group" aria-label="模型视角" hidden>'+
   [['left','左转'],['right','右转'],['in','放大'],['out','缩小'],['reset','复位']].map(([action,label])=>
    '<button data-action="'+action+'">'+label+'</button>').join('')+'</div>'+
   '<p class="fallback">当前无法显示三维模型，可继续阅读部件说明和来源。</p>'+
   '<template data-mesh>'+esc(JSON.stringify(model))+'</template>'
}
function article(item,i,n,stamp,draft){
 const {key,name,text,fields,quiz,sources}=item
 const details=fields.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')
 const refs=sources.map(({locator,url})=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(locator)+' ↗</a>').join('')
 return '<article'+(i?' hidden':'')+'><small>第 '+(i+1)+' / '+n+' 页　·　'+esc(key)+'</small><h1 tabindex="-1">'+esc(name)+'</h1>'+
  modelPanel(item.model)+'<p class="lead">'+esc(text)+'</p>'+(details?'<dl'+(key==='symbol/qi'?' class="directions"':'')+'>'+details+'</dl>':'')+
  (quiz?question(quiz):'')+'<h2>资料与出处</h2>'+refs+'<template data-export>'+esc(plain(item,stamp,draft))+'</template></article>'
}
export async function readerAssets(models=false){
 const [css,script,license]=await Promise.all([read('edition-reader.css'),read('edition-reader.js'),read('../LICENSE')])
 if(!models)return {css,script,license}
 const {build}=await import('esbuild')
 const result=await build({entryPoints:['tools/edition-viewer.js'],bundle:true,write:false,format:'iife',minify:true,target:'es2021'})
 return {css:css+'\n'+await read('edition-viewer.css'),script:script+'\n;'+result.outputFiles[0].text,license:license+'\n\nThree.js\n'+await read('../node_modules/three/LICENSE')}
}
export function readerHtml(entries,assets,version,edition,draft){
 const {css,script,license}=assets
 if(!entries.length||!version||!edition||typeof draft!=='boolean')throw Error('缺少读本内容或状态')
 const stamp='观络 '+version+' · '+edition
 const nav=entries.map((item,i)=>'<button aria-current="'+(i===0)+'"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+esc(item.name)+'</span></button>').join('')
 const content=entries.map((item,i)=>article(item,i,entries.length,stamp,draft)).join('')
 const code=script.replace(/<\/script/gi,'<\\/script')
 const csp="default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src 'none'; worker-src 'none'; script-src "+policyHash(code)+"; style-src "+policyHash(css)
 return '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'">'+
   '<meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>观络 · '+label(draft)+' · '+esc(entries[0].name)+'</title>'+
   '<style>'+css+'</style></head><body data-edition="'+esc(edition)+'"><header><div><b>观络</b><small>离线阅读</small><span'+(draft?' class="draft"':'')+'>'+label(draft)+'</span></div></header>'+
   '<div class="notice">'+(draft?'<strong>本文件仅供复核。 </strong>':'')+boundary+'</div>'+
   '<main><nav aria-label="目录"><small>本册目录</small>'+nav+'</nav><section>'+content+
   '<div class="actions"><button id="back" disabled>上一页</button><button id="next"'+(entries.length===1?' disabled':'')+'>下一页</button><button id="savePage">导出本页文字</button></div></section></main>'+
   '<footer><details><summary>观络 '+esc(version)+' · 选集 '+esc(edition.slice(0,12))+' · 软件许可</summary><p>'+esc(stamp)+'</p>'+
   '<p>Copyright 2026 GuanLuo contributors. Apache-2.0 适用于原创程序。引用资料及模型按各自许可使用。</p><pre>'+esc(license)+'</pre></details></footer>'+
   '<script>'+code+'</script></body></html>'
}
