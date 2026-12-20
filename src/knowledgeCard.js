import {channelFor} from './channelLessons.js'
import {publicStep} from './wristShot.js'
import {frameShot} from './frameShots.js'
import {frameFor} from './teachingFrames.js'
import {qiSource,qiNote} from './qiDirections.js'
import {usesZa,zaNotice} from './zaParts.js'
import {shotEvidence,shotReviewKey,modelReferences,anatomyCredit,addModelCredit} from './shotEvidence.js'
import {timeFor} from './topicShots.js'
import {detailFor} from './detailShots.js'
import {relationFor} from './relationShots.js'
import {sources} from './graph.js'
import {herbs} from './herbs.js'
import {lessons} from './cases.js'
import {course} from './knowledge.js'
import {drawQr} from './localQr.js'
import {channels,references} from './routes.js'
import {terms,calendarSource} from './solarTerms.js'
import {tours} from './seasonTours.js'
import {stages} from './lifeStages.js'
import {passages} from './passages.js'
import {stops} from './inscriptions.js'
import {partHint} from './detailAtlas.js'
import {readings,readingLink} from './readings.js'

export {anatomyCredit}
export function publicShot(s){
 if(s.steps)return publicStep(s.steps[s.index],s.extra)
 if(s.kind==='hand')return {kind:s.time>=21?'fork':'route',id:'LU'}
 if(s.kind==='lesson'&&s.id==='branch'||s.kind==='reading'&&s.reading.key==='LU-fork')return {kind:'fork',id:'LU'}
 if(s.kind==='route')return s.point==null?{kind:'route',id:s.id}:{kind:'point',id:channels[s.id].points[s.point].id}
 if(s.kind==='study')return {kind:s.solo?'solo':'detail',id:s.id+'.'+s.focus,side:s.side,...(s.family?{family:true}:{})}
 if(['term','season','life'].includes(s.kind))return {kind:'topic',id:[s.kind,s.index,s.step||0].join('.')}
}
export function evidenceCopy(s,copy){
 const step=publicShot(s)
 const refs=step?shotEvidence(step):s.kind==='parts'?modelReferences(s.ids):[]
 const review=step?shotReviewKey(step):s.kind==='image'?'symbol/'+s.symbol:s.kind==='reading'?'reading/'+s.reading.key:''
 const f=s.frame&&frameFor(s,s.frame)
 if(f){
   const at=refs.findIndex(r=>r.url===f.source.url)
   if(at>=0)refs.splice(at,1)
   refs.unshift(f.source)
   const detail=f.group==='qi'?'传统意象 · '+f.label+' · '+f.tip:'定格 · '+f.label
   const note=f.group==='qi'?'箭头表示传统概念的方向，不代表真实气流。':f.group==='heart'?f.tip+'。开合为教学示意。':
     f.id==='inhale'?'与呼气末对比，观察胸廓和膈肌的变化。':'与吸气末对比，留意肺和胸廓的变化。'
   copy={...copy,detail,note}
 }
 const first=refs.find(ref=>ref.url)
 const source=first?[first.short||first.label,first.url]:copy.source
 if(!refs.some(r=>r.url===source[1]))refs.unshift({type:'专题资料',label:source[0],url:source[1]})
 if(!step&&s.kind!=='land')addModelCredit(refs)
 const brief=first?.short||source[0].split(' · ').slice(0,2).join(' · ')
 return {...copy,source,refs,review,brief}
}
export function knowledge(s){
 const item=(category,detail,note,source=anatomyCredit)=>({label:s.label,category,detail,note,source})
 const cite=k=>[sources[k].locator,sources[k].url]
 const shot=publicShot(s),time=timeFor(shot),detail=detailFor(shot)
 const motion=frameShot(shot)
 if(motion)return item('定格讲解',motion.label,motion.cues[0][1]+motion.note,[motion.frame.source.label,motion.frame.source.url])
 if(shot?.kind==='fork')return item('原典对读','《灵枢·经脉》腕后双线','金色主线到拇指，青色支脉从腕后到食指。'+(shot.hands?'手骨仅作位置参照。':''),citation(s))
 if(s.steps&&time)return knowledge({...time,label:s.label})
 if(s.steps&&detail)return item('精细观察',detail.label,partHint(detail.study,detail.part),citation(s))
 const courseShot=channelFor(shot)
 if(courseShot)return item(courseShot.point?'经穴归属':'传统关系对读',courseShot.title+' · '+courseShot.edges.map(e=>e.id).join(' / '),courseShot.context+courseShot.limit,cite(courseShot.edges[0].source))
 const pair=relationFor(shot)
 if(pair)return item('传统关系',pair.ref.label+' · '+pair.edge.id,pair.context+pair.limit,cite(pair.edge.source))
 if(s.kind==='herb')return item('中药归经','传统分类 · '+herbs[s.id].codes.join('、'),'高亮表示资料所列的传统分类。图中不模拟药物在身体中的分布。',cite(herbs[s.id].source))
 if(s.kind==='case')return item('病机推演',s.normal?'常态对照':'传统理论示意','光圈和箭头表示讲解顺序，无法反映个人健康状况。',cite(lessons[s.id].sources[0]))
 if(s.kind==='lesson'){
   const entry=course.cards[s.id],source=entry.sources?.[0]
   return item('图谱导读',entry.title,entry.text,sources[source]?cite(source):references[1])
 }
 if(s.kind==='image'&&s.symbol==='qi')return item('传统意象','升 · 由下向上　降 · 由上向下　出 · 由内向外　入 · 由外向内',qiNote,[qiSource.label,qiSource.url])
 if(s.kind==='image'||s.kind==='pair')return item('传统意象',s.label,'颜色和动态是传统概念的图示，不能用来判断人体生理变化。',cite(s.mode===2?'PAIR':'FIVE'))
 if(s.kind==='land'){
   const entry=stops[s.index-1]
   return item('内经图 · 传统意象',entry?.[1]||'全卷 · 山水与人物',entry?.[2]||'从下方水车开始，沿画中溪流向上看。图中文字是传统意象。',
    ['北京中医药大学博物馆 · 读图资料','https://bowuguan.bucm.edu.cn/kpzl/ysmt/33957.htm'])
 }
 if(s.kind==='hand'||s.kind==='reading'){
   const r=readings.find(r=>r.key===(s.kind==='hand'?(s.time>=21?'LU-fork':'LU-surface'):s.reading.key))
   return item('原典对读','《灵枢·经脉》'+r.line,r.plain,['《灵枢·经脉》'+r.heading+' · 第 '+r.start+' 字',readingLink(r)])
 }
 if(s.kind==='flight'){
   const route=channels[s.id]
   if(route)return item('沉浸漫游 · 传统循行',route.name,route.summary,references[0])
   return item('沉浸漫游 · 截面插值示意',passages[s.id].title+' · '+(s.time<.5?'进入':'返回'),'慢速镜头按估算中心线往返，光点只提示观察方向。')
 }
 if(s.kind==='tube'){
   const stop=passages[s.id].stops.filter(([at])=>s.time>=at).at(-1)
   return item('人体内部 · 截面插值示意',stop[1],stop[2])
 }
 if(s.kind==='life'){
   const t=stages[s.index]
   return item('人生阶段 · 成人模型参照',t.question,t.prompt,t.source)
 }
 if(s.kind==='season'){
   const t=tours[s.index]
   return item('四季观察 · 第 '+(s.step+1)+' 站',t.lead,t.stops[s.step].prompt)
 }
 if(s.kind==='term'){
   const t=terms[s.index]
   return item('节气 · 黄经 '+t.longitude+'°',t.poem+' · 形态观察',t.prompt,['香港天文台 · 节气划分，人体配对为创作',calendarSource])
 }
 if(s.kind==='study')return item('精细观察',s.family?'组内对照 · '+detail.part.family:s.solo?'单独观察部件':'对照周围结构',partHint(s.id,detail.part))
}
export function citation(s){
 const step=publicShot(s)
 if(step){
   const ref=shotEvidence(step).find(r=>r.url)
   if(ref)return [ref.short||ref.label,ref.url]
 }
 if(s.kind==='hour')return ['北京中医药大学 · 传统时辰配属','https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm']
 if(s.kind==='route'||s.kind==='all')return references[s.point==null?3:0]
 if(['route','point'].includes(s.steps?.[s.index]?.kind))return references[0]
 return anatomyCredit
}
const escape=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const next=()=>new Promise(r=>requestAnimationFrame(r))

