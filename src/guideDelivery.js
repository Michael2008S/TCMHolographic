import {applyEdition} from './guideEdition.js'
import {quizCaptions} from './guideQuiz.js'
import {localizeCitationLabel,localizeProofLabel,proofTypeLabel,relationView} from './guideEvidence.js'
import {composeScript} from './guideScript.js'
import {guideDurationBounds,guideRanges} from './guideDecision.js'
import {shortCode,shortInput} from './shortLesson.js'
import {searchClassics,queryKnowledge,createStoryboard,findScene,generateNarration,createQuiz} from './guideTools.js'
import {verifyGuide} from './guideVerify.js'
import {ensureShotIds} from './lessonResume.js'
import {publicAtlas} from './shareLink.js'
import {usesZa,zaLabel} from './zaParts.js'
import {traditionalText} from './chineseScript.js'

// Independent of legacy scene links. The last component names the local
// narration and quiz catalogue. Increment it if any template changes.
export const guidePrefix='#guide/2/1/'
// Explicit wrist orientations are tour-wide. Keep the original #guide/2/1/
// grammar and short-lesson camera vocabulary byte-for-byte compatible.
const orientedPrefix='#guide/3/1/'
// The isolated Pages receiver shares the atlas's versioned geometry files.
// Never derive the public destination from a pasted link or a local host.
export const publicGuide=new URL('guide-v2-plus/',publicAtlas).href
export const rapidGuide=new URL('guide-v3/',publicAtlas).href
export const legacyGuide=new URL('guide-v1.html',publicAtlas).href
const receivers=[legacyGuide,...['guide-v2/','guide-v3/','guide-v2-plus/'].flatMap(path=>
 [new URL(path,publicAtlas).href,new URL(path+'index.html',publicAtlas).href])]
