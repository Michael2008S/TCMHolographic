import {importGuide,deliveryPreview} from './guideDelivery.js'
import {quizCaptions,showQuizChoice} from './guideQuiz.js'
import {localizeOrigin,localizeCitationLabel,localizeProofLabel,relationView,appendRelation} from './guideEvidence.js'
import {publicAtlas} from './shareLink.js'
import {mobileScene} from './mobileScene.js'
import {mobileSpeech} from './mobileSpeech.js'

const $=selector=>document.querySelector(selector)
function start(draft){
 const {task:{lang,topic},rows,quiz}=draft
 const t=(cn,tw,en)=>lang==='en'?en:lang==='zh-Hant'?tw:cn
 document.documentElement.lang=lang
 const preview=deliveryPreview(draft)
 const size=$('#largeType')
 size.textContent=t('大字','大字','Large text')
 size.onclick=()=>size.setAttribute('aria-pressed',String(document.body.classList.toggle('largeType')))
 $('#guideSnapshot').textContent=preview.summary
 $('#explore').href=publicAtlas
 $('#explore').textContent=t('探索图谱','探索圖譜','Full atlas')
 $('small').textContent=t('传统图示与现代解剖参照有别。待复核，仅供科普。','傳統圖示與現代解剖參照有別。待複核，僅供科普。','Traditional illustration and anatomical reference are distinct. Educational preview, pending review.')
 const play=$('#guidePlay'),sound=$('#projectSound'),notice=$('#notice')
 const player=mobileSpeech(rows,lang)
 let view,index=0,cue=0,playing=false,audible=false,elapsed=0,last=0,reading=false,token=0
 const labelPlay=t('播放','播放','Play')
 const listen=$('#listen')
 listen.textContent=t('▶ 开始有声导览','▶ 開始有聲導覽','▶ Play with audio')
 play.textContent=t('仅看画面','僅看畫面','Captions only')
 sound.textContent=t('听讲解','聽講解','Listen')
 $('#prev').ariaLabel=t('上一镜','上一鏡','Previous')
 $('#next').ariaLabel=t('下一镜','下一鏡','Next')
 function append(tag,text,url){
  const node=document.createElement(tag)
  node.textContent=text
  if(tag==='blockquote')node.lang='zh-Hant'
  if(typeof url==='string'&&url.startsWith('https://')){node.href=url;node.target='_blank';node.rel='noopener noreferrer'}
  $('#sources div').append(node)
 }
 function transcript(){
  $('#guideTranscript summary').textContent=t('逐镜读讲稿','逐鏡讀講稿','Read all captions')
  rows.forEach((row,n)=>{
    const li=document.createElement('li')
    const button=document.createElement('button')
    const heading=document.createElement('b')
    heading.textContent=row.title+' · '+row.seconds+' s'
    button.append(heading)
    for(const [,text] of row.cues){
      const span=document.createElement('span')
      span.textContent=text
      button.append(span)
    }
    button.onclick=()=>{
      if(playing)toggle(false)
      jump(n)
      $('#sources').open=true
      $('#sources').scrollIntoView({block:'nearest'})
    }
    li.append(button)
    $('#guideTranscript ol').append(li)
  })
 }
 function render(){
  const row=rows[index],source=row.citationData
  document.querySelectorAll('#guideTranscript button').forEach((b,n)=>b.setAttribute('aria-current',String(index===n)))
  $('#projectTitle').textContent=(index+1)+' / '+rows.length+'　'+row.title
  $('#projectLine').textContent=row.cues[cue][1]
  $('#sources summary').textContent=t('本镜出处与说明','本鏡出處與說明','Sources for this shot')
  $('#sources div').replaceChildren()
  if(source){
    append('blockquote',source.quote)
    append('a',localizeCitationLabel(source,lang),source.url)
    if(source.plain)append('p',source.plain)
  }
  for(const proof of row.proof||[]){
    const rel=relationView(proof,lang)
    if(rel)appendRelation($('#sources div'),rel)
    else append(proof.url?'a':'p',localizeProofLabel(proof,lang),proof.url)
  }
  append('small',[localizeOrigin(row,lang),row.warning,row.basis].filter(Boolean).join(' · '))
  $('#prev').disabled=index===0
  $('#next').disabled=index===rows.length-1
  if(topic==='digits'){$('figure').hidden=true;$('#sources').open=true}
  view?.show(row.step)
  $('#retryMesh').hidden=true
  $('#meshStatus').hidden=!view?.waitingForHands?.()
  $('#meshStatus span').textContent=t('正在加载手骨…','正在載入手骨…','Loading hand model…')
  if(row.step.hands||rows[index+1]?.step.hands)prepareHands()
 }
 function hush(){
  token++;reading=false;notice.textContent=''
  player.stop()
 }
 async function narrate(){
  hush()
  if(!audible||!playing||view?.waitingForHands?.())return
  const id=token
  notice.textContent=t('正在准备讲解…','正在準備講解…','Preparing audio…')
  reading=true
  try{
    await player.play(index,cue,()=>id===token,source=>{
      if(source==='local'){
        if(id===token)notice.textContent=t('正在使用本机语音','正在使用本機語音','Playing device voice')
        return
      }
      if(id===token)notice.textContent=t('正在播放普通话','正在播放粵語','Playing English')
    })
    if(id===token)notice.textContent=''
  }catch{
    if(id===token)notice.textContent=t('语音暂不可用，继续显示字幕','語音暫不可用，繼續顯示字幕','Audio unavailable · continuing with captions')
  }finally{if(id===token)reading=false}
 }
 function prepareHands(){
  if(!view?.prepareHands)return
  view.prepareHands().then(()=>{
    if(!view.waitingForHands()&&!$('#meshStatus').hidden){
      $('#meshStatus').hidden=$('#retryMesh').hidden=true
      narrate()
    }
  }).catch(()=>{
    if(view.waitingForHands()){
      $('#meshStatus').hidden=true
      $('#retryMesh').hidden=false
    }
  })
 }
 $('#retryMesh').textContent=t('重新加载手骨','重新載入手骨','Retry hand model')
 $('#retryMesh').onclick=()=>{
  $('#meshStatus').hidden=false
  $('#retryMesh').hidden=true
  prepareHands()
 }
 function jump(n){
  index=n;cue=0;elapsed=0
  render()
  narrate()
 }
 function toggle(on){
  playing=on
  play.textContent=on?t('暂停','暫停','Pause'):labelPlay
  last=performance.now()
  if(on){if(audible)player.unlock();narrate()}
  else hush()
 }
 function tick(now){
  requestAnimationFrame(tick)
  if(!playing||view?.waitingForHands?.()){last=now;return}
  const row=rows[index],duration=row.seconds*1000
  elapsed+=Math.max(0,Math.min(now-last,250))
  last=now
  const boundary=(row.cues[cue+1]?.[0]??1)*duration
  if(elapsed>=boundary){
    elapsed=boundary
    if(reading)return
    if(cue+1<row.cues.length){
      $('#projectLine').textContent=row.cues[++cue][1]
      narrate()
    }else if(index+1<rows.length)jump(index+1)
    else{
      toggle(false)
      $('#quiz').open=true
      jump(0)
    }
    return
  }
  view?.tick(elapsed/duration)
 }
 function review(){
  $('#quiz').hidden=!quiz
  if(!quiz)return
  $('#quiz summary').textContent=t('互动测验','互動測驗','Quiz')
  $('#quiz p').textContent=quiz.prompt
  const captions=quizCaptions(draft.task,quiz)
  quiz.choices.forEach((text,i)=>{
    const option=document.createElement('button')
    showQuizChoice(option,text,captions[i])
    option.setAttribute('aria-pressed','false')
    option.onclick=()=>{
      for(const b of $('#quiz div').children)b.setAttribute('aria-pressed',String(b===option))
      const correct=i===quiz.answer
      $('output').textContent=correct?t('回答正确','回答正確','Correct'):t('再观察一次','再觀察一次','Take another look')
      const target=rows.findIndex(r=>r.uid===quiz.target)
      if(!correct&&target>=0){
        toggle(false)
        jump(target)
        if(captions.length){
          const row=rows[target]
          const review=(topic==='digits'?'Passage ':'Shot ')+(target+1)
          $('output').textContent+=' · '+review+' · '+(row.citationData?.plain||row.cues[0][1])
        }
      }
    }
    $('#quiz div').append(option)
  })
 }
 listen.onclick=()=>{
  // Resume Web Audio inside the user's tap, before awaiting any network.
  audible=true
  setSoundLabel()
  begin()
 }
 play.onclick=begin
 function begin(){
  listen.hidden=true
  for(const element of [sound,$('#next'),$('#prev')])element.hidden=false
  toggle(!playing)
 }
 function setSoundLabel(){
  sound.setAttribute('aria-pressed',String(audible))
  sound.textContent=audible?t('静音','靜音','Mute'):t('听讲解','聽講解','Listen')
  if(!audible)notice.textContent=''
 }
 sound.onclick=()=>{
  audible=!audible
  if(audible)player.unlock()
  setSoundLabel()
  narrate()
 }
 $('#prev').onclick=()=>jump(index-1)
 $('#next').onclick=()=>jump(index+1)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)toggle(false)})
 window.addEventListener('pagehide',()=>{if(playing)toggle(false)})
 addEventListener('hashchange',()=>location.reload())
 async function init(){
  transcript()
  render()
  review()
  $('#guideDownload').lang=lang
  $('#loading').hidden=false
  // Start only the first verified clip before the large geometry requests.
  player.warm(0,0,1)
  if(topic!=='digits')view=await mobileScene($('canvas'),draft.task,rows)
  render()
  $('#loading').hidden=$('#guideDownload').hidden=true
  listen.disabled=play.disabled=false
  player.warm(0,0,2)
  // Leave the first paint and the first gesture clear of later anatomy.
  const connection=navigator.connection
  if(!connection?.saveData&&!/2g/.test(connection?.effectiveType||'')){
    setTimeout(prepareHands,1200)
  }
  requestAnimationFrame(tick)
 }
 init().catch(()=>{
  view=null
  $('figure').hidden=$('#loading').hidden=$('#guideDownload').hidden=true
  $('#guideTranscript').open=$('#sources').open=true
  $('#prev').hidden=$('#next').hidden=false
  render()
  notice.textContent=t('三维未加载。可逐镜读讲稿、查出处、答题，或重试。','三維未載入。可逐鏡讀講稿、查出處、答題，或重試。','3D unavailable. Read captions, check sources, take the quiz or retry.')
  play.disabled=false
  listen.hidden=true
  play.textContent=t('重试','重試','Retry')
  play.onclick=()=>location.reload()
 })

}
// Keep extended sequences and arbitrary shared atlas views pixel-compatible.
try{
 const draft=importGuide(location.hash)
 const preview=deliveryPreview(draft)
 if(preview.kind==='atlas'){
   $('#guideSnapshot').textContent=preview.summary
   $('#projectTitle').textContent=preview.detail
   location.replace('./atlas.html'+location.hash)
 }else start(draft)
}catch{
 $('main').textContent='导览编号无效或版本不兼容 · Invalid guide'
}