// A portable HTML flipbook. Frames come from the isolated scene camera.
// Do not embed any page markup, local storage, arbitrary captions or scripts.
export async function makeFlipbook(card,{url,original,caption},signal,progress){
 const {copy,ink}=card
 const [,source]=copy.source
 if(!url.startsWith('https://')||!source.startsWith('https://'))throw Error('图卡需要可验证的公开链接。')
 const links=copy.refs.map(ref=>'<p><strong>'+escape(ref.type)+'</strong> · '+(ref.url?.startsWith('https://')?'<a href="'+escape(ref.url)+'" target="_blank" rel="noreferrer noopener">'+escape(ref.label)+' ↗</a>':escape(ref.label))+'</p>').join('')
 const imgs=[]
 for(let i=0;i<19;i++){
   await next()
   if(signal.aborted)throw new DOMException('取消','AbortError')
   card.paint((i-9)/36,true)
   imgs.push('<img '+(i===9?'':'hidden ')+'src="'+card.canvas.toDataURL('image/jpeg',.88)+'" alt="">')
   progress((i+1)/19)
 }
 const qr=drawQr(document.createElement('canvas'),url,300).toDataURL()
 const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>观络 · ${escape(copy.label)}</title>
 <style>*{box-sizing:border-box}body{margin:0;background:${ink?'#eae3d1;color:#193731;--a:#963321;--p:#fffaf0':'#071820;color:#eafafa;--a:#8de7d6;--p:#102632'};font:16px/1.7 system-ui}main{max-width:640px;margin:0 auto;padding:22px}header,nav,footer{display:flex;align-items:center;gap:14px}header{justify-content:space-between;color:var(--a);letter-spacing:.15em;font-size:.85em}section{border:1px solid #889a953d;border-radius:20px;overflow:hidden;background:var(--p)}h1{text-wrap:balance;overflow-wrap:anywhere;font:600 clamp(24px,5vw,36px)/1.4 serif}figure{margin:0;display:grid;touch-action:pan-y}figure img{width:100%;grid-area:1/1}nav,article{padding:16px 20px}nav{border-bottom:1px solid #8195994a}button,a,input{color:var(--a);accent-color:var(--a);font:inherit}button{background:none;border:1px solid;border-radius:18px;padding:5px 14px}input{min-width:0;flex:1}small{opacity:.85}footer img{width:min(25vw,108px);border-radius:6px}footer{margin:18px 0}a{display:inline-block;overflow-wrap:anywhere}p{margin:.5em 0}button,input{cursor:pointer}</style>
 <main><header><b>观络　/　互动图卡</b><span>待审科普</span></header><h1>${escape(copy.label)}</h1>
 <section><figure aria-label="图谱多角度画面">${imgs.join('')}</figure>
 <nav><button id="play">环看</button><input id="frame" type="range" aria-label="左右转动视角" min="0" max="18" value="9"><button id="reset">回正</button></nav>
 <article><b>${escape(copy.detail)}</b><p>${escape(copy.note)}</p><details><summary>资料与依据 · ${escape(copy.review||'待复核')}</summary>${links}</details></article></section>
 <footer><img src="${qr}" alt="图谱链接二维码"><div><a rel="noreferrer" href="${escape(url)}" target="_blank">${escape(caption)} ↗</a><p>同版图谱可粘贴编号<br><code style="overflow-wrap:anywhere">${escape(original)}</code></p><small>拖动滑杆可离线查看。打开来源和完整图谱需要联网及兼容版本。</small></div></footer>
 <small>图谱与动画为科普示意，不能用于诊疗或定位。${copy.category.includes('内经图')?'《内经图》三维艺术复绘。':'BodyParts3D © The Database Center for Life Science · CC BY 4.0 · 简化与配准。体表 MakeHuman，经穴编号 GB/T 12346—2021。'}${usesZa(copy)?zaNotice:''}</small></main>
 <script>
 const slider=document.getElementById('frame'),btn=document.getElementById('play'),images=document.querySelectorAll('figure img')
 let id,dir=1,at=9
 function frame(n){images[at].hidden=true;images[n].hidden=false;at=n;slider.value=n}
 function stop(){clearInterval(id);id=null;btn.textContent='环看'}
 slider.oninput=()=>{stop();frame(+slider.value)}
 document.getElementById('reset').onclick=()=>{stop();frame(9)}
 btn.onclick=()=>{if(id)return stop();btn.textContent='暂停';id=setInterval(()=>{if(at===18)dir=-1;if(at===0)dir=1;frame(at+dir)},100)}
 document.onvisibilitychange=stop
 <\/script></html>`
 return new Blob([html],{type:'text/html;charset=utf-8'})
}