const shortPrefix='#scene/1/short/1/'
function encode({task,rows,quiz,script,edition}){
 const {topic,lang,audience}=task
 const scenes=rows.map(({key,citation,seconds,step:{axis,view}})=>({
   key,seconds,...(citation?{citation}:{}),...(axis?{axis}:{}),...(view?{view}:{})
 }))
 const focus=topic==='wrist'&&rows.find(r=>r.uid===quiz?.target)?.key.startsWith('point:')?'overview':'contrast'
 const prefix=task.wristView||edition?orientedPrefix:guidePrefix
 return prefix+[topic,lang,audience,task.wristView?focus+'.'+task.wristView:focus,...(script?['s1-'+script]:edition?['e1-'+edition]:[]),shortCode(scenes).slice(shortPrefix.length)].join('/')
}
const canonicalLengths={breath:[30,26,22],wrist:[60,90,110],digits:[30]}
export function importGuide(text){
 const start=performance.now()
 if(typeof text==='string'&&text.length<=780){
   const base=receivers.find(url=>text.startsWith(url+guidePrefix)||
     (url===rapidGuide||url===rapidGuide+'index.html')&&text.startsWith(url+orientedPrefix))
   if(base)text=text.slice(base.length)
 }
 const prefix=typeof text==='string'&&text.startsWith(orientedPrefix)?orientedPrefix:guidePrefix
 if(typeof text!=='string'||text.length>780||!text.startsWith(prefix))throw Error('导览编号无效或版本不兼容')
 const [topic,lang,audience,choice,...parts]=text.slice(prefix.length).split('/')
 const [focus,wristView]=String(choice).split('.')
 if(prefix===orientedPrefix&&choice!==focus&&(topic!=='wrist'||!['front','rear','side'].includes(wristView)))throw Error('腕部观察方向无效')
 if(prefix===guidePrefix&&choice!==focus)throw Error('导览版本不支持指定观察方向')
 const script=parts[0]?.startsWith('s1-')?parts.shift().slice(3):null
 const edition=parts[0]?.startsWith('e1-')?parts.shift().slice(3):null
 if(prefix===orientedPrefix&&!wristView&&!edition||prefix===guidePrefix&&edition!==null)throw Error('版本与导览内容不匹配')
 const seq=shortInput(shortPrefix+parts.join('/'),lang)?.sequence
 if(!seq||!['wrist','digits','frame','breath'].includes(topic)||!['zh-CN','zh-Hant','en'].includes(lang)||
    !['visitor','child'].includes(audience)||!['overview','contrast'].includes(focus))throw Error('导览编号不匹配')
 const task={topic,lang,audience,seconds:seq.steps.reduce((n,s)=>n+s.seconds,0)}
 if(topic==='wrist')task.side=seq.steps[0].side
 if(wristView)task.wristView=wristView
 const shots=seq.scenes.map(({key,citation,seconds},i)=>({key,citation,seconds,step:seq.steps[i]}))
 if(topic==='frame'){
   if(shots.length!==1||shots[0].citation||shots[0].step.kind==='reading')throw Error('只接收单个公开画面')
   const frameBounds=guideDurationBounds('frame',1)
   if(task.seconds<frameBounds.min||task.seconds>frameBounds.max)throw Error('时长与镜头不匹配')
 }else{
   // Validate total against shot-count bounds (also blocks >120s and >topic max since
   // wrist/breath <=6 shots -> 120s and digits =2 shots -> 40s) before resolving the base storyboard.
   const tailBounds=guideDurationBounds(topic,shots.length)
   const topicBounds=guideDurationBounds(topic)
   if(!tailBounds||task.seconds<tailBounds.min||task.seconds>tailBounds.max)throw Error('时长与镜头不匹配')
   const primarySeconds=task.seconds<topicBounds.min?guideRanges[topic].default:task.seconds
   const candidateLengths=[...new Set([primarySeconds,...(canonicalLengths[topic]||[])])]
   const matches=candidateLengths.some(seconds=>{
     const lookup={...task,seconds}
     const template=createStoryboard(lookup,findScene(lookup))
     if(shots.length>template.length)return false
     const expected=template.slice(-shots.length)
     return shots.every(({key,citation},i)=>key===expected[i].key&&citation===expected[i].citation)
   })
   if(!matches)throw Error('画面与来源不匹配')
 }
 ensureShotIds(shots)
 const sources=searchClassics(task),relations=topic==='wrist'?queryKnowledge():[]
 const rows=generateNarration(task,shots,sources)
 const draft={task,rows,sources,relations,quiz:createQuiz(task,rows,focus),trace:[],mode:'received'}
 if(script){
   draft.rows=composeScript(draft,script)
   draft.script=script
 }
 if(edition!==null){
   draft.rows=applyEdition(draft,edition)
   draft.edition=edition
 }
 const status=verifyGuide(draft)
 if(encode(draft)!==text)throw Error('编号格式无效')
 draft.trace.push({seq:1,tool:'verify_evidence',state:'ok',detail:'已解码并重新核对 '+rows.length+' 镜 · '+status,
   ms:Math.round(performance.now()-start)})
 return draft
}
// Only catalogue facts that will actually be visible to the recipient.
export function deliveryPreview({task,rows,quiz,edition},lang=task.lang,receiver='fast'){
 const say=(zh,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(zh):zh
 const kind=task.topic==='digits'?'text':task.topic==='frame'||task.topic==='wrist'&&
   rows.some(({step})=>!['point','fork','route'].includes(step.kind)||!step.id.startsWith('LU'))?'atlas':'mobile'
 const view=task.wristView&&{
   front:say('正面','front'),rear:say('背面','back'),side:say('侧面','side view')
 }[task.wristView]
 const subject={
   wrist:say('肺经腕后','Wrist branches'),breath:say('呼吸过程','Breathing'),
   digits:say('古籍对读','Text comparison'),frame:say('画面卡片','Scene card')
 }[task.topic]
 const summary=[subject,task.topic==='frame'&&rows[0]?.title,task.topic==='wrist'&&(task.side==='L'?say('左手','left'):say('右手','right')),view,
   {'zh-CN':say('简体','Simplified Chinese'),'zh-Hant':say('繁体','Traditional Chinese'),en:say('英文','English')}[task.lang],
   task.audience==='child'?say('儿童','children'):say('游客','visitors'),
   task.seconds+say(' 秒',' s'),rows.length+say(' 镜',rows.length===1?' shot':' shots')].filter(Boolean).join(' · ')
 const channel=receiver==='popup'?'V2 Plus':edition?say('V3 · 保留编者选句','V3 · Preserves editor selections'):task.wristView?say('V3 · 保留指定视角','V3 · Preserves viewing angle'):'V3'
 const detail=[channel,receiver==='popup'?say('弹窗导览','Popup tour'):kind==='text'?say('文字对读','Text only'):kind==='atlas'?say('打开完整图谱，加载稍久','Full atlas, larger download'):say('手机三维','Mobile 3D'),
   quiz&&say('含测验','Quiz'),say('从首镜开始，不保存临时缩放或进度','Starts at shot 1 without temporary zoom or progress')].filter(Boolean).join(' · ')
 return {kind,summary,detail}
}

export function prepareDelivery(draft){
 verifyGuide(draft)
 const code=encode(draft)
 const received=importGuide(code)
 const visible=d=>JSON.stringify([
   d.task.topic,d.task.lang,d.task.audience,d.task.wristView??null,d.task.topic==='wrist'?(d.task.side??null):null,
   d.rows.map(r=>[r.key,r.seconds,r.step.view??null,r.step.axis??null,r.title,r.warning,r.origin,r.basis??null,r.cues,r.citationData??null,r.proof,r.cueEvidence]),
   d.relations,
   d.quiz?[d.quiz.prompt,d.quiz.choices,d.quiz.answer,d.rows.findIndex(r=>r.uid===d.quiz.target)]:null
 ])
 if(visible(draft)!==visible(received))throw Error('回读内容有差异，未生成分享')
 // V2 Plus is the default for the frozen catalogue. It cannot represent
 // the V3-only orientation contract. Never silently drop a requested view.
 const options=[]
 if(!received.task.wristView&&!received.edition&&(publicGuide+code).length<=780)options.push({receiver:'popup',url:publicGuide+code})
 if((rapidGuide+code).length<=780)options.push({receiver:'fast',url:rapidGuide+code})
 return {code,received,url:options[0]?.url??null,options}
}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function guideReader(code){
 const {task,rows,quiz,edition}=importGuide(code)
 const en=task.lang==='en'
 const say=(z,e)=>en?e:task.lang==='zh-Hant'?traditionalText(z):z
 const title=say('观络 · 文化导览','GuanLuo · Cultural guide')
 const target=quiz?rows.findIndex(r=>r.uid===quiz.target)+1:null
 const chapters=rows.map((r,i)=>{
   const c=r.citationData
   const original=c?'<blockquote lang="zh-Hant">'+esc(c.quote)+'</blockquote><a rel="noreferrer" href="'+esc(c.url)+'">'+esc(localizeCitationLabel(c,task.lang))+'</a><p>'+esc(c.relation)+'</p>':''
   const origin=r.basis?'<small>'+(edition?esc(r.origin):say('AI 依据式组稿 · 待复核','AI-assisted narration · Pending review'))+' · '+esc(r.basis)+'</small>':''
   const proof=r.proof.map(p=>{
     const rel=relationView(p,task.lang)
     if(!rel)return '<li>'+esc(proofTypeLabel(p.type,task.lang)+' · '+localizeProofLabel(p,task.lang))+'</li>'
     return '<li data-relation="'+esc(rel.id)+'"><strong>'+esc(rel.title)+'</strong><blockquote lang="zh-Hant">'+esc(rel.quote)+
       '</blockquote><small>'+esc(rel.ref)+'</small><p>'+esc(rel.note+' · '+rel.status)+'</p><a rel="noreferrer" href="'+esc(rel.url)+'">'+esc(rel.sourceLabel)+'</a></li>'
   }).join('')
   return '<article id="step-'+(i+1)+'"><small>'+String(i+1).padStart(2,'0')+' / '+rows.length+'　·　'+r.seconds+' s</small><h2>'+esc(r.title)+'</h2>'+origin+'<p>'+esc(r.cues.map(c=>c[1]).join(' '))+'</p>'+original+
     (proof?'<details><summary>'+say('图示与出处','References')+'</summary><ul>'+proof+'</ul></details>':'')+'</article>'
 }).join('')
 const captions=quizCaptions(task,quiz)
 const test=quiz?'<article><h2>'+esc(quiz.prompt)+'</h2>'+quiz.choices.map((v,i)=>{
   const choice=captions[i]?'<strong lang="en">'+esc(captions[i])+'</strong><br><span lang="zh-Hant">'+esc(v)+'</span>':esc(v)
   return '<details><summary>'+choice+'</summary><p>'+(i===quiz.answer?say('回答正确','Correct'):say('再看看原句与图示','Check the passage and try again'))+' · <a href="#step-'+target+'">'+say('回看','Review')+'</a></p></details>'
 }).join('')+'</article>':''
 const credits=task.topic==='digits'?'':'<p>BodyParts3D © DBCLS · CC BY 4.0'+(rows.some(r=>usesZa({refs:r.proof}))?' · '+esc(zaLabel):'')+'</p>'
 return '<!doctype html><html lang="'+task.lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+title+'</title>'+
 '<style>body{max-width:42rem;margin:auto;padding:5vw;background:#f4f3ec;color:#203533;font:17px/1.65 system-ui;overflow-wrap:anywhere}article{background:white;border-radius:16px;padding:1.3rem;margin:1rem 0}article:target{outline:3px solid #348575}blockquote{border-left:3px solid #b78947;padding-left:1rem;margin:1rem 0}summary,a,small{color:#096155}summary{padding:10px;cursor:pointer}h2{line-height:1.3}code{font-size:.85em}</style><h1>'+title+'</h1><p>'+task.seconds+' s · '+
 say('编者讲稿与图示待复核，仅供文化科普。原文链接需要联网。','Editorial notes and illustrations pending review. For cultural education only. Source links need a connection.')+'</p>'+chapters+test+credits+
 '<p>'+say('离线读本不含三维模型。在同版观络的“制作导览”中粘贴下方编号可继续体验。','This reader does not contain the 3D model. Paste this code in the matching version of GuanLuo to open the tour.')+'</p><code>'+esc(code)+'</code></html>'
}
