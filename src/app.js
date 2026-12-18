import {book,course,points,modes,parseQuery,resolve,evidence} from './knowledge.js'
import {createScene} from './scene.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const btn=(key,text,cls='')=>'<button class="'+cls+'" data-go="'+key+'">'+text+'</button>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sideName=s=>s==='L'?'左':'右'
const labels=['经络循行','气机升降','病机辨析','方药归经']
const names=['经脉解读','气机解读','病机解读','方药解读']
const options=[['main','branch','inner'],['spread','sink','reverse'],['cough','cold','asthma','reflux'],['herb','formula','distribution']]
let visual,card=resolve('main'),point=null,side='L',time=0,playing=false,speed=1,loop=false,prevFrame=0
let layers={labels:true,organs:true,bones:true,stomach:false,skin:1}
let toastTimer,asked='',generation=0
const questionList=['肺经体表怎么走？','中焦和中府有什么区别？','肺经支脉走向哪里？','右侧列缺在哪里？','什么是宣发？','什么是肃降？','肺气上逆怎么画？','为什么会咳嗽？','哮喘和咳嗽有什么关系？','胃食管反流也会咳嗽吗？','桔梗归哪条经？','桔梗汤有哪些组成？','桔梗只到肺吗？']
const layersMenu=[['labels','穴位名称'],['organs','气道与肺部血管'],['bones','胸廓与脊柱'],['stomach','食管与胃']]
const noteKey='guanluo/notes/'+book.model.id
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.innerHTML=icon(el.dataset.icon)
  if(el.title)el.setAttribute('aria-label',el.title)
})
$('nav').innerHTML=modes.map((key,i)=>btn(key,icon(['meridian','wind','activity','leaf'][i],17)+labels[i])).join('')
function toast(text){
  clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text
  toastTimer=setTimeout(()=>$('toast').hidden=true,2800)
}
function toggleLayers(on){
  $('layers').hidden=!on;$('layerBtn').setAttribute('aria-expanded',String(on))
  if(on){
    $('layers').innerHTML='<h3>显示图层</h3>'+layersMenu.map(([id,name])=>'<label>'+name+'<input type="checkbox" data-layer="'+id+'" '+(layers[id]?'checked':'')+'></label>').join('')+
      '<label for="skin">体表不透明度 <span>'+Math.round(layers.skin*100)+'%</span></label><input aria-label="体表不透明度" id="skin" type="range" min="0" max="100" value="'+Math.round(layers.skin*100)+'"><p>不同人体的配准示意，位置待复核。</p>'
    $('skin').oninput=e=>{layers.skin=e.target.value/100;e.target.previousElementSibling.querySelector('span').textContent=e.target.value+'%';sync()}
  }
}
$('layerBtn').onclick=()=>toggleLayers($('layers').hidden)
$('layers').onchange=e=>{if(e.target.dataset.layer){layers[e.target.dataset.layer]=e.target.checked;sync()}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.layerHost'))toggleLayers(false)})
function sync(reframe=false){visual?.update(card.action,point,side,layers,reframe)}
function head(title,sub){
  const i=card.topic<0?4:card.topic
  $('headline').textContent=title||course.topics[i][0]
  $('eyebrow').textContent=course.topics[i][1]
  $('subline').innerHTML='<i></i>'+sub
  $('sectionName').textContent=names[i]||'查询结果'
  $('source').hidden=!card.sources.length
  document.querySelectorAll('nav button').forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
  $('suggestions').innerHTML=course.questions[i].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
}
function showContent(){
  const i=card.topic,k=card.key
  const sub=k==='main'?'从胸走手　·　左右各十一穴':i===1?'中医理论示意　·　'+card.tab:i===2?(k==='cough'?'中医病机示意':'现代医学资料'):card.tab
  head(null,sub)
  let html=asked?'<div class="asked">'+icon('sparkle',14)+esc(asked)+'</div>':''
  if(i>=0&&i!==2)html+='<div class="tabs">'+options[i].map(key=>btn(key,course.cards[key].tab,key===k?'selected':'')).join('')+'</div>'
  const arrow='<span class="arrow">'+icon('arrow',19)+'</span>'
  if(point!==null){
    const p=points[point]
    html+='<div class="heroRow"><h3>'+p.name+' <em>'+p.id+'</em></h3><button id="focusPoint">'+icon('focus',15)+'聚焦</button></div>'
    html+='<p class="desc">'+sideName(side)+'侧'+course.region[point]+' · 肺经第 '+(point+1)+' 穴。'+(point===0?'这是体表首穴。':point===10?'这是体表主线的末穴。':'上接'+points[point-1].name+'，下接'+points[point+1].name+'。')+'</p>'
    html+='<div class="pointOptions"><button id="swap">'+icon('rotate',15)+'切到'+sideName(side==='L'?'R':'L')+'侧</button><button id="note">'+icon('note',15)+'复核笔记</button>'+btn('main','返回概览')+'</div>'
  }else{
    html+='<h3 class="hero">'+card.title+(card.end?arrow+card.end:'')+'</h3><p class="desc">'+card.text+'</p>'
  }
  if(k==='main'){
    html+='<div class="listHead"><h4>沿线穴位</h4><span>11 穴</span></div><div class="pointList">'+points.map((p,j)=>
      '<button class="point" data-idx="'+j+'" aria-pressed="'+(point===j)+'"><small>'+p.id+'</small>'+p.name+'</button>').join('')+'</div>'
  }else if(i===2){
    html+='<div class="listHead"><h4>不同解释</h4></div><div class="cases">'+options[i].map(key=>btn(key,'<span>'+(key==='cough'?'中医':'现代')+'</span>'+course.cards[key].tab+icon('right',15),key===k?'selected':'')).join('')+'</div>'
  }else if(i<0){
    html+='<div class="cases">'+modes.map((key,j)=>btn(key,labels[j]+icon('right',15))).join('')+'</div>'
  }else{
    html+='<div class="listHead"><h4>'+(k==='distribution'?'现有资料的边界':'资料关联')+'</h4></div>'
    for(const edge of card.edges){
      const [a,b,c]=evidence(edge)
      html+='<div class="relation"><b>'+a+'</b><span>'+b+'</span><b>'+c+'</b></div>'
    }
    if(i===1)html+='<p class="note">箭头代表传统理论中的运动趋向，速度由演示设定。</p>'+btn('cough','了解咳嗽的不同解释 '+icon('right',15),'jump')
    if(i===3)html+=btn(k==='formula'?'herb':'main',(k==='formula'?'查看桔梗归经':'回看肺经循行')+icon('right',15),'jump')
    if(i===0)html+=btn('main','回看体表主线 '+icon('right',15),'jump')
  }
  $('content').innerHTML=html
  $('info').scrollTop=0
  if(point!==null){
    $('focusPoint').onclick=()=>{setPlaying(false);visual?.focusPoint(point,side)}
    $('swap').onclick=()=>{choose(point,side==='L'?'R':'L');visual?.focusPoint(point,side)}
    $('note').onclick=openNote
  }
}
function setPlaying(on){
  playing=on
  const title=(on?'暂停':'播放')+(card.action==='route'?'循行':'气机')
  $('play').innerHTML=icon(on?'pause':'play',18)
  $('play').title=title;$('play').setAttribute('aria-label',title)
}
function seek(value,align=false){
  time=value;visual?.setTime(value)
  $('seek').value=Math.round(value*1000);$('progress').style.width=(value*100)+'%'
  if(card.action==='route'&&visual){
    const i=visual.progress.reduce((best,s,j)=>Math.abs(s-time)<Math.abs(visual.progress[best]-time)?j:best,0)
    if(align&&i!==point){
      point=i;sync();showContent()
    }
    $('motionName').textContent=align||point!==null?points[i].name:'循行演示'
  }else $('motionName').textContent=card.action==='route'?'循行演示':'气机示意'
}
function go(key,idx=null,s='L',q='',frame=true){
  if(!$('proposeBar').hidden)stopPick()
  generation++
  $('dialog').close();toggleLayers(false);$('toast').hidden=true
  card=resolve(key);point=card.action==='route'?idx:null;side=s;asked=q
  if(frame){
    layers.stomach=card.action==='digestive'
    layers.organs=!['digestive','clear'].includes(card.action)
  }
  const route=card.action==='route'
  const qi=['sink','spread','reverse'].includes(card.action)
  $('motion').hidden=!(route||qi)
  for(const name of ['prev','next','ticks'])$(name).hidden=!route
  $('motion').classList.toggle('short',qi)
  $('hint').innerHTML=icon('mouse',14)+'<span>拖动旋转　·　滚轮缩放'+(route?'　·　点击穴位':'')+'</span>'
  setPlaying(qi&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  loop=qi;$('loop').setAttribute('aria-pressed',String(loop))
  showContent();sync(frame);seek(point===null?0:visual?.progress[point]||0)
  if(q&&point!==null)visual?.focusPoint(point,side)
  if(q&&matchMedia('(max-width: 820px)').matches)$('content').scrollIntoView({block:'center'})
}
function choose(i,s){
  go('main',i,s,'',false)
  if($('scale').textContent!=='100%'||$('viewSide').textContent!=='正面')visual?.focusPoint(i,s)
}
function step(d){
  const i=point===null?(d<0?10:0):(point+d+points.length)%points.length
  choose(i,side)
}
function togglePlay(){
  if(!visual)return
  if(playing){setPlaying(false);return}
  if(time>=.9999)seek(0,true)
  if(card.action==='route'){visual.reset();seek(time,true)}
  setPlaying(true)
}
$('play').onclick=togglePlay
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('seek').oninput=e=>{setPlaying(false);seek(e.target.value/1000,true)}
$('speed').onclick=()=>{speed=({1:1.5,1.5:2,2:.5,.5:1})[speed];$('speed').textContent=speed+'×'}
$('loop').onclick=()=>{loop=!loop;$('loop').setAttribute('aria-pressed',String(loop))}
function tick(now){
  const delta=Math.min(.12,(now-prevFrame)/1000);prevFrame=now
  if(playing&&!document.hidden){
    let t=time+delta*speed/(card.action==='route'?visual.duration:5.2)
    if(t>=1&&!loop){t=1;setPlaying(false)}
    seek(loop?t%1:t,true)
  }
  visual.render(now)
  requestAnimationFrame(tick)
}
function dialog(title,html){
  setPlaying(false)
  $('dialogTitle').textContent=title;$('detail').innerHTML=html
  $('dialog').showModal();$('detail').scrollTop=0
}
$('close').onclick=()=>$('dialog').close()
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()})
$('source').onclick=()=>{
  const keys=[...new Set([...card.sources,...(point!==null?book.model.source:[])])]
  dialog('资料与依据','<div class="status">内部草稿 · 知识与空间标注待复核</div>'+
    (point===null?'':'<p>'+points[point].name+' · '+points[point].nodes[side==='L'?0:1]+' · '+book.model.id+'<br>穴名与次序见教学资料。模型中的坐标为示意标注。</p>')+
    keys.map(key=>{
      const s=book.sources[key]
      return '<article><h3>'+s.locator+'</h3>'+
        card.edges.filter(e=>e.source===key).map(e=>'<p><code>'+e.id+'</code> '+evidence(e).join(' · ')+'<br><small>'+e.context+'</small></p>').join('')+
        '<a href="'+esc(s.url)+'" rel="noreferrer noopener" target="_blank">打开原始资料 '+icon('link',15)+'</a></article>'
    }).join('')+'<p class="note">外部原文需要联网。资料页中的描述不能用于推断个体诊断或疗效。</p>')
}
$('examples').onclick=()=>dialog('可以这样问','<div class="questions">'+questionList.map(q=>'<button data-q="'+q+'">'+q+icon('arrow',16)+'</button>').join('')+'</div>')
function notes(){try{return JSON.parse(localStorage.getItem(noteKey))||{}}catch{return {}}}
function stopPick(){
  $('viewer').classList.remove('proposing')
  $('proposeBar').hidden=true;visual?.propose(null)
}
function startPick(text,old){
  $('dialog').close();$('viewer').classList.add('proposing')
  $('proposeBar').hidden=false
  const sub=$('proposeText')
  sub.textContent='点选'+sideName(side)+'侧体表，记录'+points[point].name+'的建议位置'
  $('confirmPick').disabled=true
  visual.focusPoint(point,side)
  visual.propose(result=>{
    if(!result){toast('请在所选侧的人体表面点选');return}
    sub.textContent='候选网格面 '+result.triangle+' · 仅作复核'
    $('confirmPick').disabled=false
    $('confirmPick').onclick=()=>{stopPick();openNote(text,result)}
  })
  $('cancelPick').onclick=()=>{stopPick();openNote(text,old)}
  $('viewer').scrollIntoView({block:'nearest'})
}
function openNote(draft,proposed){
  if(typeof draft!=='string')draft=undefined
  const id=points[point].nodes[side==='L'?0:1],saved=notes()
  const anchor=visual?.anchor(point,side)
  if(draft===undefined)proposed=saved[id]?.proposed
  dialog('空间复核笔记','<h3>'+sideName(side)+'侧'+points[point].name+' · '+id+'</h3><p>模型 '+book.model.id+'　网格面 '+(anchor?.triangle??'未知')+'</p><div class="proposal"><button id="changePoint">'+icon('pin',15)+(proposed?'重新标记':'在模型上标记建议位置')+'</button>'+(proposed?'<span>候选面 '+esc(proposed.triangle)+'</span><button id="dropPoint">移除</button>':'')+'</div><label for="memo">标注意见</label><textarea id="memo" maxlength="800" placeholder="记录点位偏差、参考条款或待核实事项">'+esc(draft??saved[id]?.text??'')+'</textarea><p class="note">只保存在本浏览器，不改变审核状态。请勿记录个人健康信息。</p><div class="noteActions"><button id="save">保存笔记</button><button id="export">'+icon('download',15)+'导出全部笔记</button></div>')
  $('changePoint').disabled=!visual
  $('changePoint').onclick=()=>startPick($('memo').value,proposed)
  if(proposed)$('dropPoint').onclick=()=>openNote($('memo').value,null)
  function collect(){
    const text=$('memo').value.trim()
    if(text||proposed)saved[id]={text,anchor,proposed,updated:new Date().toISOString()}
    else delete saved[id]
    return saved
  }
  $('save').onclick=()=>{
    try{localStorage.setItem(noteKey,JSON.stringify(collect()));$('dialog').close();toast('已保存到本机')}
    catch{$('save').textContent='保存失败，请导出'}
  }
  $('export').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({modelId:book.model.id,notes:collect()},null,2)],{type:'application/json'}))
    a.download='观络-空间复核笔记.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
}
$('help').onclick=()=>dialog('使用观络','<h3>一节肺经课</h3><p>点击金色穴点或右侧穴名，查看次序和侧别。按“聚焦”拉近，按“复核笔记”记录标注问题。左右以人体自身为准。</p><p>如需语音输入，麦克风按钮仅尝试本机中文听写，结果需确认后发送。若浏览器未安装相应语音包，可使用系统听写。</p><p>拖动旋转，滚轮或双指缩放，右键或双指拖动平移。按空格播放或暂停，点击时间轴逐段查看。选中画布后可用方向键操作，按 0 复位。</p><h3>图层与证据</h3><p>金色是肺经体表路线，胸腔结构是解剖参照。气机箭头代表中医理论，速度和光效均为示意。图谱问答使用本地课程索引，问题不会自动发往外部服务。可在“查阅出处”查看来源。</p><h3>素材与使用边界</h3><p>人体改编自 MakeHuman hm08（CC0），经络和标记沿用观络教学模型。体表点位、整理的知识和跨模型配准未经专业审核，不能用于诊疗、进针或给药。</p><p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. 使用 PART-OF 4.0 网格，按教学需要选择、配准、量化并合并。<br><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">原始数据</a>　<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></p><p>渲染使用 Three.js · MIT</p>')
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('当前浏览器不支持全屏')}
}
document.onfullscreenchange=()=>{$('fullscreen').innerHTML=icon(document.fullscreenElement?'exit':'full');$('fullscreen').title=document.fullscreenElement?'退出全屏':'全屏'}
const hasModel=document.body.dataset.localModel==='true'&&location.origin==='http://127.0.0.1:4176'
$('aiOption').hidden=!hasModel
let recorder
$('talk').onclick=async()=>{
  if(recorder){recorder.abort();return}
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
  try{
    if(!Speech?.available||!('processLocally' in Speech.prototype))throw Error()
    const status=await Speech.available({langs:['zh-CN'],processLocally:true})
    if(status!=='available')throw Error()
    const r=new Speech()
    r.lang='zh-CN';r.processLocally=true;r.continuous=false
    r.onresult=e=>{$('query').value=e.results[0][0].transcript.slice(0,160);$('query').focus()}
    r.onerror=e=>{if(e.error!=='aborted')toast('语音输入未完成，请改用文字')}
    r.onend=()=>{recorder=null;$('talk').setAttribute('aria-pressed','false')}
    r.start();recorder=r;$('talk').setAttribute('aria-pressed','true')
    toast('正在本机听写，识别后请确认文字')
  }catch{toast('此浏览器未提供本机中文听写，请用系统听写或键盘输入。')}
}
async function ask(raw){
  const q=raw.trim()
  if(!q)return
  const result=parseQuery(q)
  const ticket=++generation
  $('query').value=''
  if(hasModel&&$('ai').checked&&result.key==='unknown'){
    toast('正在匹配本机模型…')
    try{
      const response=await fetch('/intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q}),signal:AbortSignal.timeout(8000)})
      const reply=await response.json()
      if(Object.hasOwn(course.cards,reply.key))result.key=reply.key
    }catch{/* The local fallback has already been computed. */}
    if(ticket!==generation)return
    $('toast').hidden=true
  }
  go(result.key,result.point,result.side,q)
}
$('ask').onsubmit=e=>{e.preventDefault();ask($('query').value)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.go)go(b.dataset.go)
  if(b.dataset.q)ask(b.dataset.q)
  if(b.dataset.idx!==undefined)choose(+b.dataset.idx,side)
})
document.addEventListener('keydown',e=>{
  if(!$('proposeBar').hidden){if(e.key==='Escape')$('cancelPick').click();return}
  if(e.key==='Escape')toggleLayers(false)
  if(e.target.matches('input,button,textarea,a,select')||$('dialog').open)return
  if(e.code==='Space'&&!$('motion').hidden){e.preventDefault();togglePlay()}
})
go('main')
createScene(choose).then(v=>{
  visual=v
  $('ticks').innerHTML=v.progress.map(t=>'<i style="left:'+100*t+'%"></i>').join('')
  $('loading').hidden=true;sync(true);seek(point===null?0:v.progress[point])
  requestAnimationFrame(tick)
}).catch(e=>{
  console.error(e)
  $('loading').textContent='无法载入模型。请使用支持 WebGL 2 的浏览器并开启硬件加速。'
  $('motion').hidden=true
})
